/**
 * Query validation utilities for genetic variant analysis.
 */

/**
 * Validates if a string is a properly formatted genetic variant.
 *
 * Accepts format: "chr1:123456:A:G" or "1:123456:A:G"
 * - Chromosomes: 1-22, X, Y, M (with optional "chr" prefix)
 * - Position: Positive integer (no leading zeros)
 * - Ref/Alt alleles: One or more nucleotides (A, C, G, T, N)
 *
 * @param {string} query - Variant string to validate
 * @returns {boolean} True if valid variant format, false otherwise
 */
export const isValidVariant = function (query: string): boolean {
  if (!query || typeof query !== 'string') return false;

  // Match format: (chr)?<chrom>:<pos>:<ref>:<alt>
  // Chromosomes: 1-22, X, Y, M
  // Position: positive integer (no leading zeros)
  // Alleles: one or more valid nucleotides (ACGTN)
  const regex = /^(chr)?(?:[1-9]|1[0-9]|2[0-2]|X|Y|M):[1-9]\d*:[ACGTN]+:[ACGTN]+$/i;
  return regex.test(query.trim());
};