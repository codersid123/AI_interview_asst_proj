import { configureStore, combineReducers } from "@reduxjs/toolkit";
import candidateReducer from "./candidateSlice";
import interviewReducer from "./interviewSlice";
import interviewsReducer from "./interviewsSlice";
import dashboardReducer from "./dashboardSlice";

import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";

import storage from "redux-persist/lib/storage";

const rootReducer = combineReducers({
  candidate: candidateReducer,
  interview: interviewReducer,
  dashboard: dashboardReducer,
  interviews: interviewsReducer,
});

const persistConfig = {
  key: "root",
  storage,
  blacklist: ["interview"],
  version: 1,
  migrate: (state: any) => {
    return Promise.resolve({
      ...state,
      interviews: {
        records: state?.interviews?.records ?? [],
      },
    });
  },
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

console.log("🔥 STORE CREATED", store.getState());

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
