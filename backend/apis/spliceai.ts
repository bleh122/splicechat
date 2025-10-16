import { CallOptions } from './common';
import axios from 'axios';

interface SpliceAIScore {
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
  SCORES_FOR_INSERTED_BASES: SpliceAIScore[];
  g_id: string;
  g_name: string;
  t_id: string;
  t_priority: string;
  t_refseq_ids: string[];
  t_strand: string;
  t_type: string;
}

interface SpliceAINonZeroScore {
  pos: number;
  RA: string;
  AA: string;
  RD: string;
  AD: string;
}

export interface SpliceAIResult {
  distance: number;
  hg: string;
  variant: string;
  mask: number;
  genomeVersion?: string;
  chrom?: string;
  pos?: number;
  ref?: string;
  alt?: string;
  scores?: SpliceAIScore[];
  source: string;
  allNonZeroScores?: SpliceAINonZeroScore[];
  allNonZeroScoresStrand?: string;
  allNonZeroScoresTranscriptId?: string;
  error?: string;
}

const call_splice_ai = async function (opts: CallOptions): Promise<SpliceAIResult> {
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

export { call_splice_ai };