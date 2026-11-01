import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { z } from 'zod';
import dotenv from 'dotenv';
import { evaluateInterviewSession } from './services/aiEvaluationService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '.env') });

const scoreSchema = z.number().min(0).max(100);
const evaluationResultSchema = z.object({
  totalScore: scoreSchema,
  totalMaximumScore: z.literal(100),
  generalFeedback: z.string().min(1),
  sections: z.array(z.object({
    name: z.string().min(1),
    score: scoreSchema,
    feedback: z.string().min(1)
  })),
  questionEvaluations: z.array(z.object({
    questionNumber: z.number().int().positive(),
    questionId: z.string().min(1),
    question: z.string(),
    category: z.string(),
    questionType: z.string(),
    difficulty: z.string(),
    score: scoreSchema,
    maximumScore: z.literal(100),
    correctnessStatus: z.enum(['correct', 'partially_correct', 'incorrect']),
    technicalAccuracy: scoreSchema,
    criteria: z.array(z.object({
      name: z.string().min(1),
      score: scoreSchema,
      weight: z.number().min(0).max(1),
      feedback: z.string().min(1)
    })).min(1),
    correctConcepts: z.array(z.string()),
    missingConcepts: z.array(z.string()),
    technicalErrors: z.array(z.string()),
    explanation: z.string().min(1),
    suggestedReferenceAnswer: z.string().min(1),
    improvementSuggestions: z.array(z.string()),
    strengths: z.array(z.string()),
    weaknesses: z.array(z.string()),
    complexity: z.string(),
    feedback: z.string().min(1)
  })).length(1),
  isFallback: z.literal(false)
});

test('live Gemini evaluation matches the evaluation result schema', {
  skip: process.env.RUN_LIVE_GEMINI !== '1'
}, async () => {
  assert.ok(process.env.GEMINI_API_KEY, 'Set GEMINI_API_KEY in server/.env or the environment.');

  const question = {
    id: 'live-gemini-sample',
    prompt: 'Explain how a hash map can find two distinct indices whose values sum to a target.',
    type: 'text',
    category: 'Algorithms',
    difficulty: 'Easy',
    expectedConcepts: ['hash map', 'complement', 'distinct indices']
  };
  const answer = 'Scan the values once, storing each value and index in a hash map. For each value, look up the target minus that value before storing the current value, so the two indices are distinct.';

  const result = await evaluateInterviewSession(
    [question],
    [{ questionId: question.id, answer }]
  );

  const parsed = evaluationResultSchema.safeParse(result);
  assert.equal(parsed.success, true, parsed.success ? undefined : parsed.error.message);
  assert.equal(result.questionEvaluations[0].questionId, question.id);
});