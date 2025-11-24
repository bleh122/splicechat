/**
 * Integration tests for Pangolin API client.
 */

import { callPangolin } from '../apis/pangolin';

describe('Pangolin API Integration Tests', () => {
  it('should return valid data for a correct API call', async () => {
    const opts = {
      hg: 38,
      variant: 'chr8-140300616-T-G'
    };

    const result = await callPangolin(opts);

    expect(result).toBeDefined();
    expect(result.hg).toBe('38');
    expect(result.variant).toBe('chr8-140300616-T-G');
    expect(result.scores).toBeInstanceOf(Array);
    expect(result.source).toBeDefined();

    if (result.scores && result.scores.length > 0) {
      for (const score of result.scores) {
        expect(score).toHaveProperty('g_name');
        expect(score).toHaveProperty('t_id');
        expect(score).toHaveProperty('DS_SG');
        expect(score).toHaveProperty('DS_SL');
      }
    }

    if (result.allNonZeroScores && result.allNonZeroScores.length > 0) {
      for (const nonZeroScore of result.allNonZeroScores) {
        expect(nonZeroScore).toHaveProperty('pos');
        expect(nonZeroScore).toHaveProperty('SL_REF');
        expect(nonZeroScore).toHaveProperty('SG_REF');
      }
    }
  }, 15000);

  describe('Error cases', () => {
    it('should return an error message for an invalid variant', async () => {
      const opts = {
        hg: 38,
        variant: 'invalid-variant'
      };

      const result = await callPangolin(opts);

      expect(result).toBeDefined();
      expect(result.error).toBeDefined();
      expect(result.error).toBe('Unable to parse variant: invalid-variant');
    }, 15000);

    it('should return an error message for a variant with no scores', async () => {
      const opts = {
        hg: 37,
        variant: 'chr8-140300616-T-G'
      };

      const result = await callPangolin(opts);
      expect(result).toBeDefined();
      expect(result.error).toBeDefined();
      expect(result.error).toBe('Pangolin was unable to compute scores for this variant');
    }, 15000);
  });
});