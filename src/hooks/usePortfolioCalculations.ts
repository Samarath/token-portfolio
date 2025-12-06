import { useSelector } from "react-redux";
import type { RootState } from "../store";

export const PORTFOLIO_COLORS = [
  "#FFA500",
  "#9370DB",
  "#00CED1",
  "#90EE90",
  "#F08080",
  "#FFD700",
];

export interface PortfolioBreakdownItem {
  id: string;
  name: string;
  symbol: string;
  logoUrl: string;
  value: number;
  percentage: number;
  color: string;
  [key: string]: unknown;
}

interface PortfolioCalculations {
  totalValue: number;
  lastUpdated: string | null;
  breakdown: PortfolioBreakdownItem[];
  isReady: boolean;
}

export const usePortfolioCalculations = (): PortfolioCalculations => {
  const watchlist = useSelector((state: RootState) => state.watchlist.tokens);
  const marketData = useSelector((state: RootState) => state.data.marketData);
  const lastUpdated = useSelector((state: RootState) => state.data.lastUpdated);
  const isLoading = useSelector(
    (state: RootState) => state.data.loading === "pending"
  );

  const calculatedItems = watchlist.map((token) => {
    const liveData = marketData.find((d) => d.id === token.id);
    const price = liveData?.current_price ?? 0;
    const value = token.holdings * price;

    return {
      id: token.id,
      name: token.name,
      symbol: token.symbol,
      logoUrl: token.logoUrl,
      value,
    };
  });

  const totalValue = calculatedItems.reduce((sum, item) => sum + item.value, 0);

  const breakdown: PortfolioBreakdownItem[] = calculatedItems
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value)
    .map((item, index) => ({
      ...item,
      percentage: totalValue > 0 ? (item.value / totalValue) * 100 : 0,
      color: PORTFOLIO_COLORS[index % PORTFOLIO_COLORS.length],
    }));

  return {
    totalValue,
    lastUpdated,
    breakdown,
    isReady: !isLoading && breakdown.length > 0,
  };
};
