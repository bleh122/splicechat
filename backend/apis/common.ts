/**
 * Common options for calling bioinformatics prediction APIs (SpliceAI, Pangolin, MMSplice).
 *
 * @property {number} hg - Genome build version: 37 or 38
 * @property {string} variant - Variant in format "chrom-pos-ref-alt" (e.g., "chr17-43044295-G-A")
 * @property {number} [distance] - Distance parameter for prediction models (default: 50)
 * @property {boolean} [mask] - false for raw scores, true for masked scores (default: false)
 */
export interface CallOptions {
  hg: number;
  variant: string;
  distance?: number;
  mask?: boolean;
}