import { configureStore } from "@reduxjs/toolkit";
import { apiService } from "./services/apiService";

export const store = configureStore({
  reducer: {
    [apiService.reducerPath]: apiService.reducer, // RTK Query
             // auth state
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiService.middleware),
});
