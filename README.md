# AI Interview Preparation Platform

A production-ready, full-stack SaaS platform for AI-powered mock interviews.

## Tech Stack
- **Frontend**: Next.js 15 (App Router), Tailwind CSS, ShadCN UI, Monaco Editor
- **Backend**: Node.js, Express, MongoDB (Mongoose)
- **AI**: OpenAI GPT-4o
- **Realtime**: Socket.io, WebRTC (Speech API)
- **Auth**: JWT

## Features
- 🧑‍💻 Live coding IDE with AI evaluation (FAANG-style feedback)
- 🎤 Voice-based HR interviews with speech-to-text
- 📊 Performance analytics with heatmaps and score trends
- 📚 AI-generated personalized 7-day study plans
- 🏆 Leaderboard with streak system
- 📄 Resume analysis with ATS scoring
- 🏢 Company-specific question sets (Google, Amazon, Microsoft)

---

## Local Development

### Prerequisites
- Node.js 18+
- MongoDB running locally (or MongoDB Atlas URI)
- OpenAI API key

### 1. Clone & Install
```bash
git clone <repo>
cd ai-interview-platform

# Install all dependencies
npm run install:all
```

### 2. Configure Environment

**Backend** (`server/.env`):
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-interview-platform
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
OPENAI_API_KEY=sk-your-openai-key
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

**Frontend** (`client/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

### 3. Seed Database
```bash
npm run seed
```

### 4. Run Development Servers
```bash
# Terminal 1 - Backend
npm run dev:server

# Terminal 2 - Frontend
npm run dev:client
```

Open http://localhost:3000

---

## Deployment

### Backend → Render.com
1. Push `server/` to GitHub
2. Create new **Web Service** on Render
3. Build command: `npm install`
4. Start command: `node index.js`
5. Add environment variables from `server/.env`

### Frontend → Vercel
1. Push `client/` to GitHub
2. Import project on Vercel
3. Add environment variables:
   - `NEXT_PUBLIC_API_URL` = your Render backend URL + `/api`
   - `NEXT_PUBLIC_SOCKET_URL` = your Render backend URL

### Database → MongoDB Atlas
1. Create free cluster at mongodb.com/atlas
2. Get connection string
3. Update `MONGODB_URI` in both Render and local `.env`

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/profile` | Get profile |
| POST | `/api/interviews/start` | Start interview |
| POST | `/api/interviews/submit-code` | Submit & evaluate code |
| POST | `/api/interviews/submit-hr` | Submit HR answer |
| POST | `/api/interviews/hint` | Get AI hint |
| POST | `/api/interviews/hr-question` | Get next HR question |
| PATCH | `/api/interviews/:id/complete` | Complete interview |
| GET | `/api/interviews/history` | Interview history |
| GET | `/api/questions` | List questions |
| GET | `/api/analytics/dashboard` | Dashboard stats |
| GET | `/api/analytics/leaderboard` | Leaderboard |
| POST | `/api/study-plan/generate` | Generate AI study plan |
| GET | `/api/study-plan/active` | Get active plan |
| POST | `/api/resume/analyze` | Analyze resume |

---

## Project Structure
```
ai-interview-platform/
├── server/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── interviewController.js
│   │   ├── analyticsController.js
│   │   ├── questionController.js
│   │   ├── studyPlanController.js
│   │   └── resumeController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Question.js
│   │   ├── Interview.js
│   │   └── StudyPlan.js
│   ├── routes/
│   ├── services/aiService.js
│   ├── utils/seed.js
│   └── index.js
└── client/
    └── src/
        ├── app/
        │   ├── page.tsx (Landing)
        │   ├── dashboard/page.tsx
        │   ├── interview/coding/page.tsx
        │   ├── interview/hr/page.tsx
        │   ├── analytics/page.tsx
        │   ├── study-plan/page.tsx
        │   ├── leaderboard/page.tsx
        │   └── profile/page.tsx
        ├── components/
        │   ├── layout/ (Sidebar, AppLayout)
        │   ├── dashboard/ (StatCard, ScoreChart, TopicHeatmap)
        │   └── interview/ (CodeEditor, EvaluationPanel, HRInterview)
        ├── store/authStore.ts
        ├── lib/api.ts
        └── types/index.ts
```
