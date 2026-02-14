import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { RequiredField } from "../utils/requiredFields";

export interface Candidate {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
}

interface CandidateState {
  activeCandidate: Candidate | null;
}

const initialState: CandidateState = {
  activeCandidate: null,
};

const candidateSlice = createSlice({
  name: "candidate",
  initialState,
  reducers: {
    setCandidate: (state, action: PayloadAction<Candidate>) => {
      state.activeCandidate = action.payload;
    },

    updateCandidateField: (
      state,
      action: PayloadAction<{
        field: RequiredField;
        value: string | null;
      }>
    ) => {
      if (state.activeCandidate) {
        state.activeCandidate[action.payload.field] = action.payload.value;
      }
    },

    clearCandidate: (state) => {
      state.activeCandidate = null;
    },
  },
});

export const { setCandidate, updateCandidateField } = candidateSlice.actions;

export default candidateSlice.reducer;
