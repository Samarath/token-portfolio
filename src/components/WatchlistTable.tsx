import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "../store";
import { updateHoldings, removeToken } from "../store/watchlistSlice";
import RowMenuButton from "./RowMenuButton";
import SparklineChart from "./SparklineChart";
import StarIcon from "../assets/icons/StartIcon";
import RefreshIcon from "../assets/icons/RefreshIcon";
import PlusIcon from "../assets/icons/PlusIcon";

interface PortfolioItem {
  id: string;
  name: string;
  symbol: string;
  logoUrl: string;
  holdings: number;
  price: number;
  change24h: number;
  sparkline: number[];
  value: number;
}

interface WatchlistTableProps {
  onAddToken: () => void;
  onRefresh: () => void;
}

const WatchlistTable: React.FC<WatchlistTableProps> = ({
  onAddToken,
  onRefresh,
}) => {
  // --- State Selectors ---
  const dispatch = useDispatch<AppDispatch>();
  const watchlist = useSelector((state: RootState) => state.watchlist.tokens);
  const marketData = useSelector((state: RootState) => state.data.marketData);
  const { loading } = useSelector((state: RootState) => state.data);

  // --- Local State ---
  const [editingId, setEditingId] = useState<string | null>(null);
  const [currentHoldingsInput, setCurrentHoldingsInput] = useState<number>(0);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  // --- Calculation Logic ---
  const portfolioItems: PortfolioItem[] = watchlist
    .map((token) => {
      const liveData = marketData.find((d) => d.id === token.id);

      const price = liveData?.current_price ?? 0;
      const change24h = liveData?.price_change_percentage_24h ?? 0;
      const sparkline = liveData?.sparkline_in_7d.price ?? [];

      const value = token.holdings * price;

      return {
        ...token,
        price,
        change24h,
        sparkline,
        value,
      };
    })
    .sort((a, b) => b.value - a.value);

  // --- Handlers ---

  const handleEditStart = (item: PortfolioItem) => {
    setEditingId(item.id);
    setCurrentHoldingsInput(item.holdings);
    setMenuOpenId(null);
  };

  const handleSaveHoldings = () => {
    if (editingId) {
      dispatch(
        updateHoldings({ id: editingId, holdings: currentHoldingsInput })
      );
      setEditingId(null);
    }
  };

  const handleRemoveToken = (tokenId: string) => {
    dispatch(removeToken(tokenId));
    setMenuOpenId(null);
  };

  return (
    <div className="watchlist-container">
      <div className="watchlist-header">
        <h2 className="watchlist-title">
          <span>
            <StarIcon />
          </span>{" "}
          Watchlist
        </h2>

        <div className="watchlist-actions">
          <button onClick={onRefresh} className="refresh-button">
            <span>
              <RefreshIcon />
            </span>{" "}
            <span>Refresh Prices</span>
          </button>
          <button onClick={onAddToken} className="add-token-button">
            <span>
              <PlusIcon />
            </span>{" "}
            Add Token
          </button>
        </div>
      </div>
      <div className="table-scroll-container">
        {loading === "pending" ? (
          <div className="loader-container">
            <div className="loader"></div>
          </div>
        ) : (
          <table className="token-table">
            <thead>
              <tr>
                <th>Token</th>
                <th>Price</th>
                <th>24h %</th>
                <th>Sparkline (7d)</th>
                <th>Holdings</th>
                <th>Value</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {portfolioItems.map((item) => (
                <tr key={item.id} className="token-row">
                  <td className="col-token" data-label="Token">
                    <img
                      src={item.logoUrl}
                      alt={item.symbol}
                      className="token-logo"
                    />
                    <span>
                      {item.name} ({item.symbol})
                    </span>
                  </td>

                  <td data-label="Price">${item.price.toFixed(2)}</td>

                  <td
                    data-label="24h %"
                    className={item.change24h >= 0 ? "text-green" : "text-red"}
                  >
                    {item.change24h.toFixed(2)}%
                  </td>

                  <td data-label="Sparkline (7d)">
                    <div style={{ width: "100px" }}>
                      {item.sparkline.length > 1 ? (
                        <SparklineChart
                          data={item.sparkline}
                          isPositive={item.change24h >= 0}
                        />
                      ) : (
                        <span>—</span>
                      )}
                    </div>
                  </td>

                  <td className="col-holdings" data-label="Holdings">
                    {editingId === item.id ? (
                      <input
                        type="number"
                        value={currentHoldingsInput}
                        onChange={(e) =>
                          setCurrentHoldingsInput(parseFloat(e.target.value))
                        }
                        className="holdings-input"
                      />
                    ) : (
                      <span
                        onClick={() => handleEditStart(item)}
                        className="editable-holdings-display"
                      >
                        {item.holdings.toFixed(4)}
                      </span>
                    )}
                  </td>

                  <td data-label="Value">${item.value.toFixed(2)}</td>

                  <td className="col-actions" data-label="Menu">
                    {editingId === item.id ? (
                      <button
                        onClick={handleSaveHoldings}
                        className="save-button"
                      >
                        Save
                      </button>
                    ) : (
                      <RowMenuButton
                        itemId={item.id}
                        isOpen={menuOpenId === item.id}
                        onToggle={setMenuOpenId}
                        onEditStart={() => handleEditStart(item)}
                        onRemove={() => handleRemoveToken(item.id)}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="table-footer">
        <div className="results-count">
          1 - 10 of {portfolioItems.length} results
        </div>
        <div className="pagination">
          <span>1 of 1 pages</span>
          <button disabled>Prev</button>
          <button disabled>Next</button>
        </div>
      </div>
    </div>
  );
};

export default WatchlistTable;
