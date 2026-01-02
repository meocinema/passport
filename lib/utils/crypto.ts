import { timingSafeEqual } from 'crypto';

export const constantTimeEqual = (a: string, b: string) => {
  const buffA = Buffer.from(a);
  const buffB = Buffer.from(b);

  if (buffA.length !== buffB.length) return false;

  return timingSafeEqual(buffA, buffB);
};
