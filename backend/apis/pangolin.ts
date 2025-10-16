import { CallOptions } from './common';
import axios from 'axios';

interface PangolinScore {
  DS_SG: string;
  DS_SL: string;
  DP_SG: number;
  DP_SL: number;
  SG_REF: string;
  SG_ALT: string;
  SL_REF: string;
  SL_ALT: string;
  g_id: string;
  g_name: string;
  t_id: string;
  t_priority: string;
  t_refseq_ids: string[];
  t_strand: string;
  t_type: string;
}

interface PangolinNonZeroScore {
  pos: number;
  SL_REF: string;
  SL_ALT: string;
  SG_REF: string;
  SG_ALT: string;
}

export interface PangolinResult {
  distance: number;
  hg: string;
  variant: string;
  mask: string;
  genomeVersion?: string;
  chrom?: string;
  pos?: number;
  ref?: string;
  alt?: string;
  scores?: PangolinScore[];
  source: string;
  allNonZeroScores?: PangolinNonZeroScore[];
  allNonZeroScoresStrand?: string;
  allNonZeroScoresTranscriptId?: string;
  error?: string;
}

const call_pangolin = async function (opts: CallOptions): Promise<PangolinResult> {
  try {
    const baseUrl = `https://pangolin-${opts.hg}-xwkwwwxdwq-uc.a.run.app/pangolin/`;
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
    console.error('Error calling Pangolin API:', error);
    throw error;
  }
};

export { call_pangolin };