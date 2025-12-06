import { configureStore } from "@reduxjs/toolkit";
import watchlistReducer from "./watchlistSlice";
import dataReducer from "./dataSlice";

// Define RootState for type inference
export type RootState = {
  watchlist: ReturnType<typeof watchlistReducer>;
  data: ReturnType<typeof dataReducer>;
};

const rootReducer = {
  watchlist: watchlistReducer,
  data: dataReducer,
};

export const store = configureStore({
  reducer: rootReducer,
  // Ensure we don't warn about custom non-serializable values (though we should minimize them)
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

// --- CUSTOM LOCAL STORAGE SAVE FUNCTION (Triggered on every store update) ---

const saveState = (state: RootState) => {
  try {
    // ONLY persist the watchlist slice, as required
    const serializedState = JSON.stringify({ watchlist: state.watchlist });
    localStorage.setItem("tokenPortfolioWatchlist", serializedState);
  } catch (err) {
    console.error("Could not save state to localStorage:", err);
  }
};

// Subscribe to store changes and save the state
store.subscribe(() => {
  saveState(store.getState());
});

// Define AppDispatch type
export type AppDispatch = typeof store.dispatch;
