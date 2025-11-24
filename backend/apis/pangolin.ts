/**
 * Pangolin API client for predicting alternative splice site effects.
 * Pangolin provides delta scores for splice gain/loss predictions.
 */

import { CallOptions } from './common';
import axios from 'axios';

/**
 * Pangolin score data for a single transcript.
 *
 * @property {string} DS_SG - Delta score for splice gain
 * @property {string} DS_SL - Delta score for splice loss
 * @property {number} DP_SG - Delta position for splice gain
 * @property {number} DP_SL - Delta position for splice loss
 * @property {string} SG_REF - Reference splice gain score
 * @property {string} SG_ALT - Alternate splice gain score
 * @property {string} SL_REF - Reference splice loss score
 * @property {string} SL_ALT - Alternate splice loss score
 * @property {string} g_id - Gene ID
 * @property {string} g_name - Gene name
 * @property {string} t_id - Transcript ID
 * @property {string} t_priority - Transcript priority
 * @property {string[]} t_refseq_ids - RefSeq transcript IDs
 * @property {string} t_strand - Strand orientation (+ or -)
 * @property {string} t_type - Transcript type
 */
export interface PangolinScore {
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

/**
 * Non-zero splice scores at specific genomic positions.
 *
 * @property {number} pos - Position relative to variant
 * @property {string} SL_REF - Reference splice loss score
 * @property {string} SL_ALT - Alternate splice loss score
 * @property {string} SG_REF - Reference splice gain score
 * @property {string} SG_ALT - Alternate splice gain score
 */
export interface PangolinNonZeroScore {
  pos: number;
  SL_REF: string;
  SL_ALT: string;
  SG_REF: string;
  SG_ALT: string;
}

/**
 * Complete response from Pangolin API containing variant predictions.
 *
 * @property {number} distance - Distance parameter used
 * @property {string} hg - Genome build version
 * @property {string} variant - Input variant string
 * @property {string} mask - Masking mode (0 for raw, 1 for masked)
 * @property {string} [genomeVersion] - Detailed genome version
 * @property {string} [chrom] - Chromosome
 * @property {number} [pos] - Position
 * @property {string} [ref] - Reference allele
 * @property {string} [alt] - Alternate allele
 * @property {PangolinScore[]} [scores] - Transcript-level predictions
 * @property {string} source - API source identifier
 * @property {PangolinNonZeroScore[]} [allNonZeroScores] - All non-zero scores
 * @property {string} [allNonZeroScoresStrand] - Strand for non-zero scores
 * @property {string} [allNonZeroScoresTranscriptId] - Transcript ID for non-zero scores
 * @property {string} [error] - Error message if request failed
 */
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

/**
 * Calls the Pangolin API to predict splice variant effects.
 *
 * Pangolin analyzes variants for their impact on alternative splicing by computing
 * delta scores (DS) for splice gain (SG) and splice loss (SL) at various positions.
 *
 * @param {CallOptions} opts - API call parameters including genome build and variant string
 * @returns {Promise<PangolinResult>} Pangolin prediction results with transcript-level scores
 * @throws {Error} If the API request fails or returns an error
 */
export const callPangolin = async function (opts: CallOptions): Promise<PangolinResult> {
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
    return response.data as PangolinResult;
  } catch (error) {
    console.error('Error calling Pangolin API:', error);
    throw error;
  }
};