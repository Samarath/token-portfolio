import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "./index";

export interface MarketData {
  id: string;
  current_price: number;
  price_change_percentage_24h: number;
  sparkline_in_7d: { price: number[] };
  image: string;
}

export interface SearchToken {
  id: string;
  name: string;
  symbol: string;
  large: string;
}

interface DataState {
  marketData: MarketData[];
  lastUpdated: string | null;
  trendingTokens: SearchToken[];
  searchResults: SearchToken[];
  allSearchResults: SearchToken[];
  loading: "idle" | "pending" | "succeeded" | "failed";
  error: string | null;
}

const initialState: DataState = {
  marketData: [],
  lastUpdated: null,
  trendingTokens: [],
  searchResults: [],
  allSearchResults: [],
  loading: "idle",
  error: null,
};

export const fetchMarketData = createAsyncThunk<
  MarketData[],
  void,
  { state: RootState }
>("data/fetchMarketData", async (_, { getState, rejectWithValue }) => {
  try {
    const state = getState();
    const tokenIds = state.watchlist.tokens.map((token) => token.id);

    if (tokenIds.length === 0) return [];

    const idsString = tokenIds.join("%2C");
    const API_URL = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${idsString}&sparkline=true&price_change_percentage=24h`;

    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`API returned status ${response.status}`);

    return await response.json();
  } catch (error) {
    return rejectWithValue(
      "Failed to fetch market data: " +
        (error instanceof Error ? error.message : "Unknown error")
    );
  }
});

export const fetchTrendingTokens = createAsyncThunk<SearchToken[]>(
  "data/fetchTrendingTokens",
  async (_, { rejectWithValue }) => {
    try {
      const API_URL = "https://api.coingecko.com/api/v3/search/trending";
      const response = await fetch(API_URL);
      if (!response.ok)
        throw new Error(`Trending API returned status ${response.status}`);

      const data = await response.json();
      // eslint-disable-next-line
      return data.coins.map((coin: any) => ({
        id: coin.item.id,
        name: coin.item.name,
        symbol: coin.item.symbol,
        large: coin.item.large,
      }));
    } catch (error) {
      return rejectWithValue(
        "Failed to fetch trending data: " +
          (error instanceof Error ? error.message : "Unknown error")
      );
    }
  }
);

const PER_PAGE = 50;

export const searchTokens = createAsyncThunk<
  SearchToken[],
  { query: string; page: number; isLoadMore: boolean },
  { state: RootState }
>(
  "data/searchTokens",
  async ({ query, page, isLoadMore }, { getState, rejectWithValue }) => {
    try {
      const state = getState();

      if (!isLoadMore || state.data.allSearchResults.length === 0) {
        const API_URL = `https://api.coingecko.com/api/v3/search?query=${encodeURIComponent(
          query
        )}`;

        const response = await fetch(API_URL);
        if (!response.ok)
          throw new Error(`Search API returned status ${response.status}`);

        const data = await response.json();
        // eslint-disable-next-line
        const allResults = (data.coins || []).map((coin: any) => ({
          id: coin.id,
          name: coin.name,
          symbol: coin.symbol,
          large: coin.large || coin.thumb || coin.small || "",
        }));

        const startIdx = 0;
        const endIdx = PER_PAGE;
        return allResults.slice(startIdx, endIdx);
      } else {
        const allResults = state.data.allSearchResults;
        const startIdx = (page - 1) * PER_PAGE;
        const endIdx = startIdx + PER_PAGE;
        return allResults.slice(startIdx, endIdx);
      }
    } catch (error) {
      return rejectWithValue(
        "Failed to search tokens: " +
          (error instanceof Error ? error.message : "Unknown error")
      );
    }
  }
);

const dataSlice = createSlice({
  name: "data",
  initialState,
  reducers: {
    clearSearchResults(state) {
      state.searchResults = [];
      state.allSearchResults = [];
    },
  },
  extraReducers: (builder) => {
    builder

      .addCase(fetchMarketData.pending, (state) => {
        state.loading = "pending";
      })
      .addCase(
        fetchMarketData.fulfilled,
        (state, action: PayloadAction<MarketData[]>) => {
          state.loading = "succeeded";
          state.marketData = action.payload;
          state.lastUpdated = new Date().toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          });
        }
      )
      .addCase(fetchMarketData.rejected, (state, action) => {
        state.loading = "failed";
        state.error = action.payload as string;
      })
      .addCase(
        fetchTrendingTokens.fulfilled,
        (state, action: PayloadAction<SearchToken[]>) => {
          state.trendingTokens = action.payload;
        }
      )

      .addCase(searchTokens.pending, (state, action) => {
        if (!action.meta.arg.isLoadMore) {
          state.loading = "pending";
        }
      })
      .addCase(searchTokens.fulfilled, (state, action) => {
        state.loading = "succeeded";

        if (action.meta.arg.isLoadMore) {
          state.searchResults = [...state.searchResults, ...action.payload];
        } else {
          state.searchResults = action.payload;
        }
      })
      .addCase(searchTokens.rejected, (state, action) => {
        state.loading = "failed";
        state.error = action.payload as string;
      });
  },
});

export const { clearSearchResults } = dataSlice.actions;
export default dataSlice.reducer;
