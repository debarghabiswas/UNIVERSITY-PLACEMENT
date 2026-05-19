## API Endpoints

### Quick Reference

```
GET    /api/v1/health                         # Health check
POST   /api/v1/sessions                       # Create session
GET    /api/v1/sessions/<id>                  # Get session
POST   /api/v1/sessions/<id>/end              # End session
POST   /api/v1/sessions/<id>/questions        # Generate question
GET    /api/v1/questions/<id>                 # Get question
POST   /api/v1/sessions/<id>/answers          # Submit answer
GET    /api/v1/answers/<id>                   # Get answer
POST   /api/v1/feedback                       # Evaluate answer
GET    /api/v1/feedback/<id>                  # Get feedback
GET    /api/v1/sessions/<id>/feedback         # Get session feedback
GET    /api/v1/sessions/<id>/summary          # Get session summary
GET    /api/v1/users/<id>/sessions            # Get user sessions
```

### 1. Health Check

**GET /api/v1/health**

Check if API is running.

**Request:**
```bash
curl http://localhost:5000/api/v1/health
```

**Response (200):**
```json
{
  "status": "healthy",
  "service": "Interview Agentic AI",
  "timestamp": "2024-05-03T10:30:45.123456"
}
```

---

### 2. Create Session

**POST /api/v1/sessions**

Create a new interview session.

**Request:**
```bash
curl -X POST http://localhost:5000/api/v1/sessions \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "john_doe",
    "job_title": "Python Developer",
    "job_description": "Backend development with Django",
    "experience_level": "mid"
  }'
```

**Fields:**
- `user_id` (required) - Unique user identifier
- `job_title` (required) - Position being interviewed for
- `job_description` (optional) - Job requirements
- `experience_level` (optional) - "junior", "mid", "senior"

**Response (201):**
```json
{
  "success": true,
  "session_id": "507f1f77bcf86cd799439011",
  "user_id": "john_doe",
  "job_title": "Python Developer",
  "created_at": "2024-05-03T10:30:45.123456"
}
```

---

### 3. Get Session

**GET /api/v1/sessions/{session_id}**

Retrieve session details.

**Request:**
```bash
curl http://localhost:5000/api/v1/sessions/507f1f77bcf86cd799439011
```

**Response (200):**
```json
{
  "success": true,
  "session": {
    "_id": "507f1f77bcf86cd799439011",
    "user_id": "john_doe",
    "job_title": "Python Developer",
    "status": "active",
    "created_at": "2024-05-03T10:30:45.123456"
  }
}
```

---

### 4. Generate Question

**POST /api/v1/sessions/{session_id}/questions**

Generate next interview question.

**Request:**
```bash
curl -X POST http://localhost:5000/api/v1/sessions/507f1f77bcf86cd799439011/questions
```

**Response (201):**
```json
{
  "success": true,
  "question_id": "507f1f77bcf86cd799439012",
  "question_text": "Explain your approach to system design...",
  "question_type": "technical",
  "difficulty": "medium"
}
```

**Question Types:**
- `technical` - Technical skills
- `behavioral` - Soft skills
- `situational` - Real-world scenarios

**Difficulty Levels:**
- `easy` - Junior level
- `medium` - Mid level
- `hard` - Senior level

---

### 5. Submit Answer

**POST /api/v1/sessions/{session_id}/answers**

Submit answer to a question.

**Request:**
```bash
curl -X POST http://localhost:5000/api/v1/sessions/507f1f77bcf86cd799439011/answers \
  -H "Content-Type: application/json" \
  -d '{
    "question_id": "507f1f77bcf86cd799439012",
    "answer_text": "I would use microservices architecture...",
    "duration_seconds": 120
  }'
```

**Fields:**
- `question_id` (required) - Question being answered
- `answer_text` (required) - The answer text
- `duration_seconds` (optional) - Time taken to answer

**Response (201):**
```json
{
  "success": true,
  "answer_id": "507f1f77bcf86cd799439013",
  "session_id": "507f1f77bcf86cd799439011"
}
```

---

### 6. Evaluate Answer

**POST /api/v1/feedback**

Get LLM feedback on answer.

**Request:**
```bash
curl -X POST http://localhost:5000/api/v1/feedback \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "507f1f77bcf86cd799439011",
    "question_id": "507f1f77bcf86cd799439012",
    "answer_id": "507f1f77bcf86cd799439013"
  }'
```

**Response (201):**
```json
{
  "success": true,
  "feedback_id": "507f1f77bcf86cd799439014",
  "score": 8.0,
  "strengths": [
    "Good architectural understanding",
    "Addressed scalability concerns"
  ],
  "areas_for_improvement": [
    "Discuss load balancing more",
    "Consider cost implications"
  ],
  "feedback": "Solid system design answer with good trade-offs.",
  "suggestions": [
    "Study distributed systems patterns",
    "Learn about database sharding"
  ]
}
```

**Score:** 0-10 (higher is better)

---

### 7. Get Session Summary

**GET /api/v1/sessions/{session_id}/summary**

Get comprehensive performance summary.

**Request:**
```bash
curl http://localhost:5000/api/v1/sessions/507f1f77bcf86cd799439011/summary
```

**Response (200):**
```json
{
  "success": true,
  "session_id": "507f1f77bcf86cd799439011",
  "total_questions": 5,
  "total_answered": 5,
  "average_score": 7.6,
  "highest_score": 8.5,
  "lowest_score": 6.0,
  "average_response_time": 145,
  "question_breakdown": {
    "technical": {
      "count": 3,
      "average_score": 8.0
    },
    "behavioral": {
      "count": 2,
      "average_score": 6.8
    }
  },
  "difficulty_breakdown": {
    "easy": {
      "count": 1,
      "average_score": 8.5
    },
    "medium": {
      "count": 3,
      "average_score": 7.6
    },
    "hard": {
      "count": 1,
      "average_score": 6.0
    }
  },
  "strengths": [
    "Strong technical knowledge",
    "Good problem-solving"
  ],
  "areas_for_improvement": [
    "Need more system design practice",
    "Improve communication"
  ]
}
```

---

### 8. Get User Sessions

**GET /api/v1/users/{user_id}/sessions**

Get all sessions for a user.

**Request:**
```bash
curl http://localhost:5000/api/v1/users/john_doe/sessions
```

**Response (200):**
```json
{
  "success": true,
  "count": 3,
  "sessions": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "user_id": "john_doe",
      "job_title": "Python Developer",
      "status": "completed",
      "created_at": "2024-05-03T10:30:45.123456"
    },
    ...
  ]
}
```