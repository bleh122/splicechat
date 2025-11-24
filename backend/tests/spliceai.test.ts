/**
 * Integration tests for SpliceAI API client.
 */

import { callSpliceAi } from '../apis/spliceai';

describe('SpliceAI API Integration Tests', () => {
  it('should return valid data for a correct API call', async () => {
    // Example from https://github.com/broadinstitute/SpliceAI-lookup
    const opts = {
      hg: 38,
      variant: 'chr8-140300616-T-G'
    };

    const result = await callSpliceAi(opts);

    expect(result).toBeDefined();
    expect(result.hg).toBe('38');
    expect(result.variant).toBe('chr8-140300616-T-G');
    expect(result.scores).toBeInstanceOf(Array);
    expect(result.source).toBeDefined();

    if (result.scores && result.scores.length > 0) {
      for (const score of result.scores) {
        expect(score).toHaveProperty('g_name');
        expect(score).toHaveProperty('t_id');
        expect(score).toHaveProperty('DS_AG');
      }
    }

    if (result.allNonZeroScores && result.allNonZeroScores.length > 0) {
      for (const nonZeroScore of result.allNonZeroScores) {
        expect(nonZeroScore).toHaveProperty('pos');
        expect(nonZeroScore).toHaveProperty('RA');
        expect(nonZeroScore).toHaveProperty('AA');
      }
    }
  }, 15000);

  describe('Error cases', () => {
    it('should return an error message for an invalid variant', async () => {
      const opts = {
        hg: 38,
        variant: 'invalid-variant'
      };

      const result = await callSpliceAi(opts);

      expect(result).toBeDefined();
      expect(result.error).toBeDefined();
      expect(result.error).toBe('Unable to parse variant: invalid-variant');
    }, 15000);

    it('should return an error message for a variant with no scores', async () => {
      const opts = {
        hg: 37,
        variant: 'chr8-140300616-T-G'
      };

      const result = await callSpliceAi(opts);
      expect(result).toBeDefined();
      expect(result.error).toBeDefined();
      expect(result.error).toBe('The SpliceAI model did not return any scores for chr8-140300616-T-G. This may be because the variant does not overlap any exons or introns defined by the GENCODE \'basic\' annotation.');
    }, 15000);
  });
});