import React from "react";
import { usePortfolioCalculations } from "../hooks/usePortfolioCalculations";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

const PortfolioTotal: React.FC = () => {
  const { totalValue, lastUpdated, breakdown, isReady } =
    usePortfolioCalculations();

  const formattedTotal = totalValue.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const shouldShowChart = totalValue > 0;

  return (
    <div className="portfolio-total-card">
      <div className="total-value-section">
        <p className="card-title">Portfolio Total</p>
        <h1 className="total-value-amount">{formattedTotal}</h1>

        {isReady && (
          <small className="last-updated">Last updated: {lastUpdated}</small>
        )}
      </div>

      {shouldShowChart && (
        <div className="chart-breakdown-section">
          <div className="donut-chart-wrapper">
            <p className="card-title-chart">Portfolio Total</p>
            <div className="chart-controller">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={breakdown}
                    dataKey="value"
                    nameKey="symbol"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    isAnimationActive={false}
                  >
                    {breakdown.map((entry, index) => (
                      <Cell
                        key={`cell-${entry.id || index}`}
                        fill={entry.color}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Breakdown List */}
          <div className="breakdown-list">
            {breakdown.map((item) => (
              <div key={item.id} className="breakdown-item">
                <span className="token-info" style={{ color: item.color }}>
                  {item.name} ({item.symbol})
                </span>

                <span className="percentage-info">
                  {item.percentage.toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PortfolioTotal;
