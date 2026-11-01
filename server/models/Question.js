import mongoose from 'mongoose';

const evaluationCriterionSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  weight: {
    type: Number,
    required: true,
    min: 0.01,
    max: 1
  }
}, { _id: false });

const questionSchema = new mongoose.Schema(
  {
    prompt: {
      type: String,
      required: [true, 'Question prompt is required'],
      trim: true
    },
    category: {
      type: String,
      required: [true, 'Question category is required'],
      trim: true
    },
    type: {
      type: String,
      enum: ['text', 'code', 'voice'],
      default: 'text'
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium'
    },
    language: {
      type: String,
      default: 'javascript'
    },
    placeholder: {
      type: String,
      default: ''
    },
    solutionTemplate: {
      type: String,
      default: ''
    },
    referenceAnswer: {
      type: String,
      default: ''
    },
    expectedConcepts: {
      type: [String],
      default: []
    },
    evaluationRubric: {
      type: [evaluationCriterionSchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

export const Question = mongoose.model('Question', questionSchema);
export default Question;
