import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export interface WatchlistItem {
  id: string; // Coingecko ID (e.g., 'bitcoin')
  symbol: string; // Token symbol (e.g., 'btc')
  name: string;
  holdings: number; // Editable holdings amount
  // We'll store the logo URL here to avoid re-fetching logos later
  logoUrl: string;
}

interface WatchlistState {
  tokens: WatchlistItem[];
}

const initialState: WatchlistState = {
  tokens: [],
};

// --- CUSTOM LOCAL STORAGE LOAD FUNCTION ---
// Loads the state from localStorage on application start
const loadState = (): WatchlistState | undefined => {
  try {
    const serializedState = localStorage.getItem("tokenPortfolioWatchlist");
    if (serializedState === null) {
      return undefined; // Let Redux use the initial state
    }
    const loadedState = JSON.parse(serializedState);
    // Ensure we only return the watchlist slice data
    return { tokens: loadedState.watchlist.tokens || [] };
  } catch (err) {
    console.error("Could not load state from localStorage:", err);
    return undefined;
  }
};

const persistedState = loadState();

export const watchlistSlice = createSlice({
  name: "watchlist",
  initialState: persistedState ? persistedState : initialState,
  reducers: {
    // Adds a token, ensuring we get the logoUrl from the search result
    addToken: (
      state,
      action: PayloadAction<{
        id: string;
        name: string;
        symbol: string;
        logoUrl: string;
        initialHoldings?: number;
      }>
    ) => {
      if (!state.tokens.some((t) => t.id === action.payload.id)) {
        state.tokens.push({
          id: action.payload.id,
          name: action.payload.name,
          symbol: action.payload.symbol,
          logoUrl: action.payload.logoUrl,
          holdings: action.payload.initialHoldings ?? 0,
        });
      }
    },
    // Updates the holdings for a specific token
    updateHoldings: (
      state,
      action: PayloadAction<{ id: string; holdings: number }>
    ) => {
      const token = state.tokens.find((t) => t.id === action.payload.id);
      if (token) {
        token.holdings = action.payload.holdings;
      }
    },
    // Remove token
    removeToken: (state, action: PayloadAction<string>) => {
      state.tokens = state.tokens.filter((t) => t.id !== action.payload);
    },
  },
});

export const { addToken, updateHoldings, removeToken } = watchlistSlice.actions;
export default watchlistSlice.reducer;
