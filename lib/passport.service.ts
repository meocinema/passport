import { Inject, Injectable } from '@nestjs/common';

import { createHmac } from 'crypto';

import { PASSPORT_OPTIONS } from './constants';
import { PassportOptions } from './interfaces';
import { base64UrlDecode, base64UrlEncode, constantTimeEqual } from './utils';

@Injectable()
export class PassportService {
  private readonly SECRET_KEY: string;

  private static readonly HMAC_DOMAIN = 'PassportTokenAuth/v1';
  private static readonly INTERNAL_SEP = '|';

  constructor(@Inject(PASSPORT_OPTIONS) private readonly options: PassportOptions) {
    this.SECRET_KEY = options.secretKey;
  }

  generate(userId: string, ttl: number) {
    const iat = this.now();
    const exp = iat + ttl;

    const userPart = base64UrlEncode(userId);
    const iatPart = base64UrlEncode(iat.toString());
    const expPart = base64UrlEncode(exp.toString());

    const serialized = this.serialize(userPart, iatPart, expPart);
    const hmac = this.computeHmac(this.SECRET_KEY, serialized);

    return [userPart, iatPart, expPart, hmac].join('.');
  }

  verify(token: string) {
    const parts = token.split('.');
    if (parts.length !== 4) return { valud: false, reason: 'Invalid token format' };

    const [userPart, iatPart, expPart, hmacPart] = parts;

    const serialized = this.serialize(userPart, iatPart, expPart);
    const expectedHmac = this.computeHmac(this.SECRET_KEY, serialized);

    if (!constantTimeEqual(expectedHmac, hmacPart)) return { valid: false, reason: 'Invalid signature' };

    const exp = parseInt(base64UrlDecode(expPart), 10);

    if (!Number.isFinite(exp)) return { valid: false, reason: 'Invalid expiration' };
    if (this.now() > exp) return { valid: false, reason: 'Token expired' };

    return { valid: true, userId: base64UrlDecode(userPart) };
  }

  private serialize = (user: string, iat: string, exp: string) => {
    return [PassportService.HMAC_DOMAIN, user, iat, exp].join(PassportService.INTERNAL_SEP);
  };

  private now = () => Math.floor(Date.now() / 1000);
  private computeHmac = (secretKey: string, data: string) => createHmac('sha256', secretKey).update(data).digest('hex');
}
