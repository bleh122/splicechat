// Used in SpliceAI and Pangolin
export interface CallOptions {
  hg: number; // Genome build (e.g., 38)
  variant: string; // Variant in the format "chr-pos-ref-alt"
  distance?: number; // Optional distance parameter
  mask?: boolean; // Optional mask parameter
}