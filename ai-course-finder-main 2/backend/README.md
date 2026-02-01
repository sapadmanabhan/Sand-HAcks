# SAT Advisor Backend API

This Flask server wraps your Python multi-agent AI system to work with the React frontend.

## Setup

1. Install dependencies:
```bash
cd backend
pip install -r requirements.txt
```

2. Make sure Ollama is running:
```bash
ollama serve
```

3. Ensure your data files are in place:
```
backend/
  data/
    sat_services_detailed.json  (or sat_services.json)
```

4. Start the server:
```bash
python app.py
```

The server will run on `http://localhost:5000`

## API Endpoints

### POST /analyze
Analyzes SAT prep plans based on user preferences.

**Request Body:**
```json
{
  "preferences": {
    "exam": "SAT",
    "maxBudget": 2000,
    "targetImprovement": 200,
    "hoursPerWeek": 10,
    "weeksUntilExam": 8,
    "preferredFormat": "Live Online"
  }
}
```

**Response:**
```json
{
  "success": true,
  "results": [...],
  "agentAnalysis": {...},
  "totalAnalyzed": 15
}
```

### GET /health
Health check endpoint.

## Notes

- The server uses Ollama for AI analysis when available
- Falls back to rule-based scoring if Ollama is not running
- CORS is enabled for frontend access
