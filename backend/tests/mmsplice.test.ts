import { callMMSplice } from '../apis/mmsplice';

describe('MMSplice Microservice Integration Tests', () => {
  it('should return valid data for a correct API call', async () => {
    const opts = {
      hg: 38,
      variant: 'chr8-140300616-T-G'
    };
    const result = await callMMSplice(opts);
    expect(result).toBeDefined();
    expect(result).toBeInstanceOf(Array);
  }, 15000);

  describe('Error cases', () => {
    it('should return an error message for an invalid variant', async () => {
      // to implement in sprint 3.

      // const opts = {
      //   hg: 38,
      //   variant: 'invalid-variant'
      // };

      // const result = await callMMSplice(opts);

      // expect(result).toBeDefined();
      // expect(result.error).toBeDefined();
      // expect(result.error).toBe('Error Calling MMSplice Microservice: An invalid variant or variant MMSplice cannot handle was supplied.');
    });
  });
});
