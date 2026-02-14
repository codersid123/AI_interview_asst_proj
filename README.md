🧠 AI Interview Assistant

An AI-powered technical interview simulation platform that evaluates candidates through timed, difficulty-based questions and provides structured feedback.

Built with React, Redux Toolkit, TypeScript, and AI integration via backend APIs, this project models the interview lifecycle as a deterministic state machine while leveraging a Large Language Model (LLM) strictly for question generation, evaluation, and summary synthesis.

🚀 Features
👤 Interviewee Flow

Resume upload (PDF / DOCX)

Automatic resume parsing

Conversational collection of missing details

AI-generated interview questions (Easy → Medium → Hard)

Timed questions with automatic submission on timeout

AI-based answer evaluation with structured feedback

Final score calculation

AI-generated interview performance summary

🧑‍💼 Interviewer Dashboard

Persistent history of completed interviews

Sortable interview records

Drill-down view with full Q&A breakdown

AI feedback visibility per question

🏗 Architecture Overview

This project follows a layered architecture:

UI Layer (React Components)
        ↓
State Layer (Redux Toolkit)
        ↓
Service Layer (AI API Integration)
        ↓
Utility Layer (Pure Functions)

Core Design Principles

Finite-state interview lifecycle modeling

Separation of session state and persistent analytics

Deterministic control logic (timers, transitions)

AI used strictly for reasoning and language tasks

🔄 Interview Lifecycle
IDLE
→ COLLECTING_MISSING_INFO
→ READY
→ IN_PROGRESS
→ FINISHED


The interview is implemented as a state machine to ensure predictable transitions and avoid invalid states.

🤖 AI Integration Strategy

AI is accessed via backend endpoints.

Feature	AI Used?	Reason
Generate questions	Yes	Creative content generation
Evaluate answers	Yes	Subjective reasoning & feedback
Generate summary	Yes	Natural language synthesis
Timer logic	No	Deterministic logic
State transitions	No	Business rules
Score calculation	No	Simple arithmetic

This keeps application behavior predictable and testable.

⚙️ Tech Stack
Frontend

React (Functional Components)

Redux Toolkit

Redux Persist

TypeScript

Ant Design

Backend (AI Proxy Layer)

Python (Flask/FastAPI) or Node.js

LLM API integration

📁 Project Structure
src/
 ├── components/
 │     ├── IntervieweeTab.tsx
 │     ├── InterviewerTab.tsx
 │
 ├── store/
 │     ├── interviewSlice.ts
 │     ├── interviewsSlice.ts
 │     ├── candidateSlice.ts
 │     ├── store.ts
 │
 ├── services/
 │     ├── aiService.ts
 │
 ├── utils/
 │     ├── resumeParser.ts
 │     ├── getMissingFields.ts
 │
 └── types/
       ├── chat.ts

💾 Persistence Strategy

Redux Persist is used intentionally:

Slice	Persisted?	Reason
interview	No	Session-based state
interviews	Yes	Historical dashboard records
candidate	Yes	Candidate identity data

This prevents stale sessions from rehydrating while preserving completed interview analytics.

🛠 Setup Instructions
1️⃣ Install Dependencies
npm install

2️⃣ Start Frontend
npm run dev

3️⃣ Start Backend AI Service

Ensure backend runs at:

http://127.0.0.1:5000


Example endpoints:

POST /generate-questions

POST /evaluate-answer

POST /generate-summary

🎯 What This Project Demonstrates

Advanced React hooks usage

Finite-state machine modeling

Asynchronous workflow management

Responsible AI integration

Clean state architecture

Separation of concerns

Defensive UI programming

📌 Future Improvements

Resume unfinished interviews (Welcome Back modal)

Pause/Resume interview support

Authentication system

Backend database persistence

Multi-attempt analytics

⭐ Summary

This project is a structured, state-driven interview simulation engine that integrates AI responsibly while maintaining deterministic business logic and scalable architecture.
