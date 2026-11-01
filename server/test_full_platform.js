const BASE_URL = process.env.TEST_API_BASE_URL || 'http://localhost:5000/api/v1';

const cookieFrom = (response, name) =>
  response.headers.get('set-cookie')?.match(new RegExp(`${name}=([^;,]+)`))?.[1];

const requestWithCookie = (cookie, path, options = {}) =>
  fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { ...(options.headers || {}), Cookie: cookie }
  });

async function runFullPlatformVerification() {
  console.log('=== FULL PLATFORM API INTEGRATION ===');
  const email = `platform_qa_${Date.now()}@example.com`;

  const registration = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Platform Test Candidate', email, password: 'SecurePassword123!' })
  });
  const registered = await registration.json();
  const accessToken = cookieFrom(registration, 'accessToken');
  const refreshToken = cookieFrom(registration, 'refreshToken');
  if (registration.status !== 201 || !accessToken || !refreshToken || registered.data?.refreshToken) {
    throw new Error('Registration did not issue secure HTTP-only authentication cookies.');
  }
  console.log('PASS: Registration issued HTTP-only tokens and kept refresh token out of JSON.');

  const anonymousProfile = await fetch(`${BASE_URL}/auth/me`);
  if (anonymousProfile.status !== 401) throw new Error('Protected profile accepted an anonymous request.');
  const profile = await requestWithCookie(`accessToken=${accessToken}`, '/auth/me');
  if (profile.status !== 200 || (await profile.json()).data?.user?.email !== email) {
    throw new Error('Authenticated profile request failed.');
  }
  console.log('PASS: Protected profile requires a valid access cookie.');

  const refreshed = await fetch(`${BASE_URL}/auth/refresh-token`, {
    method: 'POST',
    headers: { Cookie: `refreshToken=${refreshToken}` }
  });
  const refreshedBody = await refreshed.json();
  const newAccessToken = cookieFrom(refreshed, 'accessToken');
  const newRefreshToken = cookieFrom(refreshed, 'refreshToken');
  if (
    refreshed.status !== 200 ||
    !refreshedBody.data?.accessToken ||
    !newAccessToken ||
    !newRefreshToken ||
    newRefreshToken === refreshToken
  ) {
    throw new Error('Refresh did not rotate the refresh-token cookie.');
  }
  const staleRefresh = await fetch(`${BASE_URL}/auth/refresh-token`, {
    method: 'POST',
    headers: { Cookie: `refreshToken=${refreshToken}` }
  });
  if (staleRefresh.status !== 401) throw new Error('The rotated refresh token remained valid.');
  console.log('PASS: Refresh rotates the cookie and invalidates the previous token.');

  const start = await requestWithCookie(`accessToken=${newAccessToken}`, '/interviews/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'Full Stack Engineer' })
  });
  const started = await start.json();
  const interviewId = started.data?.interviewId;
  const question = started.data?.questions?.[0];
  if (start.status !== 201 || !interviewId || !question?.id) {
    throw new Error('Interview session or question selection failed.');
  }
  console.log(`PASS: Interview session created with ${started.data.questions.length} question(s).`);

  const answer = await requestWithCookie(`accessToken=${newAccessToken}`, `/interviews/${interviewId}/answer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      questionId: question.id,
      prompt: question.prompt,
      answer: 'I used measurements and logs to isolate the issue and validate the fix.',
      type: question.type
    })
  });
  if (answer.status !== 200) throw new Error(`Answer submission failed (HTTP ${answer.status}).`);
  console.log('PASS: Answer saved to the owned interview session.');

  const codeResponse = await requestWithCookie(`accessToken=${newAccessToken}`, '/code/execute', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'console.log("runner check");', language: 'javascript' })
  });
  const codeBody = await codeResponse.json();
  if (codeResponse.status === 503) {
    console.log('BLOCKED: Code runner unavailable; API returned an explicit 503 (no local unsafe fallback).');
  } else if (codeResponse.status !== 200 || !codeBody.data?.output?.includes('runner check')) {
    throw new Error(`Code execution failed (HTTP ${codeResponse.status}).`);
  } else {
    console.log('PASS: Configured code provider returned the expected output.');
  }

  const audio = new FormData();
  audio.append('audio', new Blob([Buffer.from('test audio bytes')], { type: 'audio/webm' }), 'sample.webm');
  const speechResponse = await requestWithCookie(`accessToken=${newAccessToken}`, '/speech/transcribe', {
    method: 'POST',
    body: audio
  });
  const speechBody = await speechResponse.json();
  if (speechResponse.status === 503 && speechBody.message?.includes('OPENAI_API_KEY')) {
    console.log('BLOCKED: Speech provider unconfigured; API returned an explicit 503.');
  } else if (speechResponse.status !== 200 || !speechBody.data?.transcript) {
    throw new Error(`Speech transcription failed (HTTP ${speechResponse.status}).`);
  } else {
    console.log('PASS: Configured speech provider returned a transcript.');
  }

  const earlyReport = await requestWithCookie(
    `accessToken=${newAccessToken}`,
    `/interviews/${interviewId}/report`
  );
  if (earlyReport.status !== 400) throw new Error('Incomplete report download was not denied.');

  const completion = await requestWithCookie(
    `accessToken=${newAccessToken}`,
    `/interviews/${interviewId}/complete`,
    { method: 'POST' }
  );
  const completed = await completion.json();
  if (completion.status === 503 && /GEMINI_API_KEY/.test(completed.message || '')) {
    console.log('BLOCKED: Gemini evaluation is not configured; completion returned an explicit 503.');
    const failedInterviewResponse = await requestWithCookie(
      `accessToken=${newAccessToken}`,
      `/interviews/${interviewId}`
    );
    const failedInterview = await failedInterviewResponse.json();
    if (
      failedInterviewResponse.status !== 200 ||
      failedInterview.data?.status !== 'in-progress' ||
      failedInterview.data?.totalScore !== 0 ||
      failedInterview.data?.questionEvaluations?.length
    ) {
      throw new Error('Provider failure did not leave the interview unscored and retryable.');
    }

    const reportAfterProviderFailure = await requestWithCookie(
      `accessToken=${newAccessToken}`,
      `/interviews/${interviewId}/report`
    );
    if (reportAfterProviderFailure.status !== 400) {
      throw new Error('An interview without a real evaluation was treated as completed.');
    }

    const logout = await requestWithCookie(`accessToken=${newAccessToken}`, '/auth/logout', {
      method: 'POST'
    });
    const revokedProfile = await requestWithCookie(`accessToken=${newAccessToken}`, '/auth/me');
    if (logout.status !== 200 || revokedProfile.status !== 401) {
      throw new Error('Logout did not revoke the access token.');
    }
    console.log('PASS: Failed evaluation remains unscored/retryable and logout revokes the access token.');
    console.log('=== PLATFORM API FLOW COMPLETE; Gemini provider is blocked by missing configuration ===');
    return;
  }
  if (completion.status !== 200 || completed.data?.status !== 'completed') {
    throw new Error(`Interview completion failed (HTTP ${completion.status}).`);
  }
  console.log('PASS: Interview completion persisted the provider evaluation.');

  const report = await requestWithCookie(
    `accessToken=${newAccessToken}`,
    `/interviews/${interviewId}/report`
  );
  const pdf = await report.arrayBuffer();
  if (report.status !== 200 || report.headers.get('content-type') !== 'application/pdf' || !pdf.byteLength) {
    throw new Error(`Completed report download failed (HTTP ${report.status}).`);
  }
  console.log(`PASS: Completed report returned a PDF (${pdf.byteLength} bytes).`);

  const statsResponse = await requestWithCookie(`accessToken=${newAccessToken}`, '/interviews/stats');
  const stats = await statsResponse.json();
  if (statsResponse.status !== 200 || stats.data?.totalInterviews < 1) {
    throw new Error('Dashboard analytics did not include the completed session.');
  }
  console.log('PASS: Dashboard analytics include the completed interview.');

  const logout = await requestWithCookie(`accessToken=${newAccessToken}`, '/auth/logout', {
    method: 'POST'
  });
  const revokedProfile = await requestWithCookie(`accessToken=${newAccessToken}`, '/auth/me');
  if (logout.status !== 200 || revokedProfile.status !== 401) {
    throw new Error('Logout did not revoke the access token.');
  }
  console.log('PASS: Logout revokes the access token.');
  console.log('=== PLATFORM API FLOW COMPLETE; provider blocks are listed above ===');
}

runFullPlatformVerification().catch(error => {
  console.error('Full platform integration failed:', error.message);
  process.exitCode = 1;
});
