import Interview from '../models/Interview.js';
import Question from '../models/Question.js';
import ApiResponse from '../utils/ApiResponse.js';
import ApiError from '../utils/ApiError.js';
import { evaluateInterviewSession } from '../services/aiEvaluationService.js';
import { generateInterviewPDFReport } from '../services/reportService.js';

// Helper to get questions from DB or seed list
const fetchSelectedQuestions = async () => {
  let dbQuestions = await Question.find();
  
  if (!dbQuestions || dbQuestions.length === 0) {
    return [
      {
        id: 'q_1',
        type: 'text',
        prompt: '[Easy Behavioral]\n\nTell me about a challenging technical problem you solved recently and your step-by-step approach.',
        difficulty: 'Easy',
        category: 'Behavioral & Experience',
        expectedConcepts: ['Situation or problem context', 'Candidate actions and reasoning', 'Outcome or learning']
      },
      {
        id: 'q_2',
        type: 'code',
        prompt: '[Easy Logical Coding]\n\nWrite a function `twoSum(nums, target)` that returns indices of the two numbers such that they add up to target.',
        language: 'javascript',
        placeholder: '// Write your solution here\nfunction twoSum(nums, target) {\n  \n}',
        difficulty: 'Easy',
        category: 'Logical Coding Questions',
        expectedConcepts: ['Returns indices of two distinct values', 'Handles valid pair search', 'Uses an appropriate time and space complexity']
      },
      {
        id: 'q_3',
        type: 'voice',
        prompt: '[Hard Scenario]\n\nHow would you design a rate-limiting algorithm for a high-traffic microservices architecture?',
        difficulty: 'Hard',
        category: 'Scenario-Based Technical Reasoning',
        expectedConcepts: ['Rate-limiting algorithm and limit policy', 'Distributed state or coordination', 'Scalability and failure trade-offs']
      }
    ];
  }

  return dbQuestions.map(q => ({
    id: q._id.toString(),
    type: q.type,
    prompt: `[${q.difficulty} ${q.category}]\n\n${q.prompt}`,
    language: q.language,
    placeholder: q.placeholder,
    difficulty: q.difficulty,
    category: q.category,
    expectedConcepts: q.expectedConcepts || [],
    referenceAnswer: q.referenceAnswer || '',
    evaluationRubric: q.evaluationRubric || []
  }));
};

const serializeCompletion = (interview, candidateName) => ({
  interviewId: interview._id.toString(),
  candidateName: candidateName || 'Candidate',
  role: interview.role || 'Technical Interview',
  createdAt: interview.createdAt,
  questions: interview.questions.map(question => ({
    id: question.id || question._id?.toString(),
    prompt: question.prompt,
    category: question.category || '',
    type: question.type || 'text',
    difficulty: question.difficulty || 'Unspecified'
  })),
  answers: interview.answers.map(answer => ({
    questionId: answer.questionId,
    prompt: answer.prompt,
    answer: answer.answer,
    type: answer.type
  })),
  totalScore: interview.totalScore,
  totalMaximumScore: interview.totalMaximumScore || 100,
  sections: interview.sections,
  questionEvaluations: interview.questionEvaluations,
  generalFeedback: interview.generalFeedback,
  isFallback: interview.isFallback,
  status: interview.status
});

/**
 * @desc    Start a new interview session for logged-in user
 * @route   POST /api/v1/interviews/start
 * @access  Private
 */
export const startInterviewSession = async (req, res, next) => {
  try {
    const { role = 'Software Engineer' } = req.body;
    const questions = await fetchSelectedQuestions();

    const interview = await Interview.create({
      user: req.user._id,
      role,
      status: 'in-progress',
      questions,
      answers: []
    });

    res.status(201).json(
      new ApiResponse(
        201,
        {
          interviewId: interview._id,
          questions: interview.questions,
          role: interview.role,
          status: interview.status
        },
        'Interview session started successfully'
      )
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Save candidate's answer to a question
 * @route   POST /api/v1/interviews/:id/answer
 * @access  Private
 */
export const saveQuestionAnswer = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { questionId, answer } = req.body;

    const interview = await Interview.findOne({ _id: id, user: req.user._id });
    if (!interview) {
      return next(new ApiError(404, 'Interview session not found or unauthorized'));
    }
    if (interview.status !== 'in-progress') {
      return next(new ApiError(409, 'Answers cannot be changed after an interview is completed.'));
    }
    if (typeof questionId !== 'string' || typeof answer !== 'string') {
      return next(new ApiError(400, 'Question ID and answer must be strings.'));
    }
    if (answer.length > 20_000) {
      return next(new ApiError(413, 'Answer cannot exceed 20,000 characters.'));
    }

    const interviewQuestion = interview.questions.find(question =>
      question.id === questionId || question._id?.toString() === questionId
    );
    if (!interviewQuestion) {
      return next(new ApiError(400, 'Question does not belong to this interview.'));
    }

    const baseFilter = {
      _id: id,
      user: req.user._id,
      status: 'in-progress',
      'questions.id': questionId
    };
    const answerValue = {
      questionId,
      prompt: interviewQuestion.prompt,
      answer,
      type: interviewQuestion.type
    };

    let updatedInterview = await Interview.findOneAndUpdate(
      { ...baseFilter, 'answers.questionId': questionId },
      { $set: { 'answers.$.answer': answer } },
      { new: true }
    );

    if (!updatedInterview) {
      updatedInterview = await Interview.findOneAndUpdate(
        { ...baseFilter, 'answers.questionId': { $ne: questionId } },
        { $push: { answers: answerValue } },
        { new: true }
      );
    }

    if (!updatedInterview) {
      const currentInterview = await Interview.findOne({ _id: id, user: req.user._id })
        .select('status');
      if (!currentInterview) {
        return next(new ApiError(404, 'Interview session not found or unauthorized'));
      }
      if (currentInterview.status !== 'in-progress') {
        return next(new ApiError(409, 'Answers cannot be changed while an interview is being evaluated or after completion.'));
      }

      updatedInterview = await Interview.findOneAndUpdate(
        { ...baseFilter, 'answers.questionId': questionId },
        { $set: { 'answers.$.answer': answer } },
        { new: true }
      );
      if (!updatedInterview) {
        return next(new ApiError(409, 'Answer could not be saved. Please retry.'));
      }
    }

    res.status(200).json(
      new ApiResponse(200, { answersCount: updatedInterview.answers.length }, 'Answer saved successfully')
    );
  } catch (error) {
    next(error);
  }
};

// Avoid duplicate work within this process; MongoDB status claim covers multiple processes.
const inFlightCompletions = new Map();

/**
 * @desc    Complete interview session & calculate real AI LLM evaluation scores
 *          Concurrency-safe and idempotent: prevents duplicate completion and repeated evaluations.
 * @route   POST /api/v1/interviews/:id/complete
 * @access  Private
 */
export const completeInterviewSession = async (req, res, next) => {
  const { id } = req.params;
  const lockKey = `${req.user._id.toString()}_${id}`;

  try {
    // If an evaluation for this interview is already in flight, reuse the running promise
    if (inFlightCompletions.has(lockKey)) {
      const existingResult = await inFlightCompletions.get(lockKey);
      return res.status(200).json(new ApiResponse(200, existingResult, 'Interview evaluation completed.'));
    }

    const completionPromise = (async () => {
      // 1. Fetch interview and verify ownership
      const interview = await Interview.findOne({ _id: id, user: req.user._id });
      if (!interview) {
        throw new ApiError(404, 'Interview session not found or unauthorized');
      }

      // 2. Idempotency check: If already completed, return existing evaluation immediately
      if (interview.status === 'completed') {
        return serializeCompletion(interview, req.user.name);
      }

      const claimTime = new Date();
      const expiredLease = new Date(claimTime.getTime() - 60_000);
      const claimedInterview = await Interview.findOneAndUpdate(
        {
          _id: id,
          user: req.user._id,
          $or: [
            { status: 'in-progress' },
            {
              status: 'evaluating',
              $or: [
                { evaluationStartedAt: { $lt: expiredLease } },
                { evaluationStartedAt: null }
              ]
            }
          ]
        },
        { $set: { status: 'evaluating', evaluationStartedAt: claimTime } },
        { new: true }
      );

      if (!claimedInterview) {
        const deadline = Date.now() + 70_000;
        while (Date.now() < deadline) {
          await new Promise(resolve => setTimeout(resolve, 200));
          const current = await Interview.findOne({ _id: id, user: req.user._id });
          if (!current) throw new ApiError(404, 'Interview session not found or unauthorized');
          if (current.status === 'completed') {
            return serializeCompletion(current, req.user.name);
          }
        }
        throw new ApiError(409, 'Interview evaluation is still in progress. Please retry shortly.');
      }

      try {
        const aiEvaluation = await evaluateInterviewSession(
          claimedInterview.questions,
          claimedInterview.answers
        );
        const updatedInterview = await Interview.findOneAndUpdate(
          {
            _id: id,
            user: req.user._id,
            status: 'evaluating',
            evaluationStartedAt: claimTime
          },
          {
            $set: {
              status: 'completed',
              totalScore: aiEvaluation.totalScore,
              totalMaximumScore: aiEvaluation.totalMaximumScore,
              sections: aiEvaluation.sections,
              questionEvaluations: aiEvaluation.questionEvaluations,
              generalFeedback: aiEvaluation.generalFeedback,
              isFallback: false
            },
            $unset: { evaluationStartedAt: 1 }
          },
          { new: true }
        );
        if (!updatedInterview) {
          const existingCompleted = await Interview.findOne({
            _id: id,
            user: req.user._id,
            status: 'completed'
          });
          if (!existingCompleted) {
            throw new ApiError(409, 'Interview evaluation could not be saved. Please retry.');
          }
          return serializeCompletion(existingCompleted, req.user.name);
        }

        return serializeCompletion(updatedInterview, req.user.name);
      } catch (error) {
        await Interview.updateOne(
          { _id: id, user: req.user._id, status: 'evaluating', evaluationStartedAt: claimTime },
          { $set: { status: 'in-progress' }, $unset: { evaluationStartedAt: 1 } }
        );
        throw error;
      }
    })();

    inFlightCompletions.set(lockKey, completionPromise);

    try {
      const evaluationResult = await completionPromise;
      return res.status(200).json(
        new ApiResponse(200, evaluationResult, 'Interview evaluation completed.')
      );
    } finally {
      inFlightCompletions.delete(lockKey);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Fetch aggregated candidate analytics & dashboard metrics
 * @route   GET /api/v1/interviews/stats
 * @access  Private
 */
export const getInterviewStats = async (req, res, next) => {
  try {
    const interviews = await Interview.find({ user: req.user._id })
      .sort({ createdAt: 1 })
      .select('role status totalScore sections createdAt answers questions isFallback');

    if (!interviews || interviews.length === 0) {
      return res.status(200).json(
        new ApiResponse(
          200,
          {
            totalInterviews: 0,
            aiEvaluatedInterviews: 0,
            fallbackInterviews: 0,
            averageScore: 0,
            bestScore: 0,
            scoreTrend: [],
            sectionAverages: {},
            recentInterviews: []
          },
          'Candidate stats retrieved (empty state)'
        )
      );
    }

    const completedList = interviews.filter(i => i.status === 'completed');
    const scoredList = completedList.filter(i =>
      !i.isFallback && Array.isArray(i.questionEvaluations) && i.questionEvaluations.length > 0
    );
    const scores = scoredList.map(i => i.totalScore);
    const averageScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const bestScore = scores.length > 0 ? Math.max(...scores) : 0;

    const scoreTrend = scoredList.map(item => ({
      date: new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      score: item.totalScore
    }));

    // Calculate average scores per competency section
    const sectionTotals = {};
    const sectionCounts = {};
    scoredList.forEach(item => {
      item.sections?.forEach(sec => {
        sectionTotals[sec.name] = (sectionTotals[sec.name] || 0) + sec.score;
        sectionCounts[sec.name] = (sectionCounts[sec.name] || 0) + 1;
      });
    });

    const sectionAverages = {};
    Object.keys(sectionTotals).forEach(name => {
      sectionAverages[name] = Math.round(sectionTotals[name] / sectionCounts[name]);
    });

    // Recent 5 interviews formatted
    const recentInterviews = [...interviews].reverse().slice(0, 5).map(item => ({
      id: item._id,
      date: new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      status: item.status,
      score: item.status === 'completed' && !item.isFallback ? item.totalScore : null,
      isFallback: item.isFallback,
      duration: `${Math.max(15, item.answers?.length * 3 || 30)}m`,
      role: item.role || 'Software Engineer'
    }));

    res.status(200).json(
      new ApiResponse(
        200,
        {
          totalInterviews: completedList.length,
          aiEvaluatedInterviews: scoredList.length,
          fallbackInterviews: completedList.filter(i => i.isFallback).length,
          averageScore,
          bestScore,
          scoreTrend,
          sectionAverages,
          recentInterviews
        },
        'Candidate analytics retrieved successfully'
      )
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate & Download PDF summary report for a single interview session
 * @route   GET /api/v1/interviews/:id/report
 * @access  Private
 */
export const downloadInterviewReport = async (req, res, next) => {
  try {
    const { id } = req.params;

    const interview = await Interview.findOne({ _id: id, user: req.user._id });
    if (!interview) {
      return next(new ApiError(404, 'Interview session not found or unauthorized'));
    }

    if (interview.status !== 'completed') {
      return next(new ApiError(400, 'Interview session must be completed before downloading report.'));
    }

    generateInterviewPDFReport(interview, req.user, res);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Fetch a single interview session by ID
 * @route   GET /api/v1/interviews/:id
 * @access  Private
 */
export const getInterviewById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const interview = await Interview.findOne({ _id: id, user: req.user._id });
    if (!interview) {
      return next(new ApiError(404, 'Interview session not found'));
    }

    res.status(200).json(new ApiResponse(200, interview, 'Interview session retrieved'));
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Fetch all past interviews for logged-in user
 * @route   GET /api/v1/interviews
 * @access  Private
 */
export const getUserInterviews = async (req, res, next) => {
  try {
    const interviews = await Interview.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select('role status totalScore createdAt updatedAt answers questions isFallback');

    const formatted = interviews.map(item => ({
      id: item._id,
      date: new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      score: item.status === 'completed' && !item.isFallback ? item.totalScore : null,
      isFallback: item.isFallback,
      status: item.status,
      duration: `${Math.max(15, item.answers?.length * 3 || 30)}m`,
      role: item.role || 'Software Engineer'
    }));

    res.status(200).json(new ApiResponse(200, formatted, 'User interviews fetched successfully'));
  } catch (error) {
    next(error);
  }
};

export default {
  startInterviewSession,
  saveQuestionAnswer,
  completeInterviewSession,
  getInterviewStats,
  downloadInterviewReport,
  getInterviewById,
  getUserInterviews
};
