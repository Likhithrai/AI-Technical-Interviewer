import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Interview from './models/Interview.js';

const BASE_URL = process.env.TEST_API_BASE_URL || 'http://localhost:5000/api/v1';

const register = async name => {
  const email = `${name.toLowerCase().replaceAll(' ', '_')}_${Date.now()}@example.com`;
  const response = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password: 'password123' })
  });
  const accessToken = response.headers.get('set-cookie')?.match(/accessToken=([^;,]+)/)?.[1];
  if (response.status !== 201 || !accessToken) {
    throw new Error(`Could not register ${name} (${response.status}).`);
  }
  return { cookie: `accessToken=${accessToken}`, email };
};

async function testModule6() {
  await mongoose.connect(
    process.env.TEST_MONGO_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai_interviewer_test'
  );
  const createdUsers = [];
  const createdInterviews = [];

  try {
    const emptyCandidate = await register('New Candidate');
    const emptyUser = await User.findOne({ email: emptyCandidate.email });
    if (!emptyUser) throw new Error('Registered empty-state test user was not persisted.');
    createdUsers.push(emptyUser._id);
    const emptyStatsResponse = await fetch(`${BASE_URL}/interviews/stats`, {
      headers: { Cookie: emptyCandidate.cookie }
    });
    const emptyStats = await emptyStatsResponse.json();
    if (emptyStatsResponse.status !== 200 || emptyStats.data?.totalInterviews !== 0) {
      throw new Error('Empty dashboard statistics were incorrect.');
    }
    console.log('PASS: Empty dashboard state returns zero completed interviews.');

    const candidate = await register('Veteran Candidate');
    const user = await User.findOne({ email: candidate.email });
    if (!user) throw new Error('Registered report test user was not persisted.');
    createdUsers.push(user._id);

    const fixtures = await Interview.create(
      ['Frontend Engineer', 'Backend Developer', 'Full Stack Architect'].map((role, index) => ({
        user: user._id,
        role,
        status: 'completed',
        totalScore: [74, 88, 81][index],
        sections: [{ name: 'Technical accuracy', score: [74, 88, 81][index], feedback: 'Test fixture.' }],
        generalFeedback: 'Deterministic test fixture; no AI provider was called.',
        questions: [{
          id: `fixture-q-${index}`,
          type: 'text',
          prompt: 'Explain a test scenario.',
          category: 'Technical',
          difficulty: 'Easy'
        }],
        answers: [{
          questionId: `fixture-q-${index}`,
          prompt: 'Explain a test scenario.',
          answer: 'A deterministic test answer.',
          type: 'text'
        }],
        questionEvaluations: []
      }))
    );
    createdInterviews.push(...fixtures.map(interview => interview._id));
    const finalInterviewId = fixtures[fixtures.length - 1]._id.toString();
    const headers = { Cookie: candidate.cookie };

    const statsResponse = await fetch(`${BASE_URL}/interviews/stats`, { headers });
    const stats = await statsResponse.json();
    if (statsResponse.status !== 200 || stats.data?.totalInterviews !== 3) {
      throw new Error('Dashboard did not aggregate the three completed test fixtures.');
    }
    if (
      !Array.isArray(stats.data.recentInterviews) ||
      stats.data.recentInterviews.some(interview => interview.status !== 'completed')
    ) {
      throw new Error('Dashboard recent interviews did not include their completed status.');
    }
    console.log(`PASS: Dashboard aggregated ${stats.data.totalInterviews} seeded test fixtures.`);

    const historyResponse = await fetch(`${BASE_URL}/interviews/${finalInterviewId}`, { headers });
    const history = await historyResponse.json();
    if (
      historyResponse.status !== 200 ||
      history.data?.status !== 'completed' ||
      !Array.isArray(history.data?.questionEvaluations)
    ) {
      throw new Error('Completed interview detail could not be retrieved for history.');
    }
    const unauthorizedHistoryResponse = await fetch(`${BASE_URL}/interviews/${finalInterviewId}`, {
      headers: { Cookie: emptyCandidate.cookie }
    });
    if (unauthorizedHistoryResponse.status !== 404) {
      throw new Error('Interview history details were accessible to a non-owner.');
    }
    console.log('PASS: Completed result details are retrievable only by the owning user.');

    const reportResponse = await fetch(`${BASE_URL}/interviews/${finalInterviewId}/report`, { headers });
    const pdf = await reportResponse.arrayBuffer();
    if (
      reportResponse.status !== 200 ||
      reportResponse.headers.get('content-type') !== 'application/pdf' ||
      pdf.byteLength === 0
    ) {
      throw new Error(`PDF report generation failed (HTTP ${reportResponse.status}).`);
    }
    console.log(`PASS: Completed interview generated a PDF (${pdf.byteLength} bytes).`);
  } finally {
    if (createdInterviews.length) await Interview.deleteMany({ _id: { $in: createdInterviews } });
    if (createdUsers.length) await User.deleteMany({ _id: { $in: createdUsers } });
    await mongoose.disconnect();
  }
}

testModule6().catch(error => {
  console.error('Module 6 test failed:', error.message);
  process.exitCode = 1;
});
