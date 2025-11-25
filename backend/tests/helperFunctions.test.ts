/**
 * Unit tests for helper functions used in variant analysis API processing.
 * Tests API call orchestration with dependency injection for mocking.
 */

import { obtainAPIResults, APIFunctions, summarisePangolin, summariseSpliceAI } from '../src/helperFunctions';
import { RequestContents } from '../src/server';
import { PangolinResult } from '../apis/pangolin';
import { SpliceAIResult } from '../apis/spliceai';
import { MMSpliceResult } from '../apis/mmsplice';
import { CallOptions } from '../apis/common';

// Mock the systemPrompts module to avoid file reading issues in tests
jest.mock('../prompts/systemPrompts.js', () => ({
  variantExtractionPrompt: 'mock prompt',
  analysisSystemPrompt: 'mock analysis prompt',
  naturalLangSystemPrompt: 'mock natural lang prompt'
}));

describe('obtainAPIResults', () => {
  // Mock variant data for testing
  const mockVariant: CallOptions = {
    hg: 38,
    variant: '1:100:A:T',
    distance: 50,
    mask: false
  };

  // Mock request content with variant and configuration
  const mockMessageContent: RequestContents = {
    message: 'test message',
    variant: mockVariant,
    response: undefined,
    prev_results: undefined,
    use_mmsplice: true
  };

  // Mock Pangolin API response
  const mockPangolinResult: PangolinResult = {
    hg: 'hg38',
    variant: '1:100:A:T',
    distance: 50,
    mask: '0',
    chrom: '1',
    pos: 100,
    ref: 'A',
    alt: 'T',
    source: 'pangolin',
    scores: [],
    allNonZeroScores: []
  };

  // Mock SpliceAI API response
  const mockSpliceAIResult: SpliceAIResult = {
    hg: 'hg38',
    variant: '1:100:A:T',
    distance: 50,
    mask: 0,
    chrom: '1',
    pos: 100,
    ref: 'A',
    alt: 'T',
    source: 'spliceai',
    scores: [],
    allNonZeroScores: []
  };

  // Mock MMSplice API response
  const mockMMSpliceResult: MMSpliceResult[] = [
    {
      id: 'test-id',
      delta_logit_psi: 0.5,
      exons: 'exon1',
      exon_id: 'exon1',
      gene_id: 'GENE1',
      gene_name: 'TestGene',
      transcript_id: 'TRANS1',
      ref_acceptorIntron: 0.1,
      ref_acceptor: 0.2,
      ref_exon: 0.3,
      ref_donor: 0.4,
      ref_donorIntron: 0.5,
      alt_acceptorIntron: 0.6,
      alt_acceptor: 0.7,
      alt_exon: 0.8,
      alt_donor: 0.9,
      alt_donorIntron: 1.0,
      pathogenicity: 0.75,
      efficiency: 0.85
    }
  ];

  test('calls all APIs when all results are undefined and use_mmsplice is true', async () => {
    const mockAPIFunctions: APIFunctions = {
      callPangolin: jest.fn().mockResolvedValue(mockPangolinResult),
      callSpliceAi: jest.fn().mockResolvedValue(mockSpliceAIResult),
      callMMSplice: jest.fn().mockResolvedValue(mockMMSpliceResult)
    };

    const currentResults = [undefined, undefined, undefined];
    const result = await obtainAPIResults(currentResults, mockMessageContent, mockAPIFunctions);

    expect(mockAPIFunctions.callPangolin).toHaveBeenCalledWith(mockVariant);
    expect(mockAPIFunctions.callSpliceAi).toHaveBeenCalledWith(mockVariant);
    expect(mockAPIFunctions.callMMSplice).toHaveBeenCalledWith(mockVariant);
    expect(result).toEqual([mockPangolinResult, mockSpliceAIResult, mockMMSpliceResult]);
  });

  test('does not call Pangolin API when result already exists', async () => {
    const mockAPIFunctions: APIFunctions = {
      callPangolin: jest.fn(),
      callSpliceAi: jest.fn().mockResolvedValue(mockSpliceAIResult),
      callMMSplice: jest.fn().mockResolvedValue(mockMMSpliceResult)
    };

    const currentResults = [mockPangolinResult, undefined, undefined];
    const result = await obtainAPIResults(currentResults, mockMessageContent, mockAPIFunctions);

    expect(mockAPIFunctions.callPangolin).not.toHaveBeenCalled();
    expect(mockAPIFunctions.callSpliceAi).toHaveBeenCalledWith(mockVariant);
    expect(mockAPIFunctions.callMMSplice).toHaveBeenCalledWith(mockVariant);
    expect(result[0]).toEqual(mockPangolinResult);
  });

  test('does not call SpliceAI API when result already exists', async () => {
    const mockAPIFunctions: APIFunctions = {
      callPangolin: jest.fn().mockResolvedValue(mockPangolinResult),
      callSpliceAi: jest.fn(),
      callMMSplice: jest.fn().mockResolvedValue(mockMMSpliceResult)
    };

    const currentResults = [undefined, mockSpliceAIResult, undefined];
    const result = await obtainAPIResults(currentResults, mockMessageContent, mockAPIFunctions);

    expect(mockAPIFunctions.callPangolin).toHaveBeenCalledWith(mockVariant);
    expect(mockAPIFunctions.callSpliceAi).not.toHaveBeenCalled();
    expect(mockAPIFunctions.callMMSplice).toHaveBeenCalledWith(mockVariant);
    expect(result[1]).toEqual(mockSpliceAIResult);
  });

  test('does not call MMSplice API when use_mmsplice is false', async () => {
    const mockAPIFunctions: APIFunctions = {
      callPangolin: jest.fn().mockResolvedValue(mockPangolinResult),
      callSpliceAi: jest.fn().mockResolvedValue(mockSpliceAIResult),
      callMMSplice: jest.fn()
    };

    const messageContentWithoutMMSplice = { ...mockMessageContent, use_mmsplice: false };
    const currentResults = [undefined, undefined, undefined];
    const result = await obtainAPIResults(currentResults, messageContentWithoutMMSplice, mockAPIFunctions);

    expect(mockAPIFunctions.callPangolin).toHaveBeenCalled();
    expect(mockAPIFunctions.callSpliceAi).toHaveBeenCalled();
    expect(mockAPIFunctions.callMMSplice).not.toHaveBeenCalled();
    expect(result[2]).toBeUndefined();
  });

  test('does not call MMSplice API when result already exists', async () => {
    const mockAPIFunctions: APIFunctions = {
      callPangolin: jest.fn().mockResolvedValue(mockPangolinResult),
      callSpliceAi: jest.fn().mockResolvedValue(mockSpliceAIResult),
      callMMSplice: jest.fn()
    };

    const currentResults = [undefined, undefined, mockMMSpliceResult];
    const result = await obtainAPIResults(currentResults, mockMessageContent, mockAPIFunctions);

    expect(mockAPIFunctions.callMMSplice).not.toHaveBeenCalled();
    expect(result[2]).toEqual(mockMMSpliceResult);
  });

  test('handles API failures gracefully and leaves undefined for failed calls', async () => {
    const mockAPIFunctions: APIFunctions = {
      callPangolin: jest.fn().mockRejectedValue(new Error('Pangolin API failed')),
      callSpliceAi: jest.fn().mockResolvedValue(mockSpliceAIResult),
      callMMSplice: jest.fn().mockRejectedValue(new Error('MMSplice API failed'))
    };

    const currentResults = [undefined, undefined, undefined];
    const result = await obtainAPIResults(currentResults, mockMessageContent, mockAPIFunctions);

    expect(result[0]).toBeUndefined();
    expect(result[1]).toEqual(mockSpliceAIResult);
    expect(result[2]).toBeUndefined();
  });

  test('returns unchanged results when all APIs already have results', async () => {
    const mockAPIFunctions: APIFunctions = {
      callPangolin: jest.fn(),
      callSpliceAi: jest.fn(),
      callMMSplice: jest.fn()
    };

    const currentResults = [mockPangolinResult, mockSpliceAIResult, mockMMSpliceResult];
    const result = await obtainAPIResults(currentResults, mockMessageContent, mockAPIFunctions);

    expect(mockAPIFunctions.callPangolin).not.toHaveBeenCalled();
    expect(mockAPIFunctions.callSpliceAi).not.toHaveBeenCalled();
    expect(mockAPIFunctions.callMMSplice).not.toHaveBeenCalled();
    expect(result).toEqual(currentResults);
  });

});

describe('summarisePangolin', () => {
  test('summarisePangolin returns null when input is undefined', () => {
    const result = summarisePangolin(undefined);
    expect(result).toBeNull();
  });

  test('summarisePangolin returns null when input is null', () => {
    const result = summarisePangolin(null);
    expect(result).toBeNull();
  });

  test('summarisePangolin returns summarized result with empty scores', () => {
    const pangolinResult: PangolinResult = {
      hg: 'hg38',
      variant: '1:100:A:T',
      distance: 50,
      mask: '0',
      chrom: '1',
      pos: 100,
      ref: 'A',
      alt: 'T',
      source: 'pangolin',
      scores: [],
      allNonZeroScores: []
    };

    const result = summarisePangolin(pangolinResult);

    expect(result).toEqual({
      hg: 'hg38',
      variant: '1:100:A:T',
      distance: 50,
      mask: '0',
      chrom: '1',
      pos: 100,
      ref: 'A',
      alt: 'T',
      topScores: [],
      nonZeroCount: 0
    });
  });

  test('summarisePangolin returns top 3 scores when more than 3 scores exist', () => {
    const pangolinResult: PangolinResult = {
      hg: 'hg38',
      variant: '1:100:A:T',
      distance: 50,
      mask: '0',
      chrom: '1',
      pos: 100,
      ref: 'A',
      alt: 'T',
      source: 'pangolin',
      scores: [
        { t_id: 'TRANS1', t_strand: '+', DS_SG: '0.1', DS_SL: '0.2', DP_SG: 1, DP_SL: 2, SG_REF: '0.05', SG_ALT: '0.15', SL_REF: '0.1', SL_ALT: '0.3', g_id: 'GENE1', g_name: 'TestGene1', t_priority: '1', t_refseq_ids: [], t_type: 'protein_coding' },
        { t_id: 'TRANS2', t_strand: '-', DS_SG: '0.3', DS_SL: '0.4', DP_SG: 3, DP_SL: 4, SG_REF: '0.15', SG_ALT: '0.45', SL_REF: '0.2', SL_ALT: '0.6', g_id: 'GENE2', g_name: 'TestGene2', t_priority: '2', t_refseq_ids: [], t_type: 'protein_coding' },
        { t_id: 'TRANS3', t_strand: '+', DS_SG: '0.5', DS_SL: '0.6', DP_SG: 5, DP_SL: 6, SG_REF: '0.25', SG_ALT: '0.75', SL_REF: '0.3', SL_ALT: '0.9', g_id: 'GENE3', g_name: 'TestGene3', t_priority: '3', t_refseq_ids: [], t_type: 'protein_coding' },
        { t_id: 'TRANS4', t_strand: '-', DS_SG: '0.7', DS_SL: '0.8', DP_SG: 7, DP_SL: 8, SG_REF: '0.35', SG_ALT: '1.05', SL_REF: '0.4', SL_ALT: '1.2', g_id: 'GENE4', g_name: 'TestGene4', t_priority: '4', t_refseq_ids: [], t_type: 'protein_coding' },
        { t_id: 'TRANS5', t_strand: '+', DS_SG: '0.9', DS_SL: '1.0', DP_SG: 9, DP_SL: 10, SG_REF: '0.45', SG_ALT: '1.35', SL_REF: '0.5', SL_ALT: '1.5', g_id: 'GENE5', g_name: 'TestGene5', t_priority: '5', t_refseq_ids: [], t_type: 'protein_coding' }
      ],
      allNonZeroScores: [
        { pos: 1, SL_REF: '0.1', SL_ALT: '0.3', SG_REF: '0.05', SG_ALT: '0.15' },
        { pos: 3, SL_REF: '0.2', SL_ALT: '0.6', SG_REF: '0.15', SG_ALT: '0.45' }
      ]
    };

    const result = summarisePangolin(pangolinResult);

    expect(result?.topScores).toHaveLength(3);
    expect(result?.topScores).toEqual([
      { t_id: 'TRANS1', t_strand: '+', DS_SG: '0.1', DS_SL: '0.2', DP_SG: 1, DP_SL: 2 },
      { t_id: 'TRANS2', t_strand: '-', DS_SG: '0.3', DS_SL: '0.4', DP_SG: 3, DP_SL: 4 },
      { t_id: 'TRANS3', t_strand: '+', DS_SG: '0.5', DS_SL: '0.6', DP_SG: 5, DP_SL: 6 }
    ]);
    expect(result?.nonZeroCount).toBe(2);
  });

  test('summarisePangolin handles result with fewer than 3 scores', () => {
    const pangolinResult: PangolinResult = {
      hg: 'hg38',
      variant: '1:100:A:T',
      distance: 50,
      mask: '0',
      chrom: '1',
      pos: 100,
      ref: 'A',
      alt: 'T',
      source: 'pangolin',
      scores: [
        { t_id: 'TRANS1', t_strand: '+', DS_SG: '0.1', DS_SL: '0.2', DP_SG: 1, DP_SL: 2, SG_REF: '0.05', SG_ALT: '0.15', SL_REF: '0.1', SL_ALT: '0.3', g_id: 'GENE1', g_name: 'TestGene1', t_priority: '1', t_refseq_ids: [], t_type: 'protein_coding' }
      ],
      allNonZeroScores: [
        { pos: 1, SL_REF: '0.1', SL_ALT: '0.3', SG_REF: '0.05', SG_ALT: '0.15' }
      ]
    };

    const result = summarisePangolin(pangolinResult);

    expect(result?.topScores).toHaveLength(1);
    expect(result?.nonZeroCount).toBe(1);
  });

  test('summarisePangolin handles undefined scores array', () => {
    const pangolinResult = {
      hg: 'hg38',
      variant: '1:100:A:T',
      distance: 50,
      mask: '0',
      chrom: '1',
      pos: 100,
      ref: 'A',
      alt: 'T',
      source: 'pangolin',
      scores: undefined,
      allNonZeroScores: undefined
    } as unknown as PangolinResult;

    const result = summarisePangolin(pangolinResult);

    expect(result?.topScores).toEqual([]);
    expect(result?.nonZeroCount).toBe(0);
  });
});

describe('summariseSpliceAI', () => {
  test('summariseSpliceAI returns null when input is undefined', () => {
    const result = summariseSpliceAI(undefined);
    expect(result).toBeNull();
  });

  test('summariseSpliceAI returns null when input is null', () => {
    const result = summariseSpliceAI(null);
    expect(result).toBeNull();
  });

  test('summariseSpliceAI returns summarized result with empty scores', () => {
    const spliceAIResult: SpliceAIResult = {
      hg: 'hg38',
      variant: '1:100:A:T',
      distance: 50,
      mask: 0,
      chrom: '1',
      pos: 100,
      ref: 'A',
      alt: 'T',
      source: 'spliceai',
      scores: [],
      allNonZeroScores: []
    };

    const result = summariseSpliceAI(spliceAIResult);

    expect(result).toEqual({
      hg: 'hg38',
      variant: '1:100:A:T',
      distance: 50,
      mask: 0,
      chrom: '1',
      pos: 100,
      ref: 'A',
      alt: 'T',
      topScores: [],
      nonZeroCount: 0
    });
  });

  test('summariseSpliceAI returns top 3 scores when more than 3 scores exist', () => {
    const spliceAIResult: SpliceAIResult = {
      hg: 'hg38',
      variant: '1:100:A:T',
      distance: 50,
      mask: 0,
      chrom: '1',
      pos: 100,
      ref: 'A',
      alt: 'T',
      source: 'spliceai',
      scores: [
        { t_id: 'TRANS1', t_strand: '+', DS_AG: '0.1', DS_AL: '0.2', DS_DG: '0.3', DS_DL: '0.4', DP_AG: 1, DP_AL: 2, DP_DG: 3, DP_DL: 4, DS_AG_REF: '0.05', DS_AL_REF: '0.1', DS_DG_REF: '0.15', DS_DL_REF: '0.2', DS_AG_ALT: '0.15', DS_AL_ALT: '0.3', DS_DG_ALT: '0.45', DS_DL_ALT: '0.6', SCORES_FOR_INSERTED_BASES: [], g_id: 'GENE1', g_name: 'TestGene1', t_priority: '1', t_refseq_ids: [], t_type: 'protein_coding' },
        { t_id: 'TRANS2', t_strand: '-', DS_AG: '0.5', DS_AL: '0.6', DS_DG: '0.7', DS_DL: '0.8', DP_AG: 5, DP_AL: 6, DP_DG: 7, DP_DL: 8, DS_AG_REF: '0.25', DS_AL_REF: '0.3', DS_DG_REF: '0.35', DS_DL_REF: '0.4', DS_AG_ALT: '0.75', DS_AL_ALT: '0.9', DS_DG_ALT: '1.05', DS_DL_ALT: '1.2', SCORES_FOR_INSERTED_BASES: [], g_id: 'GENE2', g_name: 'TestGene2', t_priority: '2', t_refseq_ids: [], t_type: 'protein_coding' },
        { t_id: 'TRANS3', t_strand: '+', DS_AG: '0.9', DS_AL: '1.0', DS_DG: '1.1', DS_DL: '1.2', DP_AG: 9, DP_AL: 10, DP_DG: 11, DP_DL: 12, DS_AG_REF: '0.45', DS_AL_REF: '0.5', DS_DG_REF: '0.55', DS_DL_REF: '0.6', DS_AG_ALT: '1.35', DS_AL_ALT: '1.5', DS_DG_ALT: '1.65', DS_DL_ALT: '1.8', SCORES_FOR_INSERTED_BASES: [], g_id: 'GENE3', g_name: 'TestGene3', t_priority: '3', t_refseq_ids: [], t_type: 'protein_coding' },
        { t_id: 'TRANS4', t_strand: '-', DS_AG: '1.3', DS_AL: '1.4', DS_DG: '1.5', DS_DL: '1.6', DP_AG: 13, DP_AL: 14, DP_DG: 15, DP_DL: 16, DS_AG_REF: '0.65', DS_AL_REF: '0.7', DS_DG_REF: '0.75', DS_DL_REF: '0.8', DS_AG_ALT: '1.95', DS_AL_ALT: '2.1', DS_DG_ALT: '2.25', DS_DL_ALT: '2.4', SCORES_FOR_INSERTED_BASES: [], g_id: 'GENE4', g_name: 'TestGene4', t_priority: '4', t_refseq_ids: [], t_type: 'protein_coding' },
        { t_id: 'TRANS5', t_strand: '+', DS_AG: '1.7', DS_AL: '1.8', DS_DG: '1.9', DS_DL: '2.0', DP_AG: 17, DP_AL: 18, DP_DG: 19, DP_DL: 20, DS_AG_REF: '0.85', DS_AL_REF: '0.9', DS_DG_REF: '0.95', DS_DL_REF: '1.0', DS_AG_ALT: '2.55', DS_AL_ALT: '2.7', DS_DG_ALT: '2.85', DS_DL_ALT: '3.0', SCORES_FOR_INSERTED_BASES: [], g_id: 'GENE5', g_name: 'TestGene5', t_priority: '5', t_refseq_ids: [], t_type: 'protein_coding' }
      ],
      allNonZeroScores: [
        { pos: 1, RA: '0.05', AA: '0.15', RD: '0.15', AD: '0.45' },
        { pos: 2, RA: '0.25', AA: '0.75', RD: '0.35', AD: '1.05' },
        { pos: 3, RA: '0.45', AA: '1.35', RD: '0.55', AD: '1.65' }
      ]
    };

    const result = summariseSpliceAI(spliceAIResult);

    expect(result?.topScores).toHaveLength(3);
    expect(result?.topScores).toEqual([
      { t_id: 'TRANS1', t_strand: '+', DS_AG: '0.1', DS_AL: '0.2', DS_DG: '0.3', DS_DL: '0.4', DP_AG: 1, DP_AL: 2, DP_DG: 3, DP_DL: 4 },
      { t_id: 'TRANS2', t_strand: '-', DS_AG: '0.5', DS_AL: '0.6', DS_DG: '0.7', DS_DL: '0.8', DP_AG: 5, DP_AL: 6, DP_DG: 7, DP_DL: 8 },
      { t_id: 'TRANS3', t_strand: '+', DS_AG: '0.9', DS_AL: '1.0', DS_DG: '1.1', DS_DL: '1.2', DP_AG: 9, DP_AL: 10, DP_DG: 11, DP_DL: 12 }
    ]);
    expect(result?.nonZeroCount).toBe(3);
  });

  test('summariseSpliceAI handles result with fewer than 3 scores', () => {
    const spliceAIResult: SpliceAIResult = {
      hg: 'hg38',
      variant: '1:100:A:T',
      distance: 50,
      mask: 0,
      chrom: '1',
      pos: 100,
      ref: 'A',
      alt: 'T',
      source: 'spliceai',
      scores: [
        { t_id: 'TRANS1', t_strand: '+', DS_AG: '0.1', DS_AL: '0.2', DS_DG: '0.3', DS_DL: '0.4', DP_AG: 1, DP_AL: 2, DP_DG: 3, DP_DL: 4, DS_AG_REF: '0.05', DS_AL_REF: '0.1', DS_DG_REF: '0.15', DS_DL_REF: '0.2', DS_AG_ALT: '0.15', DS_AL_ALT: '0.3', DS_DG_ALT: '0.45', DS_DL_ALT: '0.6', SCORES_FOR_INSERTED_BASES: [], g_id: 'GENE1', g_name: 'TestGene1', t_priority: '1', t_refseq_ids: [], t_type: 'protein_coding' }
      ],
      allNonZeroScores: [
        { pos: 1, RA: '0.05', AA: '0.15', RD: '0.15', AD: '0.45' }
      ]
    };

    const result = summariseSpliceAI(spliceAIResult);

    expect(result?.topScores).toHaveLength(1);
    expect(result?.nonZeroCount).toBe(1);
  });

  test('summariseSpliceAI handles undefined scores array', () => {
    const spliceAIResult = {
      hg: 'hg38',
      variant: '1:100:A:T',
      distance: 50,
      mask: 0,
      chrom: '1',
      pos: 100,
      ref: 'A',
      alt: 'T',
      source: 'spliceai',
      scores: undefined,
      allNonZeroScores: undefined
    } as unknown as SpliceAIResult;

    const result = summariseSpliceAI(spliceAIResult);

    expect(result?.topScores).toEqual([]);
    expect(result?.nonZeroCount).toBe(0);
  });
});