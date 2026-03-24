import React, { useEffect, useState } from 'react';
import GovLayout from '../components/layout/GovLayout';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Crosshair } from 'lucide-react';
import { Link } from 'react-router-dom';

const GovDashboard = ({ logoutUser, user }) => {
  const [data, setData] = useState(null);
  const [sosAlerts, setSosAlerts] = useState([]);
  const [reports, setReports] = useState([]);
  const [officers, setOfficers] = useState([]);

  const fetchData = () => {
    axios.get('/api/gov/portal').then(res => setData(res.data)).catch(console.error);
    axios.get('/api/sos-alerts').then(res => setSosAlerts(res.data)).catch(console.error);
    axios.get('/api/gov/reports').then(res => setReports(res.data)).catch(console.error);
    axios.get('/api/officers').then(res => setOfficers(res.data)).catch(console.error);
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleResolveSOS = async (id) => {
    try {
      await axios.post(`/api/resolve-sos/${id}`);
      fetchData();
    } catch (err) { alert("Failed to resolve SOS."); }
  };

  const handleAssign = async (reportId, officerUsername) => {
    try {
      await axios.post('/api/assign-report', { report_id: reportId, officer: officerUsername });
      fetchData();
    } catch (err) { alert("Assignment Failed"); }
  };

  const handleResolveReport = async (id) => {
    axios.get(`/api/verify/${id}`).then(() => fetchData()).catch(console.error);
  };

  const escalatedReports = reports.filter(r => r.status === 'Escalated');

  return (
    <GovLayout logoutUser={logoutUser} user={user}>
      {/* Background Drone Video Map */}
      <div className="fixed inset-0 z-0 opacity-[0.85] pointer-events-none overflow-hidden mix-blend-screen bg-[#050b15]">
        <video 
          autoPlay 
          muted 
          loop 
          playsInline 
          className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-screen"
        >
          <source src="/static/assets/3.1.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[#050b15]/70 z-10 pointer-events-none"></div>
      </div>

      <div className="relative z-10 px-8 py-10 h-screen overflow-y-auto custom-scrollbar">
        <div className="mb-10 mt-2">
          <div className="inline-flex items-center gap-2 mb-2 bg-[#050b15]/80 backdrop-blur-md px-3 py-1 rounded-[4px] border border-[#00e6ff]/30 text-[#00e6ff] text-[10px] uppercase font-bold tracking-[2px] shadow-[0_0_10px_rgba(0,230,255,0.2)]">
            <div className="w-2 h-2 rounded-full bg-[#00e6ff] animate-pulse"></div>
            System Online // Surveillance Active
          </div>
          <h1 className="text-[3rem] font-bold text-[#e0faff] tracking-[4px] uppercase m-0 leading-[1.1] glitched-text" style={{ textShadow: '0 0 10px rgba(0,230,255,0.3)' }}>
            Command Center
          </h1>
        </div>

        {data ? (
          <motion.div 
            initial="initial" animate="animate" 
            variants={{ animate: { transition: { staggerChildren: 0.1 } } }}
            className="flex flex-col gap-6"
          >
            <h2 className="text-[#00e6ff] tracking-[2px] font-light text-[1.2rem] mb-2 uppercase flex items-center gap-2">
              <span className="w-4 h-[1px] bg-[#00e6ff]"></span> Crime Analytics Overview
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-4">
              {[ 
                { title: 'TOTAL REPORTS', value: data.total, color: '#e0faff' },
                { title: 'PENDING REPORTS', value: data.pending, color: '#ff9d00' },
                { title: 'VERIFIED CRIMES', value: data.verified, color: '#00ff9d' },
                { title: 'REJECTED REPORTS', value: data.rejected, color: '#ff3b3b' }
              ].map((stat, i) => (
                <motion.div 
                  key={i} 
                  variants={{ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } }}
                  className="bg-[#050b15]/70 backdrop-blur-[15px] border border-[#00e6ff]/20 rounded-xl p-5 flex flex-col items-center justify-center relative overflow-hidden group shadow-[0_8px_32px_rgba(0,0,0,0.5),inset_0_0_15px_rgba(0,230,255,0.05)] transition-transform hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(0,0,0,0.6),inset_0_0_20px_rgba(0,230,255,0.1)]"
                >
                  <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#00e6ff]/70 to-transparent"></div>
                  <h3 className="text-[12px] text-[#5c7080] font-bold tracking-[2px] m-0 mb-3 text-center">{stat.title}</h3>
                  <div className="text-[2.8rem] font-bold leading-none tracking-[2px] text-center" style={{ color: stat.color, textShadow: `0 0 20px ${stat.color}60` }}>
                    {stat.value}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* 🚨 ACTIVE SOS ALERTS */}
            {sosAlerts.length > 0 && (
              <div className="mb-6">
                <h2 className="text-red-500 tracking-[3px] font-black text-[1.1rem] mb-6 uppercase flex items-center gap-3">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                  </span>
                  Active SOS Alerts
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {sosAlerts.map((sos) => (
                    <motion.div 
                      key={sos.id} 
                      initial={{ opacity: 0, scale: 0.95 }} 
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-red-500/5 backdrop-blur-xl border border-red-500/30 rounded-2xl p-6 relative overflow-hidden group shadow-[0_0_40px_rgba(239,68,68,0.1)]"
                    >
                      <div className="absolute top-0 right-0 p-2">
                        <span className={`px-3 py-1 rounded-full text-[9px] font-black tracking-widest uppercase border ${sos.alert_type === 'execute' ? 'bg-red-600 text-white border-red-400 shadow-[0_0_15px_rgba(220,38,38,0.5)]' : 'bg-amber-500/20 text-amber-500 border-amber-500/30'}`}>
                          {sos.alert_type}
                        </span>
                      </div>
                      
                      <div className="flex flex-col gap-4">
                        <div>
                          <p className="text-[10px] text-white/30 uppercase font-black tracking-widest mb-1">Reporter</p>
                          <h4 className="text-lg font-black text-white uppercase">{sos.reporter_name || 'Anonymous Operative'}</h4>
                        </div>
                        
                        <div>
                          <p className="text-[10px] text-white/30 uppercase font-black tracking-widest mb-1">Location Context</p>
                          <p className="text-sm font-bold text-red-400">{sos.location_name || `GPS: ${sos.latitude.toFixed(4)}, ${sos.longitude.toFixed(4)}`}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                          <div className="space-y-1">
                            <p className="text-[9px] text-white/20 uppercase font-bold tracking-widest">Coordinates</p>
                            <p className="text-[11px] font-mono text-white/60">{sos.latitude.toFixed(4)}, {sos.longitude.toFixed(4)}</p>
                          </div>
                          <div className="flex flex-col justify-end">
                            <button 
                              onClick={() => handleResolveSOS(sos.id)}
                              className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white text-[10px] font-black py-2 rounded-lg transition-all tracking-widest uppercase"
                            >
                              Resolve
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* ESCALATION COMMAND CENTER */}
            {escalatedReports.length > 0 && (
              <div className="mb-6">
                <h2 className="text-[#ff9d00] tracking-[3px] font-black text-[1.1rem] mb-6 uppercase flex items-center gap-3">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff9d00] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-[#ff9d00]"></span>
                  </span>
                  Escalation Command Center
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {escalatedReports.map((r, i) => (
                    <motion.div 
                      key={r.id || i}
                      initial={{ opacity: 0, scale: 0.95 }} 
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-[#ff9d00]/5 backdrop-blur-xl border border-[#ff9d00]/30 rounded-2xl p-6 relative overflow-hidden group shadow-[0_0_40px_rgba(255,157,0,0.1)]"
                    >
                      <div className="flex flex-col gap-4">
                        <div>
                          <p className="text-[10px] text-white/30 uppercase font-black tracking-widest mb-1">Crime Profile</p>
                          <h4 className="text-lg font-black text-white uppercase">{r.crime_type}</h4>
                        </div>
                        
                        <div>
                          <p className="text-[10px] text-white/30 uppercase font-black tracking-widest mb-1">Timeline</p>
                          <p className="text-xs font-bold text-[#ff9d00]">T+1 OVERDUE ({r.timestamp})</p>
                        </div>
                        
                        <div>
                          <p className="text-[10px] text-white/30 uppercase font-black tracking-widest mb-1">Assigned Unit</p>
                          <p className="text-sm font-bold text-[#5c7080]">{r.assigned_officer || 'UNASSIGNED'}</p>
                        </div>

                        <div className="flex gap-2 pt-4 border-t border-white/5">
                          <select 
                            className="flex-1 bg-white/5 border border-white/10 text-white text-[10px] uppercase font-black px-2 py-2 rounded-lg cursor-pointer focus:outline-none focus:border-[#ff9d00]/50"
                            onChange={(e) => { 
                               if(e.target.value) handleAssign(r.id, e.target.value); 
                               e.target.value = '';
                            }}
                            defaultValue=""
                          >
                            <option value="" disabled className="bg-[#050b15]">REASSIGN</option>
                            {officers.map(o => (
                              <option key={o.username} value={o.username} className="bg-[#050b15]">
                                {o.badge_number} - {o.full_name}
                              </option>
                            ))}
                          </select>
                          <button 
                            onClick={() => handleResolveReport(r.id)}
                            className="bg-[#00ff9d]/10 hover:bg-[#00ff9d]/20 border border-[#00ff9d]/30 text-[#00ff9d] text-[10px] font-black px-4 py-2 rounded-lg transition-all tracking-widest uppercase cursor-pointer"
                          >
                            RESOLVE
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <motion.div variants={{ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } }} className="lg:col-span-2 bg-[#050b15]/70 backdrop-blur-[15px] border border-[#00e6ff]/20 rounded-xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.5)] relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-[#00e6ff]/50 via-transparent to-transparent"></div>
                <h4 className="text-[#00e6ff] tracking-[2px] font-bold text-[14px] mb-5 uppercase">Recent Public Alerts</h4>
                {data.recent_public_reports && data.recent_public_reports.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse whitespace-nowrap">
                      <thead>
                        <tr className="border-b border-[#00e6ff]/20">
                          <th className="pb-3 px-2 text-[12px] text-[#5c7080] font-bold tracking-[2px] uppercase">Type</th>
                          <th className="pb-3 px-2 text-[12px] text-[#5c7080] font-bold tracking-[2px] uppercase">Severity</th>
                          <th className="pb-3 px-2 text-[12px] text-[#5c7080] font-bold tracking-[2px] uppercase">Time</th>
                          <th className="pb-3 px-2 text-[12px] text-[#5c7080] font-bold tracking-[2px] uppercase text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.recent_public_reports.map((r, i) => (
                          <tr key={r.id || i} className={`border-b border-white/5 transition-colors ${r.crime_type === 'Emergency SOS' ? 'bg-red-500/10' : 'hover:bg-white/5'}`}>
                            <td className="py-3 px-2">
                              <div className="flex items-center gap-2">
                                {r.crime_type === 'Emergency SOS' && <div className="w-2 h-2 rounded-full bg-red animate-ping shrink-0" />}
                                <span className={`text-[15px] font-bold ${r.crime_type === 'Emergency SOS' ? 'text-red drop-shadow-[0_0_10px_rgba(255,59,59,0.5)]' : 'text-[#00e6ff] drop-shadow-[0_0_8px_rgba(0,230,255,0.4)]'}`}>
                                  {r.crime_type}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-2">
                              {r.crime_type === 'Emergency SOS' ? (
                                <span className="px-2 py-1 rounded-[4px] text-[10px] font-black tracking-[1.5px] uppercase border border-red text-red bg-red/20 shadow-[0_0_15px_rgba(255,59,59,0.3)]">
                                  URGENT
                                </span>
                              ) : (
                                <span className={`px-2 py-1 rounded-[4px] text-[10px] font-bold tracking-[1px] uppercase border ${
                                  r.severity > 3 ? 'border-[#ff3b3b]/70 text-[#ff3b3b] bg-[#ff3b3b]/10' :
                                  r.severity > 1 ? 'border-[#ff9d00]/70 text-[#ff9d00] bg-[#ff9d00]/10' :
                                  'border-[#00e6ff]/70 text-[#00e6ff] bg-[#00e6ff]/10'
                                }`}>
                                  Level {r.severity}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-2 text-[#5c7080] text-[14px] font-medium">{r.timestamp}</td>
                            <td className="py-3 px-2 text-right">
                              <Link 
                                to={`/dashboard/government/heatmap?lat=${r.latitude}&lng=${r.longitude}`}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#00e6ff]/50 text-[#00e6ff] hover:bg-[#00e6ff] hover:text-[#050b15] hover:shadow-[0_0_15px_#00e6ff] transition-all no-underline text-[11px] font-bold tracking-[1px] uppercase rounded-[4px]"
                              >
                                <Crosshair size={13}/> Locate
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-[#5c7080] text-sm">No recent unverified public reports.</p>
                )}
              </motion.div>
              
              <motion.div variants={{ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } }} className="bg-[#050b15]/70 backdrop-blur-[15px] border border-[#00e6ff]/20 rounded-xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.5)] relative overflow-hidden">
                <div className="absolute top-0 right-0 w-full h-[1px] bg-gradient-to-l from-[#00e6ff]/50 via-transparent to-transparent"></div>
                <h4 className="text-[#00e6ff] tracking-[2px] font-bold text-[14px] mb-5 uppercase">Alert Status</h4>
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-[#050b15] border border-white/5">
                    <span className="text-[#5c7080] text-[12px] font-bold tracking-[1px]">SYSTEM STATUS</span>
                    <span className="text-[#00ff9d] text-[12px] font-bold tracking-[1px] drop-shadow-[0_0_8px_rgba(0,255,157,0.5)]">OPTIMAL</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-[#050b15] border border-white/5">
                    <span className="text-[#5c7080] text-[12px] font-bold tracking-[1px]">DRONE NETWORK</span>
                    <span className="text-[#00e6ff] text-[12px] font-bold tracking-[1px] drop-shadow-[0_0_8px_rgba(0,230,255,0.5)]">DEPLOYED (12)</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-[#050b15] border border-white/5">
                    <span className="text-[#5c7080] text-[12px] font-bold tracking-[1px]">DATA INTEGRITY</span>
                    <span className="text-[#00ff9d] text-[12px] font-bold tracking-[1px]">SYNCED</span>
                  </div>
                </div>
              </motion.div>

              {/* OFFICER PERFORMANCE PANEL */}
              <motion.div variants={{ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } }} className="lg:col-span-3 bg-[#050b15]/70 backdrop-blur-[15px] border border-[#00e6ff]/20 rounded-xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.5)] relative overflow-hidden mt-6">
                <div className="absolute top-0 right-0 w-full h-[1px] bg-gradient-to-l from-[#00e6ff]/50 via-transparent to-transparent"></div>
                <h4 className="text-[#00e6ff] tracking-[2px] font-bold text-[14px] mb-5 uppercase">Field Officer Overview</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {officers.map(o => (
                     <div key={o.username} className="p-4 bg-white/5 border border-white/10 rounded-xl flex flex-col gap-3">
                       <div className="flex justify-between items-start">
                         <div>
                           <div className="text-[12px] font-black uppercase text-white tracking-widest leading-none mb-1">{o.full_name}</div>
                           <div className="text-[9px] font-bold uppercase text-white/40 tracking-widest leading-none">{o.badge_number} | {o.department}</div>
                         </div>
                         <div className={`text-[10px] px-2 py-0.5 rounded font-black border ${
                           o.response_rate >= 90 ? 'bg-[#00ff9d]/10 text-[#00ff9d] border-[#00ff9d]/30' :
                           o.response_rate >= 70 ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30' :
                           'bg-red-500/10 text-red-500 border-red-500/30'
                         }`}>
                           {o.response_rate}% RT
                         </div>
                       </div>
                       <div className="flex gap-2 pt-2 border-t border-white/5">
                         <div className="flex-1 text-center">
                           <div className="text-lg font-black text-white/80">{o.total_assigned}</div>
                           <div className="text-[8px] font-bold text-white/30 tracking-[1px] uppercase mt-0.5">Assigned</div>
                         </div>
                         <div className="w-[1px] bg-white/5"></div>
                         <div className="flex-1 text-center">
                           <div className="text-lg font-black text-[#00e6ff]">{o.verified}</div>
                           <div className="text-[8px] font-bold text-white/30 tracking-[1px] uppercase mt-0.5">Verified</div>
                         </div>
                       </div>
                     </div>
                  ))}
                  {officers.length === 0 && (
                    <div className="col-span-4 p-8 text-center text-[10px] font-black text-white/30 uppercase tracking-[2px]">
                      NO FIELD OFFICERS REGISTERED
                    </div>
                  )}
                </div>
              </motion.div>

            </div>
          </motion.div>
        ) : (
          <div className="text-[#00e6ff] px-4 py-8 flex flex-col items-center justify-center gap-4 h-[400px]">
            <div className="w-8 h-8 rounded-full border-t-2 border-[#00e6ff] animate-spin"></div>
            <div className="tracking-[2px] text-[14px]">ESTABLISHING SECURE CONNECTION...</div>
          </div>
        )}
      </div>
    </GovLayout>
  );
};

export default GovDashboard;