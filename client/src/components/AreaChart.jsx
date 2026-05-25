import React from 'react';
import { 
  AreaChart as RechartsAreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

const AreaChart = ({ data = [] }) => {
  if (!data || data.length === 0) {
    return (
      <div className="h-full flex items-center justify-center flex-col text-slate-400 p-6 select-none">
        <span className="text-3xl mb-2">📈</span>
        <p className="text-xs font-bold uppercase tracking-wider">No Volume Data</p>
        <p className="text-[10px] text-slate-400 mt-1">Connect your Gmail to view timeline counts.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsAreaChart
          data={data}
          margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis 
            dataKey="day" 
            tick={{ fontSize: 9, fill: '#94a3b8', fontWeight: 'bold' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis 
            tick={{ fontSize: 9, fill: '#94a3b8', fontWeight: 'bold' }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(15, 23, 42, 0.95)',
              border: 'none',
              borderRadius: '8px',
              fontSize: '11px',
              color: '#fff',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
            }}
            labelStyle={{ fontWeight: 'bold', color: '#94a3b8', marginBottom: '4px' }}
            itemStyle={{ color: '#fff', fontWeight: 'bold' }}
            formatter={(value) => [`${value} Mails`, 'Volume']}
            labelFormatter={(label, items) => {
              if (items && items[0]) {
                return `Date: ${items[0].payload.date}`;
              }
              return label;
            }}
          />
          <Area
            type="monotone"
            dataKey="count"
            stroke="#6366f1"
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorCount)"
          />
        </RechartsAreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AreaChart;
