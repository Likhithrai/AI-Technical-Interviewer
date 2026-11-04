import { expect, test } from '@playwright/test';

test('registers, starts an interview, submits an answer, and views its result', async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`;
  await page.goto('/signup');
  await page.getByPlaceholder('John Doe').fill('E2E Candidate');
  await page.getByPlaceholder('you@example.com').fill(email);
  await page.getByPlaceholder('At least 6 characters').fill('local-test-password');
  const registrationResponse = page.waitForResponse(response =>
    new URL(response.url()).pathname.endsWith('/auth/register')
  );
  await page.getByRole('button', { name: 'Create Account' }).click();
  const response = await registrationResponse;
  expect(response.status()).toBe(201);

  await page.getByRole('button', { name: 'Start New Interview' }).waitFor();
  await page.getByRole('button', { name: 'Start New Interview' }).click();

  const answer = page.getByPlaceholder(/Type your answer here/);
  await answer.fill('I would clarify requirements, explain trade-offs, and verify edge cases.');
  await page.getByRole('button', { name: 'Next Question' }).click();
  await page.getByRole('button', { name: 'Skip Question' }).click();
  await page.getByRole('button', { name: 'Skip Question' }).click();

  await expect(page.getByText('E2E test evaluation completed.')).toBeVisible();
  await expect(page.getByText('Candidate: E2E Candidate')).toBeVisible();
});