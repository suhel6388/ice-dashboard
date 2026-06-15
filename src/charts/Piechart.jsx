import React, { useState } from 'react';
import { Tooltip, PieChart, Pie, Cell, Sector, ResponsiveContainer } from 'recharts';

const COLORS = [
  "#3B82F6", "#EF4444", "#FACC15", "#10B981",
  "#8B5CF6", "#F97316", "#06B6D4",
];

const data = [
  { st_name: 'Suhel', amount: 500 },
  { st_name: 'Mizan Khan', amount: 1000 },
  { st_name: 'Shubham Singh', amount: 2000 },
];

const CustomTooltipPie = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const { name, value } = payload[0];
    return (
      <div style={{
        background: "#1a1a2e",
        border: "1px solid #FFA500",
        borderRadius: 8,
        padding: "8px 14px",
        fontSize: 13,
        color: "#fff",
      }}>
        <p style={{ margin: 0, fontWeight: 600, color: "#FFA500" }}>{name}</p>
        <p style={{ margin: "4px 0 0", color: "#fff" }}>
          Value: <strong>{Number(value).toLocaleString()}</strong>
        </p>
      </div>
    );
  }
  return null;
};

const Piechart = ({
  height = 300,
  outerRadius = 100,
  innerRadius = 40,
  data_is = data,
  data_key = "amount",
  name_key = "st_name"
}) => {
  const [activeIndex, setActiveIndex] = useState(null);

  if (!data_is || data_is.length === 0) {
    return (
      <div style={{ width: '100%', height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', fontSize: 13 }}>
        No data available
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height, minHeight: height }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data_is}
            cx="50%"
            cy="50%"
            outerRadius={outerRadius}
            innerRadius={innerRadius}
            dataKey={data_key}
            nameKey={name_key}
            stroke="none"
            label
            activeIndex={activeIndex}
            activeShape={({ outerRadius: r = 0, ...props }) => (
              <Sector {...props} outerRadius={r + 8} />
            )}
            onMouseEnter={(_, index) => setActiveIndex(index)}
            onMouseLeave={() => setActiveIndex(null)}
          >
            {data_is.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltipPie />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default Piechart;