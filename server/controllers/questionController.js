import Question from '../models/Question.js';
import ApiResponse from '../utils/ApiResponse.js';
import ApiError from '../utils/ApiError.js';

// Sample seed question bank
const SEED_QUESTIONS = [
  {
    prompt: "Tell me about a challenging technical problem you solved recently and your step-by-step approach.",
    category: "Behavioral & Experience",
    type: "text",
    difficulty: "Easy",
    expectedConcepts: ["Situation or problem context", "Candidate actions and reasoning", "Outcome or learning"]
  },
  {
    prompt: "Describe a situation where you had a architectural conflict with a teammate. How did you resolve it?",
    category: "Behavioral & Experience",
    type: "text",
    difficulty: "Medium",
    expectedConcepts: ["Nature of the disagreement", "Constructive communication and evidence", "Resolution and outcome"]
  },
  {
    prompt: "[Logical Coding]\nWrite a JavaScript function `twoSum(nums, target)` that returns indices of the two numbers such that they add up to target.",
    category: "Logical Coding Questions",
    type: "code",
    difficulty: "Easy",
    language: "javascript",
    placeholder: "// Write your solution here\nfunction twoSum(nums, target) {\n  \n}",
    expectedConcepts: ["Returns indices of two distinct values", "Finds a pair whose sum equals target", "Uses appropriate complexity and handles no match"]
  },
  {
    prompt: "[Logical Coding]\nWrite a function to find the longest palindromic substring in a given string.",
    category: "Logical Coding Questions",
    type: "code",
    difficulty: "Medium",
    language: "javascript",
    placeholder: "// Write your solution here\nfunction longestPalindrome(s) {\n  \n}",
    expectedConcepts: ["Returns a palindromic substring", "Handles odd and even length candidates", "Uses a correct substring search strategy"]
  },
  {
    prompt: "[Debugging / Error Finding]\nWhat is wrong with the following code snippet?\n\nfunction fetchUserData(id) {\n  let user;\n  fetch('/api/user/' + id).then(res => res.json()).then(data => { user = data; });\n  return user;\n}",
    category: "Debugging / Error Finding",
    type: "code",
    difficulty: "Easy",
    language: "javascript",
    placeholder: "// Explain or fix the async issue below\n",
    expectedConcepts: ["Fetch is asynchronous", "The function returns before the promise callback assigns user", "Use a promise or async/await and handle errors"]
  },
  {
    prompt: "[Scenario-Based Technical Reasoning]\nHow would you design a rate-limiting algorithm for a high-traffic microservices architecture?",
    category: "Scenario-Based Technical Reasoning",
    type: "voice",
    difficulty: "Hard",
    expectedConcepts: ["Rate-limiting algorithm and limit policy", "Distributed state or coordination", "Scalability and failure trade-offs"]
  },
  {
    prompt: "[Scenario-Based Technical Reasoning]\nExplain how you would handle database connection pooling and failover in a distributed Node.js cluster.",
    category: "Scenario-Based Technical Reasoning",
    type: "voice",
    difficulty: "Hard",
    expectedConcepts: ["Bounded connection pools per process", "Cluster-wide connection capacity", "Failure detection and retry/backoff or failover trade-offs"]
  },
  {
    prompt: "[Logical Coding]\nWrite a function to check whether a given binary tree is a valid Binary Search Tree (BST).",
    category: "Logical Coding Questions",
    type: "code",
    difficulty: "Medium",
    language: "javascript",
    placeholder: "// Write your solution here\nfunction isValidBST(root) {\n  \n}",
    expectedConcepts: ["Validates all descendants, not only direct children", "Uses lower and upper bounds or equivalent traversal", "Handles empty tree and duplicate policy consistently"]
  }
];

/**
 * @desc    Get questions with optional filtering
 * @route   GET /api/v1/questions
 * @access  Protected
 */
export const getQuestions = async (req, res, next) => {
  try {
    const { category, difficulty, limit = 20 } = req.query;

    const query = {};
    if (category) query.category = category;
    if (difficulty) query.difficulty = difficulty;

    let questions = await Question.find(query).limit(Number(limit));

    // If database is empty, return seed items directly
    if (questions.length === 0) {
      questions = SEED_QUESTIONS.map((q, idx) => ({
        _id: `seed_${idx + 1}`,
        id: `q_${idx + 1}`,
        ...q
      }));
    }

    res.status(200).json(new ApiResponse(200, questions, 'Questions fetched successfully'));
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Seed questions into database
 * @route   POST /api/v1/questions/seed
 * @access  Public
 */
export const seedQuestions = async (req, res, next) => {
  try {
    const count = await Question.countDocuments();
    if (count > 0) {
      return res.status(200).json(new ApiResponse(200, { count }, 'Database already seeded'));
    }

    const inserted = await Question.insertMany(SEED_QUESTIONS);
    res.status(201).json(new ApiResponse(201, inserted, 'Sample questions seeded successfully'));
  } catch (error) {
    next(error);
  }
};

export default { getQuestions, seedQuestions };
