# Routes

Routes define API endpoints and map them to controllers.

## Structure

```
routes/
├── v1/
│   ├── health.js        # Health check endpoint
│   ├── auth.js          # Authentication endpoints (Module 2)
│   ├── interview.js     # Interview endpoints (Module 2)
│   ├── user.js          # User endpoints (Module 2)
│   └── index.js         # Main v1 router
```

## API Versioning

All routes are under `/api/v1` to allow future versioning:
- `/api/v1/health` - Health check
- `/api/v1/auth/login` - Login (Module 2)
- `/api/v1/auth/signup` - Signup (Module 2)
- `/api/v1/interview/start` - Start interview (Module 2)
- etc.

## Route Definition Pattern

```javascript
import { Router } from 'express';
import { myController } from '../../controllers/myController.js';

const router = Router();

router.get('/', myController);
router.post('/', createController);
router.put('/:id', updateController);
router.delete('/:id', deleteController);

export default router;
```

## Route Registration

Routes are registered in main `server.js`:
```javascript
app.use('/api/v1', apiV1Routes);
```

## Routes to Implement (Module 2+)

### Authentication
- POST `/api/v1/auth/login`
- POST `/api/v1/auth/signup`
- POST `/api/v1/auth/logout`
- GET `/api/v1/auth/me`

### Interview
- POST `/api/v1/interview/start`
- POST `/api/v1/interview/save-answer`
- POST `/api/v1/interview/submit`
- GET `/api/v1/interview/history`

### User
- GET `/api/v1/user/profile`
- PUT `/api/v1/user/profile`
- GET `/api/v1/user/stats`

## Notes

- Routes should be thin and delegate to controllers
- Use middleware on specific routes if needed
- Follow REST conventions
