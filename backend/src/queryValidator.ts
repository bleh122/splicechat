/**
 * Validates if a string is a properly formatted genetic variant.
 *
 * Accepts format: "chr1:123456:A:G" or "1:123456:A:G"
 * Valid chromosomes: 1-22, X, Y, M
 *
 * @param {string} query - Variant string to validate
 * @returns {boolean} True if valid variant format, false otherwise
 */
export function isValidVariant(query: string): boolean {
  if (!query || typeof query !== 'string') return false;

  // Expect "chr1:123456:A:G"
  const regex = /^(chr)?(?:[1-9]|1[0-9]|2[0-2]|X|Y|M):[1-9]\d*:[ACGTN]+:[ACGTN]+$/i;
  return regex.test(query.trim());
}