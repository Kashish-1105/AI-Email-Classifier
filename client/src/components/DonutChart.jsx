import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = [
  '#3b82f6', // Registration Links: Blue
  '#10b981', // Offer Letters: Emerald
  '#8b5cf6', // Assessments: Purple
  '#ef4444', // Deadline: Rose
  '#f59e0b', // Login: Amber
  '#06b6d4', // Promotional: Cyan
  '#6366f1', // Social: Indigo
  '#64748b'  // Spam: Slate
];

const DonutChart = ({ byCategory = {} }) => {
  // Convert object to recharts-compatible data structure
  const data = Object.keys(byCategory)
    .map(key => ({
      name: key,
      value: byCategory[key] || 0
    }))
    .filter(item => item.value > 0); // Only chart categories that have emails

  if (data.length === 0) {
    return (
      <div className="h-full flex items-center justify-center flex-col text-slate-400 p-6 select-none">
        <span className="text-3xl mb-2">📊</span>
        <p className="text-xs font-bold uppercase tracking-wider">No Data Available</p>
        <p className="text-[10px] text-slate-400 mt-1">Sync your inbox to populate analysis charts.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col justify-between">
      <div className="flex-1 min-h-[180px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={75}
              paddingAngle={4}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[index % COLORS.length]} 
                  style={{ filter: 'drop-shadow(0px 2px 4px rgba(0, 0, 0, 0.04))' }}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                border: 'none',
                borderRadius: '8px',
                fontSize: '11px',
                color: '#fff',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
              }}
              itemStyle={{ color: '#fff', fontWeight: 'bold' }}
              formatter={(value) => [`${value} Mails`, 'Count']}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend Block */}
      <div className="grid grid-cols-2 gap-2 mt-4 px-2 border-t border-slate-100 pt-3">
        {data.map((entry, index) => (
          <div key={entry.name} className="flex items-center gap-1.5 min-w-0 select-none">
            <span 
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: COLORS[index % COLORS.length] }}
            />
            <span className="text-[10px] font-bold text-slate-600 truncate uppercase tracking-tight">
              {entry.name}
            </span>
            <span className="text-[10px] font-black text-slate-400 ml-auto">
              {entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DonutChart;
