/**
 * Shared TypeScript type definitions for the variant analysis API.
 */

import { CallOptions } from '../apis/common.js';
import { MMSpliceResult } from '../apis/mmsplice.js';
import { PangolinResult } from '../apis/pangolin.js';
import { SpliceAIResult } from '../apis/spliceai.js';

/**
 * Combined results from neural network prediction APIs.
 *
 * @property {SpliceAIResult} splice_ai - SpliceAI prediction results
 * @property {PangolinResult} pangolin - Pangolin prediction results
 * @property {MMSpliceResult[]} mmsplice - MMSplice prediction results per exon
 */
export interface NeuralNetworkResults {
  splice_ai: SpliceAIResult;
  pangolin: PangolinResult;
  mmsplice: MMSpliceResult[];
}

/**
 * Chat message with variant query and analysis results.
 *
 * @property {string} message - User message or variant query
 * @property {CallOptions | undefined} variant - Parsed variant parameters if present
 * @property {string | undefined} response - AI-generated response text
 * @property {NeuralNetworkResults | undefined} prev_results - Previous API prediction results
 * @property {boolean} use_mmsplice - Whether to include MMSplice predictions
 */
export interface RequestContents {
  message: string;
  variant: undefined | CallOptions;
  response: undefined | string;
  prev_results: undefined | NeuralNetworkResults;
  use_mmsplice: boolean;
}
