# Controllers

Controllers handle incoming HTTP requests and send responses.

## Responsibilities

- Receive and parse request data
- Call appropriate services to process data
- Handle errors (caught by middleware)
- Return formatted responses

## Structure

Each controller should:
1. Import required utilities (logger, response formatters)
2. Define handler functions wrapped with `asyncHandler` for error catching
3. Use service layer for business logic
4. Return standardized responses using `sendSuccess()` or `sendError()`

## Example Pattern

```javascript
import { asyncHandler } from '../middleware/errorHandler.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const myController = asyncHandler(async (req, res) => {
  // Extract data
  const { id } = req.params;
  
  // Call service
  const result = await myService.getItem(id);
  
  // Send response
  res.json(sendSuccess(result));
});
```

## Controllers to Implement (Module 2+)

- `authController.js` - Login, signup, logout
- `interviewController.js` - Start, save, evaluate interviews
- `userController.js` - Get profile, update settings
- `questionController.js` - Fetch questions
- `resultController.js` - Get interview results

## Notes

- Never write business logic in controllers
- Always use error handlers for async operations
- Keep controllers thin and focused
