describe('MMSplice Microservice Integration Tests', () => {
  it('should return valid data for a correct API call', async () => {
    // const opts = {
    //   hg: 38,
    //   variant: 'chr8-140300616-T-G'
    // };

    // const result = await call_mmsplice(opts);

    // expect(result).toBeDefined();
  });

  describe('Error cases', () => {
    it('should return an error message for an invalid variant', async () => {
      // const opts = {
      //   hg: 38,
      //   variant: 'invalid-variant'
      // };

      // const result = await call_mmsplice(opts);

      // expect(result).toBeDefined();
      // expect(result.error).toBeDefined();
      // expect(result.error).toBe('Unable to parse variant: invalid-variant');
    });

    it('should return an error message for a variant with no scores', async () => {
      // const opts = {
      //   hg: 37,
      //   variant: 'chr8-140300616-T-G'
      // };

      // const result = await call_mmsplice(opts);
      // expect(result).toBeDefined();
      // expect(result.error).toBeDefined();
      // expect(result.error).toBe(
      //   'Pangolin was unable to compute scores for this variant'
      // );
    });
  });
});
