import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store";
import { fetchMarketData } from "../store/dataSlice";
import PortfolioTotal from "../components/PortfolioTotal";
import WatchlistTable from "../components/WatchlistTable";
import AddTokenModal from "../components/AddTokenModal";
import Header from "../components/Header";

const HomePage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  const { tokens: watchlistTokens } = useSelector(
    (state: RootState) => state.watchlist
  );
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (watchlistTokens.length > 0) {
      dispatch(fetchMarketData());
    }
  }, [dispatch, watchlistTokens.length]);

  const handleRefresh = () => {
    if (watchlistTokens.length > 0) {
      dispatch(fetchMarketData());
    }
  };

  return (
    <div className="app-container">
      <Header onRefresh={handleRefresh} />
      <main className="dashboard-layout">
        <PortfolioTotal />
        <WatchlistTable
          onAddToken={() => setIsModalOpen(true)}
          onRefresh={handleRefresh}
        />
      </main>
      <AddTokenModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default HomePage;
