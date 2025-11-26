
export const preset = 'ts-jest';
export const testEnvironment = 'node';
export const testMatch = ['**/tests/**/*.test.ts'];
export const maxWorkers = 1;
export const moduleNameMapper = {
  '^(\\.{1,2}/.*)\\.js$': '$1'
};