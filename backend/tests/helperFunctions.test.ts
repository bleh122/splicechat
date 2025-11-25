/**
 * Unit tests for helper functions used in variant analysis API processing.
 * Tests API call orchestration with dependency injection for mocking.
 */

import { obtainAPIResults, APIFunctions } from '../src/helperFunctions';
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