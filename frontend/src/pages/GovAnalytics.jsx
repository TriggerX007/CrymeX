import React, { useEffect, useState } from 'react';
import GovLayout from '../components/layout/GovLayout';
import axios from 'axios';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#00e6ff', '#ff3b3b', '#ff9d00', '#00ff9d', '#a855f7'];

const GovAnalytics = ({ logoutUser, user }) => {
  const [data, setData] = useState(null);

  useEffect(() => {
    axios.get('/api/gov/analytics').then(r => setData(r.data)).catch(console.error);
  }, []);

  if (!data) {
    return (
      <GovLayout logoutUser={logoutUser} user={user}>
        <div className="flex items-center justify-center h-screen bg-[#050b15]">
          <div className="text-[#00e6ff] flex flex-col items-center gap-4">
            <div className="w-8 h-8 rounded-full border-t-2 border-[#00e6ff] animate-spin"></div>
            <div className="tracking-[2px] text-sm">LOADING ANALYTICS...</div>
          </div>
        </div>
      </GovLayout>
    );
  }

  const crimeDistData = data.crime_types.map((t, i) => ({ name: t, value: data.crime_counts[i] }));
  const monthlyData = data.monthly_labels.map((m, i) => ({ month: m, count: data.monthly_counts[i] }));

  return (
    <GovLayout logoutUser={logoutUser} user={user}>
      <div className="min-h-screen bg-[#050b15] px-6 md:px-10 py-8 overflow-y-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold tracking-[3px] uppercase mb-1" style={{ textShadow: '0 0 10px rgba(0,230,255,0.3)' }}>
            Analytics Engine
          </h1>
          <p className="text-[#5c7080] text-sm tracking-[1px] mb-8">Advanced crime pattern analysis</p>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            {[
              { title: 'VERIFIED CASES', value: data.total_verified, color: '#00ff9d' },
              { title: 'PENDING REVIEW', value: data.pending_reports, color: '#ff9d00' },
              { title: 'HIGHEST CLUSTER', value: data.highest_crime_count, color: '#ff3b3b' },
              { title: 'THIS MONTH', value: data.current_month_crimes, color: '#00e6ff' },
            ].map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-[#050b15]/70 backdrop-blur-[15px] border border-[#00e6ff]/20 rounded-xl p-5 text-center relative overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.5)] hover:-translate-y-1 transition-transform"
              >
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#00e6ff]/50 to-transparent"></div>
                <div className="text-[11px] text-[#5c7080] font-bold tracking-[2px] mb-2">{s.title}</div>
                <div className="text-[2.5rem] font-bold" style={{ color: s.color, textShadow: `0 0 20px ${s.color}60` }}>{s.value}</div>
              </motion.div>
            ))}
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Crime Distribution */}
            <div className="bg-[#050b15]/70 backdrop-blur-[15px] border border-[#00e6ff]/20 rounded-xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.5)] relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-[#00e6ff]/50 via-transparent to-transparent"></div>
              <h3 className="text-[#00e6ff] tracking-[2px] font-bold text-[13px] mb-6 uppercase">Crime Type Distribution</h3>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={crimeDistData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value">
                    {crimeDistData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="transparent" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#050b15', border: '1px solid rgba(0,230,255,0.3)', borderRadius: '8px', color: '#e0faff', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-3 mt-4 justify-center">
                {crimeDistData.map((d, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-xs">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }}></div>
                    <span className="text-[#e0faff]">{d.name}</span>
                    <span className="text-[#5c7080]">({d.value})</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Monthly Trend */}
            <div className="bg-[#050b15]/70 backdrop-blur-[15px] border border-[#00e6ff]/20 rounded-xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.5)] relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#00e6ff]/50 to-transparent"></div>
              <h3 className="text-[#00e6ff] tracking-[2px] font-bold text-[13px] mb-6 uppercase">Monthly Crime Trend</h3>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,230,255,0.1)" />
                  <XAxis dataKey="month" stroke="#5c7080" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#5c7080" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ background: '#050b15', border: '1px solid rgba(0,230,255,0.3)', borderRadius: '8px', color: '#e0faff', fontSize: '12px' }}
                  />
                  <Line type="monotone" dataKey="count" stroke="#00e6ff" strokeWidth={2} dot={{ fill: '#00e6ff', strokeWidth: 2 }} activeDot={{ r: 6, fill: '#00e6ff', stroke: '#050b15', strokeWidth: 2 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Affected Areas Table */}
          <div className="bg-[#050b15]/70 backdrop-blur-[15px] border border-[#00e6ff]/20 rounded-xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.5)] relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#00e6ff]/50 to-transparent"></div>
            <h3 className="text-[#00e6ff] tracking-[2px] font-bold text-[13px] mb-5 uppercase">Most Affected Areas</h3>
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#00e6ff]/20">
                  <th className="pb-3 text-[11px] text-[#5c7080] font-bold tracking-[2px] uppercase">Zone</th>
                  <th className="pb-3 text-[11px] text-[#5c7080] font-bold tracking-[2px] uppercase text-right">Incidents</th>
                </tr>
              </thead>
              <tbody>
                {data.affected_areas.map((a, i) => (
                  <tr key={i} className="border-b border-white/5">
                    <td className="py-3 text-[#e0faff] text-sm font-medium">{a.name}</td>
                    <td className="py-3 text-right">
                      <span className="text-[#ff3b3b] font-bold text-lg" style={{ textShadow: '0 0 10px rgba(255,59,59,0.4)' }}>{a.count}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </GovLayout>
  );
};

export default GovAnalytics;