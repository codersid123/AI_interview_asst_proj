import { createSlice } from "@reduxjs/toolkit";
import type { RequiredField } from "../utils/requiredFields";

type InterviewPhase =
  | "IDLE"
  | "COLLECTING_MISSING_INFO"
  | "READY"
  | "IN_PROGRESS"
  | "FINISHED";

type Difficulty = "easy" | "medium" | "hard";

interface InterviewState {
  questions: {
    question: string;
    difficulty: string;
  }[];
  evaluatedAnswers: EvaluatedAnswer[];
  phase: InterviewPhase;
  finalScore: number | null;
  summary: string | null;
  currentMissingField: RequiredField | null;
  currentQuestionIndex: number;
  currentDifficulty: Difficulty;
  timeLeft: number;
}

interface EvaluatedAnswer {
  question: string;
  answer: string;
  score: number;
  feedback: string;
}

const initialState: InterviewState = {
  phase: "IDLE",
  currentMissingField: null,
  questions: [],
  evaluatedAnswers: [],
  currentQuestionIndex: 0,
  currentDifficulty: "easy",
  timeLeft: 0,
  finalScore: null,
  summary: null,
};

const interviewSlice = createSlice({
  name: "interview",
  initialState,
  reducers: {
    startCollectingMissingInfo: (state, action: { payload: RequiredField }) => {
      state.phase = "COLLECTING_MISSING_INFO";
      state.currentMissingField = action.payload;
    },

    markInterviewReady: (state) => {
      state.phase = "READY";
      state.currentMissingField = null;
    },

    startInterview: (state) => {
      state.phase = "IN_PROGRESS";
      state.currentQuestionIndex = 0;
      state.currentDifficulty = "easy";
      state.timeLeft = 20;
    },

    setQuestions: (
      state,
      action: {
        payload: { question: string; difficulty: string }[];
      },
    ) => {
      state.questions = action.payload;
      state.currentQuestionIndex = 0;
    },

    addEvaluatedAnswer: (state, action: { payload: EvaluatedAnswer }) => {
      state.evaluatedAnswers.push(action.payload);
    },

    setCurrentQuestion: (state) => {
      const index = state.currentQuestionIndex;
      if (index < 2) state.currentDifficulty = "easy";
      else if (index < 4) state.currentDifficulty = "medium";
      else state.currentDifficulty = "hard";

      state.timeLeft =
        state.currentDifficulty === "easy"
          ? 20
          : state.currentDifficulty === "medium"
            ? 60
            : 120;
    },

    tick: (state) => {
      if (state.timeLeft > 0) {
        state.timeLeft -= 1;
      }
    },

    nextQuestion: (state) => {
      state.currentQuestionIndex += 1;

      if (state.currentQuestionIndex < 2) {
        state.currentDifficulty = "easy";
        state.timeLeft = 20;
      } else if (state.currentQuestionIndex < 4) {
        state.currentDifficulty = "medium";
        state.timeLeft = 60;
      } else {
        state.currentDifficulty = "hard";
        state.timeLeft = 120;
      }
    },

    finishInterview: (state) => {
      state.phase = "FINISHED";
      //Final Score
      const total = state.evaluatedAnswers.reduce((sum, a) => sum + a.score, 0);
      state.finalScore =
        state.evaluatedAnswers.length > 0
          ? Math.round(total / state.evaluatedAnswers.length)
          : 0;
    },

    resetInterviewFlow: () => ({
      phase: "IDLE",
      questions: [],
      evaluatedAnswers: [],
      currentQuestionIndex: 0,
      currentDifficulty: "easy",
      finalScore: null,
      summary: null,
      timeLeft: 0,
      currentMissingField: null,
    }),

    setInterviewSummary: (state, action: { payload: string }) => {
      state.summary = action.payload;
    },
  },
});

export const {
  startCollectingMissingInfo,
  markInterviewReady,
  startInterview,
  setQuestions,
  setCurrentQuestion,
  nextQuestion,
  tick,
  addEvaluatedAnswer,
  finishInterview,
  setInterviewSummary,
  resetInterviewFlow,
} = interviewSlice.actions;

export default interviewSlice.reducer;
