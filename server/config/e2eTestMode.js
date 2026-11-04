export const isE2eTestMode = () => {
  if (process.env.E2E_TEST_MODE !== '1') return false;
  if (process.env.NODE_ENV !== 'test') {
    throw new Error('E2E_TEST_MODE is permitted only when NODE_ENV=test.');
  }
  return true;
};