import React, { useState, useEffect, useRef, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store";
import {
  fetchTrendingTokens,
  searchTokens,
  clearSearchResults,
} from "../store/dataSlice";
import type { SearchToken } from "../store/dataSlice";
import { addToken } from "../store/watchlistSlice";

interface AddTokenModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AddTokenModal: React.FC<AddTokenModalProps> = ({ isOpen, onClose }) => {
  const dispatch = useDispatch<AppDispatch>();
  const tokenListRef = useRef<HTMLDivElement>(null);
  const isLoadingRef = useRef(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingTrending, setIsLoadingTrending] = useState(false);

  // --- Infinite Scroll State ---
  const [searchPage, setSearchPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const PER_PAGE = 50;

  // --- Redux State ---
  const trendingTokens = useSelector(
    (state: RootState) => state.data.trendingTokens
  );
  const reduxSearchResults = useSelector(
    (state: RootState) => state.data.searchResults
  );
  const watchlistTokens = useSelector(
    (state: RootState) => state.watchlist.tokens
  );
  const watchlistIds = watchlistTokens.map((t) => t.id);

  useEffect(() => {
    if (isOpen && trendingTokens.length === 0) {
      // eslint-disable-next-line
      setIsLoadingTrending(true);
      dispatch(fetchTrendingTokens()).finally(() =>
        setIsLoadingTrending(false)
      );
    }
  }, [isOpen, trendingTokens.length, dispatch]);

  // 2. Cleanup Redux state when modal closes
  useEffect(() => {
    if (!isOpen) {
      dispatch(clearSearchResults());
      // eslint-disable-next-line
      setSearchTerm("");
      setSelectedIds([]);
      setSearchPage(1);
      setHasMore(true);
      isLoadingRef.current = false; // Reset loading ref
    }
  }, [isOpen, dispatch]);

  const handleSearch = useCallback(
    (query: string, page: number, isLoadMore: boolean) => {
      // Prevent duplicate requests
      if (isLoadingRef.current) return;

      isLoadingRef.current = true;
      setIsSearching(true);

      // Dispatch the thunk with pagination and loadMore flag
      dispatch(searchTokens({ query, page, isLoadMore }))
        .unwrap()
        .then((results) => {
          // If results are less than the page size, assume that hit the end
          setHasMore(results.length >= PER_PAGE);
        })
        .catch((error) => {
          console.error("Search failed:", error);
          setHasMore(false);
        })
        .finally(() => {
          setIsSearching(false);
          isLoadingRef.current = false; // Reset loading ref
        });
    },
    [dispatch]
  );

  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchTerm.trim()) {
        setSearchPage(1);
        setHasMore(true);
        handleSearch(searchTerm, 1, false);
      } else {
        dispatch(clearSearchResults());
        setSearchPage(1);
        setHasMore(true);
      }
    }, 300);

    return () => clearTimeout(handler);
  }, [searchTerm, handleSearch, dispatch]);

  // 5. Infinite Scroll Logic
  useEffect(() => {
    const listElement = tokenListRef.current;
    if (!listElement || !isOpen) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = listElement;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 200;
      if (
        isNearBottom &&
        hasMore &&
        !isLoadingRef.current &&
        searchTerm.trim()
      ) {
        const nextPage = searchPage + 1;
        setSearchPage(nextPage);
        handleSearch(searchTerm, nextPage, true);
      }
    };

    listElement.addEventListener("scroll", handleScroll);
    return () => listElement.removeEventListener("scroll", handleScroll);
  }, [isOpen, hasMore, searchPage, searchTerm, handleSearch]);

  const handleSelectToken = (tokenId: string) => {
    setSelectedIds((prev) =>
      prev.includes(tokenId) ? prev.filter((id) => id !== tokenId) : [tokenId]
    );
  };

  const handleAddToWatchlist = () => {
    const tokenId = selectedIds[0];
    if (!tokenId) return;

    const allTokens = [...trendingTokens, ...reduxSearchResults];
    const tokenData = allTokens.find((t) => t.id === tokenId);

    if (tokenData) {
      dispatch(
        addToken({
          id: tokenData.id,
          name: tokenData.name,
          symbol: tokenData.symbol,
          logoUrl: tokenData.large,
        })
      );

      // Reset and close modal
      setSearchTerm("");
      setSelectedIds([]);
      dispatch(clearSearchResults());
      onClose();
    }
  };
  if (!isOpen) return null;

  const displayList = searchTerm.trim() ? reduxSearchResults : trendingTokens;
  const finalDisplayList = displayList.filter(
    (t) => !watchlistIds.includes(t.id)
  );

  const isButtonEnabled = selectedIds.length > 0;
  const isFirstLoadLoading =
    isLoadingTrending && !searchTerm.trim() && trendingTokens.length === 0;
  const showInitialSearchLoader =
    isSearching && searchPage === 1 && searchTerm.trim();

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <input
          type="text"
          placeholder="Search tokens (e.g., ETH, SOL)..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
          autoFocus
        />

        <div className="token-list" ref={tokenListRef}>
          <h3>{searchTerm.trim() ? "Search Results" : "Trending"}</h3>

          {(isFirstLoadLoading || showInitialSearchLoader) && (
            <div className="loader-container">
              <div className="loader"></div>
            </div>
          )}

          {!isFirstLoadLoading &&
            !showInitialSearchLoader &&
            finalDisplayList.length === 0 && (
              <p className="empty-state">
                {searchTerm.trim()
                  ? "No tokens found."
                  : "No trending tokens available."}
              </p>
            )}

          {!isFirstLoadLoading &&
            !showInitialSearchLoader &&
            finalDisplayList.map((token) => (
              <TokenRow
                key={token.id}
                token={token}
                isSelected={selectedIds.includes(token.id)}
                onSelect={handleSelectToken}
              />
            ))}

          {isSearching && searchPage > 1 && !isFirstLoadLoading && (
            <div className="loader-container">
              <div className="loader"></div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button
            onClick={handleAddToWatchlist}
            disabled={!isButtonEnabled}
            className="add-button"
          >
            Add to Watchlist
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddTokenModal;

const TokenRow: React.FC<{
  token: SearchToken;
  isSelected: boolean;
  onSelect: (id: string) => void;
}> = ({ token, isSelected, onSelect }) => {
  return (
    <div
      className={`token-list-row ${isSelected ? "selected" : ""}`}
      onClick={() => onSelect(token.id)}
    >
      <div className="token-info-section">
        <img src={token.large} alt={token.name} className="token-logo" />
        <div className="token-name-symbol">
          <span className="token-name">{token.name}</span>
          <span className="token-symbol">({token.symbol.toUpperCase()})</span>
        </div>
      </div>

      <div className="selection-radio">
        <input
          type="radio"
          checked={isSelected}
          onChange={() => onSelect(token.id)}
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    </div>
  );
};
