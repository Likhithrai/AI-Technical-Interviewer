# Models

Models represent database entities and data schemas.

## Structure

```
models/
├── User.js              # User model (Module 2)
├── Interview.js         # Interview model (Module 2)
├── Question.js          # Question model (Module 2)
├── Answer.js            # Answer model (Module 2)
└── index.js             # Model exports
```

## Data Models to Implement (Module 2+)

### User Schema
```javascript
{
  id: UUID,
  name: String,
  email: String (unique),
  password: String (hashed),
  createdAt: Date,
  updatedAt: Date
}
```

### Interview Schema
```javascript
{
  id: UUID,
  userId: UUID (FK),
  role: String,
  startTime: Date,
  endTime: Date,
  totalScore: Number,
  status: Enum (ongoing, completed),
  createdAt: Date,
  updatedAt: Date
}
```

### Answer Schema
```javascript
{
  id: UUID,
  interviewId: UUID (FK),
  questionId: String,
  answerText: String,
  answerType: Enum (code, text, voice),
  score: Number,
  feedback: String,
  createdAt: Date
}
```

### Question Schema
```javascript
{
  id: String,
  category: String,
  difficulty: Enum (Easy, Medium, Hard),
  question: String,
  answer: String,
  explanation: String,
  evaluationPoints: Array,
  score: Number
}
```

## Database Implementation

Currently using MongoDB/PostgreSQL pending decision in Module 2.

Models will be implemented with:
- Mongoose (MongoDB) or TypeORM/Sequelize (PostgreSQL)
- Validation schemas
- Indexes for performance
- Timestamps (createdAt, updatedAt)

## Notes

- Models should only define structure and validation
- Business logic goes in services
- Database queries go in services, not models
