import React from 'react';
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis, ResponsiveContainer } from 'recharts';

const CustomTooltipBar = ({ active, payload, label, barLabel = 'Value' }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: "#1a1a2e",
        border: "1px solid #FFA500",
        borderRadius: 8,
        padding: "8px 14px",
        fontSize: 13,
        color: "#fff",
      }}>
        <p style={{ margin: 0, fontWeight: 600, color: "#FFA500" }}>{label}</p>
        <p style={{ margin: "4px 0 0", color: "#fff" }}>
          {barLabel}: <strong>{Number(payload[0].value).toLocaleString()}</strong>
        </p>
      </div>
    );
  }
  return null;
};

const data = [
  { st_name: 'Suhel', amount: 500 },
  { st_name: 'Mizan Khan', amount: 1000 },
  { st_name: 'Shubham Singh', amount: 2000 },
  { st_name: 'Aman', amount: 1200 },
  { st_name: 'Rahul', amount: 800 },
  { st_name: 'Zaid', amount: 1500 },
  { st_name: 'Imran', amount: 950 },
];

const Barchart = ({
  data_is = data,
  height = 250,
  Xdata = 'st_name',
  barData = 'amount',
  fill = 'orange',
  barLabel = 'Amount',
}) => {
  const margin = {
    top: 10,
    right: 30,
    left: 0,
    bottom: 5,
  };

  return (
    <div style={{ width: '100%', height, minHeight: height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data_is} margin={margin}>
          <XAxis
            dataKey={Xdata}
            tick={{ fontSize: 12, fill: "#999" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            stroke="black"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#999" }}
          />
          <Tooltip
            content={<CustomTooltipBar barLabel={barLabel} />}
            cursor={{ fill: "rgba(255,165,0,0.08)" }}
          />
          <CartesianGrid
            strokeDasharray="4 4"
            stroke="#f0ede8"
            vertical={false}
          />
          <Bar
            dataKey={barData}
            fill={fill}
            barSize={30}
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default Barchart;