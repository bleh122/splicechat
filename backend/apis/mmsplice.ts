import { CallOptions } from './common';
import axios from 'axios';
// import { isValidVariant } from '../src/queryValidator';

interface MMSpliceResult {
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

const callMMSplice = async function (
  opts: CallOptions
): Promise<MMSpliceResult[]> {
  try {
    const baseUrl = 'http://localhost:8000/';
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
    console.error('Error Calling MMSplice Microservice:', error);
    throw error;
  }
};

export { callMMSplice };