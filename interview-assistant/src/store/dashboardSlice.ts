import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

interface DashboardEntry {
  id: string;
  name: string;
  score: number;
  summary: string;
}

interface DashboardState {
  entries: DashboardEntry[];
}

const initialState: DashboardState = {
  entries: [],
};

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    addInterviewResult: (state, action: PayloadAction<DashboardEntry>) => {
      state.entries.push(action.payload);
    },
  },
});

export const { addInterviewResult } = dashboardSlice.actions;
export default dashboardSlice.reducer;
