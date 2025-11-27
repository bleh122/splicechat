/**
 * MMSplice API client for predicting tissue-specific splice variant effects.
 * Communicates with the local MMSplice microservice running on port 8000.
 */

import { CallOptions } from './common';
import axios from 'axios';

/**
 * MMSplice prediction result for a single exon.
 *
 * @property {string} id - Unique identifier for this prediction
 * @property {number} delta_logit_psi - Change in percent spliced in (PSI) logit score
 * @property {string} exons - Exon information
 * @property {string} exon_id - Exon ID
 * @property {string} gene_id - Gene ID
 * @property {string} gene_name - Gene name
 * @property {string} transcript_id - Transcript ID
 * @property {number} ref_acceptorIntron - Reference acceptor intron score
 * @property {number} ref_acceptor - Reference acceptor site score
 * @property {number} ref_exon - Reference exon score
 * @property {number} ref_donor - Reference donor site score
 * @property {number} ref_donorIntron - Reference donor intron score
 * @property {number} alt_acceptorIntron - Alternate acceptor intron score
 * @property {number} alt_acceptor - Alternate acceptor site score
 * @property {number} alt_exon - Alternate exon score
 * @property {number} alt_donor - Alternate donor site score
 * @property {number} alt_donorIntron - Alternate donor intron score
 * @property {number} pathogenicity - Predicted pathogenicity score
 * @property {number} efficiency - Splicing efficiency score
 */
export interface MMSpliceResult {
  id: string;
  delta_logit_psi: number;
  exons: string;
  exon_id: string;
  gene_id: string;
  gene_name: string;
  transcript_id: string;
  ref_acceptorIntron: number;
  ref_acceptor: number;
  ref_exon: number;
  ref_donor: number;
  ref_donorIntron: number;
  alt_acceptorIntron: number;
  alt_acceptor: number;
  alt_exon: number;
  alt_donor: number;
  alt_donorIntron: number;
  pathogenicity: number;
  efficiency: number;
}

/**
 * Calls the MMSplice microservice to predict splice variant effects.
 *
 * The MMSplice microservice must be running on localhost:8000 for this call to succeed.
 * Returns tissue-specific pathogenicity and efficiency scores for each affected exon.
 *
 * @param {CallOptions} opts - API call parameters including genome build and variant string
 * @returns {Promise<MMSpliceResult[]>} Array of MMSplice predictions, one per affected exon
 * @throws {Error} If the microservice is unavailable or the request fails
 */
export const callMMSplice = async function (
  opts: CallOptions
): Promise<MMSpliceResult[]> {
  try {
    const baseUrl = process.env['MMSPLICE_IP'] ?? 'http://localhost:8000';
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
    return response.data as MMSpliceResult[];
  } catch (error) {
    console.error('Error calling MMSplice microservice:', error);
    throw error;
  }
};