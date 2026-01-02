export const base64UrlEncode = (buf: Buffer | string) => {
  const s = typeof buf === 'string' ? Buffer.from(buf) : buf;
  //TODO: mb here is error use /=+$/ instead of /=/g
  return s.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
};

export const base64UrlDecode = (str: string) => {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  return Buffer.from(str, 'base64').toString();
};
