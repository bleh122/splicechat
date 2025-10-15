import axios from 'axios';

interface CallOptions {
  hg: number; // Genome build (e.g., 38)
  variant: string; // Variant in the format "chr-pos-ref-alt"
  distance?: number; // Optional distance parameter
  mask?: boolean; // Optional mask parameter
}

interface Score {
  DS_AG: string;
  DS_AL: string;
  DS_DG: string;
  DS_DL: string;
  DP_AG: number;
  DP_AL: number;
  DP_DG: number;
  DP_DL: number;
  DS_AG_REF: string;
  DS_AL_REF: string;
  DS_DG_REF: string;
  DS_DL_REF: string;
  DS_AG_ALT: string;
  DS_AL_ALT: string;
  DS_DG_ALT: string;
  DS_DL_ALT: string;
  SCORES_FOR_INSERTED_BASES: Score[];
  g_id: string;
  g_name: string;
  t_id: string;
  t_priority: string;
  t_refseq_ids: string[];
  t_strand: string;
  t_type: string;
}

interface NonZeroScore {
  pos: number;
  RA: string;
  AA: string;
  RD: string;
  AD: string;
}

interface SpliceAIResult {
  distance: number;
  hg: string;
  variant: string;
  mask: number;
  genomeVersion?: string;
  chrom?: string;
  pos?: number;
  ref?: string;
  alt?: string;
  scores?: Score[];
  source: string;
  allNonZeroScores?: NonZeroScore[];
  allNonZeroScoresStrand?: string;
  allNonZeroScoresTranscriptId?: string;
  error?: string;
}

const call = async function (opts: CallOptions): Promise<SpliceAIResult> {
  try {
    const baseUrl = `https://spliceai-${opts.hg}-xwkwwwxdwq-uc.a.run.app/spliceai/`;
    const params: Record<string, string | number> = {
      hg: opts.hg,
      variant: opts.variant
    };

    if (opts.distance !== undefined) {
      params.distance = opts.distance;
    }

    if (opts.mask !== undefined) {
      params.mask = opts.mask ? 1 : 0;
    }

    const response = await axios.get(baseUrl, { params });
    return response.data;
  } catch (error) {
    console.error('Error calling SpliceAI API:', error);
    throw error;
  }
};

export { call };