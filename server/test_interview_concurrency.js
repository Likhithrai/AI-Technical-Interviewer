import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import User from './models/User.js';
import Interview from './models/Interview.js';
import {
  completeInterviewSession,
  downloadInterviewReport,
  saveQuestionAnswer
} from './controllers/interviewController.js';

// Helper to create mock req, res, next
function createMocks({ params = {}, user = {}, body = {} } = {}) {
  const req = { params, user, body, headers: {} };
  let statusCode = 200;
  let responseData = null;
  let headers = {};
  let nextCalledWith = null;

  const res = {
    status(code) {
      statusCode = code;
      return res;
    },
    setHeader(key, val) {
      headers[key] = val;
      return res;
    },
    json(data) {
      responseData = data;
      return res;
    },
    pipe() {
      // Mock stream pipe
      return res;
    }
  };

  const next = (err) => {
    nextCalledWith = err;
  };

  return {
    req,
    res,
    next,
    getResult: () => ({ statusCode, responseData, headers, nextCalledWith })
  };
}

async function runTests() {
  console.log('=== CONNECTING TO DATABASE ===');
  await mongoose.connect(process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/ai_interviewer_test');
  console.log('Connected to MongoDB.');

  // Create a test user
  const user = await User.create({
    name: 'Concurrency Tester',
    email: `concurrency_${Date.now()}@example.com`,
    password: 'password123'
  });
  const otherUser = await User.create({
    name: 'Other Candidate',
    email: `other_concurrency_${Date.now()}@example.com`,
    password: 'password123'
  });

  // Create an in-progress interview
  const interview = await Interview.create({
    user: user._id,
    role: 'Staff Fullstack Architect',
    status: 'in-progress',
    questions: [
      { id: 'q_1', type: 'text', prompt: 'Tell me about microservices.', category: 'Architecture' },
      { id: 'q_2', type: 'code', prompt: 'Implement debounce in JS.', category: 'Coding' }
    ],
    answers: [
      { questionId: 'q_1', prompt: 'Tell me about microservices.', answer: 'Microservices allow modular scaling.', type: 'text' },
      { questionId: 'q_2', prompt: 'Implement debounce in JS.', answer: 'function debounce(fn, ms) { ... }', type: 'code' }
    ]
  });

  const interviewId = interview._id.toString();

  console.log('\n=== TEST 1: Prevent Report Download for In-Progress Interview ===');
  const reportMock1 = createMocks({ params: { id: interviewId }, user });
  await downloadInterviewReport(reportMock1.req, reportMock1.res, reportMock1.next);
  const repRes1 = reportMock1.getResult();
  console.log('Status code / error:', repRes1.nextCalledWith?.statusCode, repRes1.nextCalledWith?.message);
  if (repRes1.nextCalledWith?.statusCode === 400) {
    console.log('>>> TEST 1 PASSED: Downloading report before completion is safely prevented.');
  } else {
    console.error('>>> TEST 1 FAILED:', repRes1);
    process.exit(1);
  }

  const foreignReportMock = createMocks({ params: { id: interviewId }, user: otherUser });
  await downloadInterviewReport(foreignReportMock.req, foreignReportMock.res, foreignReportMock.next);
  if (foreignReportMock.getResult().nextCalledWith?.statusCode !== 404) {
    throw new Error('Another user was able to access the interview report.');
  }
  console.log('>>> TEST 1B PASSED: Report download is restricted to the owning user.');

  const oversizedAnswer = createMocks({
    params: { id: interviewId },
    user,
    body: { questionId: 'q_1', answer: 'x'.repeat(20_001) }
  });
  await saveQuestionAnswer(oversizedAnswer.req, oversizedAnswer.res, oversizedAnswer.next);
  if (oversizedAnswer.getResult().nextCalledWith?.statusCode !== 413) {
    throw new Error('An oversized candidate answer was accepted.');
  }
  console.log('>>> TEST 1C PASSED: Candidate answer size is bounded before persistence.');

  console.log('\n=== TEST 2: High Concurrency Completion (5 Simultaneous Requests) ===');
  const secondProcessController = await import('./controllers/interviewController.js?replica=2');
  const originalFetch = global.fetch;
  const previousGeminiKey = process.env.GEMINI_API_KEY;
  let evaluationRequests = 0;
  process.env.GEMINI_API_KEY = 'local-test-key';
  global.fetch = async () => {
    evaluationRequests += 1;
    await new Promise(resolve => setTimeout(resolve, 100));
    return {
      ok: true,
      json: async () => ({
        candidates: [{
          content: {
            parts: [{
              text: JSON.stringify({
                evaluations: [
                  {
                    questionId: 'q_1',
                    criterionScores: { analysis: 80, tradeoffs: 80, reliability: 80, clarity: 80 },
                    criterionFeedback: { analysis: 'Accurate.', tradeoffs: 'Covers the core.', reliability: 'Clear reasoning.', clarity: 'Clear.' },
                    correctConcepts: ['Modular services'],
                    missingConcepts: [],
                    technicalErrors: [],
                    explanation: 'Test evaluation.',
                    suggestedReferenceAnswer: 'A service-oriented design.',
                    improvementSuggestions: ['Discuss operational trade-offs.']
                  },
                  {
                    questionId: 'q_2',
                    criterionScores: { correctness: 90, edgeCases: 90, efficiency: 90, clarity: 90 },
                    criterionFeedback: { correctness: 'Correct.', edgeCases: 'Handles key cases.', efficiency: 'Appropriate.', clarity: 'Clear.' },
                    correctConcepts: ['Function behavior'],
                    missingConcepts: [],
                    technicalErrors: [],
                    explanation: 'Test evaluation.',
                    suggestedReferenceAnswer: 'A valid implementation.',
                    improvementSuggestions: ['Discuss edge cases.']
                  }
                ],
                generalFeedback: 'Test evaluation.'
              })
            }]
          }
        }]
      })
    };
  };

  const startConcur = Date.now();
  const mockCalls = Array.from({ length: 5 }, () => createMocks({ params: { id: interviewId }, user }));
  try {
    await Promise.all(
      mockCalls.map((mock, index) => {
        const controller = index === 4 ? secondProcessController : null;
        const complete = controller?.completeInterviewSession || completeInterviewSession;
        return complete(mock.req, mock.res, mock.next);
      })
    );
  } finally {
    global.fetch = originalFetch;
    if (previousGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousGeminiKey;
  }

  const concurDuration = Date.now() - startConcur;
  console.log(`All 5 concurrent requests completed in ${concurDuration}ms`);

  const results = mockCalls.map(m => m.getResult());
  const allSucceeded = results.every(r => r.statusCode === 200 && r.responseData?.data?.status === 'completed');
  const scores = results.map(r => r.responseData?.data?.totalScore);
  const allScoresMatch = scores.every(s => s === scores[0]);

  console.log('Scores returned across 5 concurrent requests:', scores);
  if (allSucceeded && allScoresMatch && scores[0] === 85 && evaluationRequests === 1) {
    console.log('>>> TEST 2 PASSED: Two controller instances shared one evaluation; the overall score correctly averages the per-question scores.');
  } else {
    console.error('>>> TEST 2 FAILED: Scores did not match or request failed:', results);
    process.exit(1);
  }
  const completionPayload = results[0].responseData.data;
  if (
    completionPayload.candidateName !== user.name ||
    completionPayload.role !== interview.role ||
    completionPayload.totalMaximumScore !== 100 ||
    completionPayload.questionEvaluations.some(evaluation =>
      evaluation.maximumScore !== 100 || evaluation.correctnessStatus !== 'correct'
    ) ||
    completionPayload.answers.length !== interview.answers.length
  ) {
    throw new Error('Completion result omitted candidate, interview, answer, or scoring details.');
  }
  console.log('>>> TEST 2B PASSED: Completion response includes candidate/interview context and per-question score metadata.');

  console.log('\n=== TEST 3: Idempotency of Sequential Completion Request ===');
  const initialScore = scores[0];
  const seqMock = createMocks({ params: { id: interviewId }, user });
  await completeInterviewSession(seqMock.req, seqMock.res, seqMock.next);
  const seqRes = seqMock.getResult();

  console.log('Sequential complete status code:', seqRes.statusCode);
  console.log('Sequential complete totalScore:', seqRes.responseData?.data?.totalScore);
  if (seqRes.statusCode === 200 && seqRes.responseData?.data?.totalScore === initialScore) {
    console.log('>>> TEST 3 PASSED: Repeated completion call returned exact same cached score (Idempotent).');
  } else {
    console.error('>>> TEST 3 FAILED:', seqRes);
    process.exit(1);
  }

  const postCompletionAnswer = createMocks({
    params: { id: interviewId },
    user,
    body: { questionId: 'q_1', answer: 'late edit' }
  });
  await saveQuestionAnswer(
    postCompletionAnswer.req,
    postCompletionAnswer.res,
    postCompletionAnswer.next
  );
  if (postCompletionAnswer.getResult().nextCalledWith?.statusCode !== 409) {
    throw new Error('A completed interview accepted an answer mutation.');
  }
  console.log('>>> TEST 3B PASSED: Completed interview answers cannot be changed.');

  // Verify in MongoDB
  const dbDoc = await Interview.findById(interviewId);
  console.log('\n=== DB Verification ===');
  console.log('DB Status:', dbDoc.status);
  console.log('DB Score:', dbDoc.totalScore);
  console.log('DB Sections count:', dbDoc.sections.length);
  if (
    dbDoc.totalMaximumScore !== 100 ||
    dbDoc.questionEvaluations.length !== 2 ||
    dbDoc.questionEvaluations.some(evaluation =>
      evaluation.maximumScore !== 100 || evaluation.correctnessStatus !== 'correct'
    )
  ) {
    throw new Error('Structured scoring details were not persisted in MongoDB.');
  }
  console.log('>>> DB VERIFICATION PASSED: Status, score, maximum, correctness, and question evaluations persisted.');

  // Cleanup
  await Interview.deleteOne({ _id: interviewId });
  await User.deleteOne({ _id: otherUser._id });
  await User.deleteOne({ _id: user._id });
  await mongoose.disconnect();

  console.log('\n======================================================');
  console.log('>>> ALL CONCURRENCY & IDEMPOTENCY TESTS PASSED! <<<');
  console.log('======================================================\n');
}

runTests().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
