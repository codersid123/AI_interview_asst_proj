import { createSlice } from "@reduxjs/toolkit";

interface InterviewRecord {
  id: string;
  name: string;
  email: string;
  finalScore: number;
  summary: string;
  evaluatedAnswers: {
    question: string;
    answer: string;
    score: number;
    feedback: string;
  }[];
}

interface InterviewsState {
  records: InterviewRecord[];
}

const initialState: InterviewsState = {
  records: [],
};

const interviewsSlice = createSlice({
  name: "interviews",
  initialState,
  reducers: {
    addInterviewRecord: (state, action) => {
      if (!state.records) {
        state.records = [];
      }
      state.records.push(action.payload);
    },
  },
});

export const { addInterviewRecord } = interviewsSlice.actions;
export default interviewsSlice.reducer;
