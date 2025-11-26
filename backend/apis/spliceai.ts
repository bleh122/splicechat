/**
 * SpliceAI API client for predicting splice variant effects.
 * SpliceAI uses deep learning to predict splice site creation and disruption.
 */

import { CallOptions } from './common';
import axios from 'axios';

/**
 * SpliceAI score data for a single transcript.
 *
 * @property {string} DS_AG - Delta score for acceptor gain
 * @property {string} DS_AL - Delta score for acceptor loss
 * @property {string} DS_DG - Delta score for donor gain
 * @property {string} DS_DL - Delta score for donor loss
 * @property {number} DP_AG - Delta position for acceptor gain
 * @property {number} DP_AL - Delta position for acceptor loss
 * @property {number} DP_DG - Delta position for donor gain
 * @property {number} DP_DL - Delta position for donor loss
 * @property {string} DS_AG_REF - Reference acceptor gain score
 * @property {string} DS_AL_REF - Reference acceptor loss score
 * @property {string} DS_DG_REF - Reference donor gain score
 * @property {string} DS_DL_REF - Reference donor loss score
 * @property {string} DS_AG_ALT - Alternate acceptor gain score
 * @property {string} DS_AL_ALT - Alternate acceptor loss score
 * @property {string} DS_DG_ALT - Alternate donor gain score
 * @property {string} DS_DL_ALT - Alternate donor loss score
 * @property {SpliceAIScore[]} SCORES_FOR_INSERTED_BASES - Scores for insertions
 * @property {string} g_id - Gene ID
 * @property {string} g_name - Gene name
 * @property {string} t_id - Transcript ID
 * @property {string} t_priority - Transcript priority
 * @property {string[]} t_refseq_ids - RefSeq transcript IDs
 * @property {string} t_strand - Strand orientation (+ or -)
 * @property {string} t_type - Transcript type
 */
export interface SpliceAIScore {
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

/**
 * Non-zero splice scores at specific genomic positions.
 *
 * @property {number} pos - Position relative to variant
 * @property {string} RA - Reference acceptor score
 * @property {string} AA - Alternate acceptor score
 * @property {string} RD - Reference donor score
 * @property {string} AD - Alternate donor score
 */
export interface SpliceAINonZeroScore {
  pos: number;
  RA: string;
  AA: string;
  RD: string;
  AD: string;
}

/**
 * Complete response from SpliceAI API containing variant predictions.
 *
 * @property {number} distance - Distance parameter used
 * @property {string} hg - Genome build version
 * @property {string} variant - Input variant string
 * @property {number} mask - Masking mode (0 for raw, 1 for masked)
 * @property {string} [genomeVersion] - Detailed genome version
 * @property {string} [chrom] - Chromosome
 * @property {number} [pos] - Position
 * @property {string} [ref] - Reference allele
 * @property {string} [alt] - Alternate allele
 * @property {SpliceAIScore[]} [scores] - Transcript-level predictions
 * @property {string} source - API source identifier
 * @property {SpliceAINonZeroScore[]} [allNonZeroScores] - All non-zero scores
 * @property {string} [allNonZeroScoresStrand] - Strand for non-zero scores
 * @property {string} [allNonZeroScoresTranscriptId] - Transcript ID for non-zero scores
 * @property {string} [error] - Error message if request failed
 */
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

/**
 * Calls the SpliceAI API to predict splice variant effects.
 *
 * SpliceAI uses deep neural networks to predict how variants affect RNA splicing.
 * Returns delta scores (DS) for acceptor/donor gain and loss at various positions.
 *
 * @param {CallOptions} opts - API call parameters including genome build and variant string
 * @returns {Promise<SpliceAIResult>} SpliceAI prediction results with transcript-level scores
 * @throws {Error} If the API request fails or returns an error
 */
export const callSpliceAi = async function (opts: CallOptions): Promise<SpliceAIResult> {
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
    return response.data as SpliceAIResult;
  } catch (error) {
    console.error('Error calling SpliceAI API:', error);
    throw error;
  }
};