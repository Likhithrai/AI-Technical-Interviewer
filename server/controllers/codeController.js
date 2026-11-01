import { executeCode } from '../services/codeExecutionService.js';
import ApiResponse from '../utils/ApiResponse.js';
import ApiError from '../utils/ApiError.js';

/**
 * @desc    Execute code in sandboxed Piston environment
 * @route   POST /api/v1/code/execute
 * @access  Private (JWT Auth Required)
 */
export const runCodeExecution = async (req, res, next) => {
  try {
    const { code, language = 'javascript', input = '' } = req.body;

    if (typeof code !== 'string' || !code.trim() || code.length > 100_000) {
      return next(new ApiError(400, 'Source code must be a non-empty string under 100 KB.'));
    }
    if (typeof language !== 'string' || typeof input !== 'string' || input.length > 10_000) {
      return next(new ApiError(400, 'Language and input must be strings; input must be under 10 KB.'));
    }
    if (!['javascript', 'python', 'java', 'cpp', 'c++'].includes(language.toLowerCase())) {
      return next(new ApiError(400, 'The requested programming language is not supported.'));
    }

    const result = await executeCode(code, language, input);
    if (result.status === 'unavailable') {
      return next(new ApiError(503, result.error));
    }

    res.status(200).json(new ApiResponse(200, result, 'Code executed successfully'));
  } catch (error) {
    next(error);
  }
};

export default { runCodeExecution };
