import React from "react";
import { LineChart, Line, ResponsiveContainer } from "recharts";

interface SparklineProps {
  data: number[];
  isPositive: boolean;
}

const SparklineChart: React.FC<SparklineProps> = ({ data, isPositive }) => {
  const chartData = data.map((price, index) => ({
    price: price,
    index: index,
  }));

  const lineColor = isPositive ? "#4caf50" : "#f44336";

  return (
    <ResponsiveContainer width="100%" height={40}>
      <LineChart
        data={chartData}
        margin={{ top: 5, right: 0, left: 0, bottom: 5 }}
      >
        <Line
          type="monotone"
          dataKey="price"
          stroke={lineColor}
          strokeWidth={1.5}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default SparklineChart;
