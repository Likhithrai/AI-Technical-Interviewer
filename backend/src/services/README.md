# Services

Services contain business logic and data operations.

## Structure

```
services/
├── authService.js       # Authentication logic (Module 2)
├── interviewService.js  # Interview logic (Module 2)
├── userService.js       # User logic (Module 2)
└── questionService.js   # Question logic (Module 2)
```

## Responsibilities

- Implement business logic
- Query database through models
- Handle data transformations
- Validate business rules
- Throw custom errors (caught by middleware)

## Service Layer Pattern

```javascript
import User from '../models/User.js';
import { AppError } from '../middleware/errorHandler.js';
import { HTTP_STATUS, ERROR_TYPES } from '../config/constants.js';

class UserService {
  async getUserById(id) {
    const user = await User.findById(id);
    if (!user) {
      throw new AppError(
        'User not found',
        HTTP_STATUS.NOT_FOUND,
        ERROR_TYPES.NOT_FOUND_ERROR
      );
    }
    return user;
  }

  async createUser(userData) {
    // Validate, hash password, save to DB
    // Return created user
  }
}

export default new UserService();
```

## Call Flow

```
Request
  ↓
Route Handler
  ↓
Controller
  ↓
Service (Business Logic)
  ↓
Model/Database Query
  ↓
Service Returns Result
  ↓
Controller Formats Response
  ↓
Send Response
```

## Services to Implement (Module 2+)

### AuthService
- `login(email, password)`
- `signup(name, email, password)`
- `validateToken(token)`
- `refreshToken(token)`

### InterviewService
- `startInterview(userId, role)`
- `getActiveInterview(userId)`
- `saveAnswer(interviewId, questionId, answer)`
- `submitInterview(interviewId)`
- `getInterviewHistory(userId)`

### UserService
- `getUserById(id)`
- `updateUserProfile(id, data)`
- `getUserStats(id)`

### QuestionService
- `getRandomQuestions(count)`
- `getQuestionsByCategory(category)`
- `evaluateAnswer(answer, expectedAnswer)`

## Notes

- Services are stateless (can be instantiated once)
- Services use dependency injection for flexibility
- Never return passwords or sensitive data
- Always validate input
- Use custom errors for consistency
