import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema({
  questionId: {
    type: String,
    required: true
  },
  prompt: {
    type: String,
    required: true
  },
  answer: {
    type: String,
    default: '',
    maxlength: [20000, 'Answer cannot exceed 20,000 characters']
  },
  type: {
    type: String,
    enum: ['text', 'code', 'voice'],
    default: 'text'
  }
});

const sectionScoreSchema = new mongoose.Schema({
  name: { type: String, required: true },
  score: { type: Number, required: true },
  feedback: { type: String, required: true }
});

const evaluationCriterionScoreSchema = new mongoose.Schema({
  name: { type: String, required: true },
  score: { type: Number, required: true, min: 0, max: 100 },
  weight: { type: Number, required: true, min: 0, max: 1 },
  feedback: { type: String, required: true }
}, { _id: false });

const questionEvaluationSchema = new mongoose.Schema({
  questionNumber: { type: Number },
  questionId: { type: String },
  question: { type: String },
  category: { type: String },
  questionType: { type: String },
  difficulty: { type: String },
  score: { type: Number, min: 0, max: 100 },
  maximumScore: { type: Number, min: 1, default: 100 },
  correctnessStatus: {
    type: String,
    enum: ['correct', 'partially_correct', 'incorrect']
  },
  technicalAccuracy: { type: Number, min: 0, max: 100 },
  criteria: [evaluationCriterionScoreSchema],
  correctConcepts: [{ type: String }],
  missingConcepts: [{ type: String }],
  technicalErrors: [{ type: String }],
  explanation: { type: String },
  suggestedReferenceAnswer: { type: String },
  improvementSuggestions: [{ type: String }],
  strengths: [{ type: String }],
  weaknesses: [{ type: String }],
  complexity: { type: String, default: 'N/A' },
  feedback: { type: String }
});

const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      default: 'Software Engineer'
    },
    status: {
      type: String,
      enum: ['in-progress', 'evaluating', 'completed'],
      default: 'in-progress'
    },
    questions: {
      type: Array,
      default: []
    },
    answers: [answerSchema],
    totalScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    totalMaximumScore: {
      type: Number,
      min: 1,
      default: 100
    },
    sections: [sectionScoreSchema],
    questionEvaluations: [questionEvaluationSchema],
    generalFeedback: {
      type: String,
      default: ''
    },
    isFallback: {
      type: Boolean,
      default: false
    },
    evaluationStartedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

export const Interview = mongoose.model('Interview', interviewSchema);
export default Interview;
