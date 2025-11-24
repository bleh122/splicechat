/**
 * Unit tests for variant query format validation.
 */

import { isValidVariant } from '../src/queryValidator';

describe('Variant Query Format Validation', () => {
  test('accepts correct variant formats', () => {
    expect(isValidVariant('chr1:123456:A:G')).toBe(true);
    expect(isValidVariant('chrX:1000:C:T')).toBe(true);
    expect(isValidVariant('1:234:A:T')).toBe(true); // without chr prefix
    expect(isValidVariant('chrM:55:AT:GC')).toBe(true);
  });

  test('rejects incorrect formats', () => {
    expect(isValidVariant('chr23:1234:A:G')).toBe(false);
    expect(isValidVariant('chr1:abc:A:G')).toBe(false);
    expect(isValidVariant('chr1:1234:A')).toBe(false);
    expect(isValidVariant('chr1:1234::G')).toBe(false);
    expect(isValidVariant('')).toBe(false);
    expect(isValidVariant('randomtext')).toBe(false);
  });
});