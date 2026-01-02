import { Provider } from '@nestjs/common';

import { PASSPORT_OPTIONS } from './constants';
import { PassportAsyncOptions, PassportOptions } from './interfaces';

export const createPassportOptionsProvider = (options: PassportOptions): Provider => ({
  provide: PASSPORT_OPTIONS,
  useValue: Object.freeze({ ...options }),
});

export const createPassportAsyncOptionsProvider = (options: PassportAsyncOptions): Provider => ({
  provide: PASSPORT_OPTIONS,
  useFactory: async (...args: any[]) => {
    const resolved = await options.useFactory(...args);
    if (!resolved || typeof resolved.secretKey !== 'string') throw new Error("[PassportModule] 'secretKey' and must be string.");
    return Object.freeze(resolved);
  },
  inject: options.inject ?? [],
});
