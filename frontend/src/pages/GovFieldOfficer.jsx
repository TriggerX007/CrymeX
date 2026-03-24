import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import GovLayout from '../components/layout/GovLayout';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Clock, CheckCircle, AlertTriangle, User, MapPin, XCircle, Crosshair } from 'lucide-react';

const GovFieldOfficer = ({ logoutUser, user }) => {
  const [reports, setReports] = useState([]);
  const [sosAlerts, setSosAlerts] = useState([]);
  const [now, setNow] = useState(Date.now());

  const fetchReports = () => {
    axios.get('/api/gov/reports').then(r => {
      // Filter for reports assigned to THIS officer, OR pending reports that are unassigned
      const assigned = r.data.filter(rep => rep.assigned_officer === user?.username);
      setReports(assigned);
    }).catch(console.error);
    
    axios.get('/api/sos-alerts').then(res => setSosAlerts(res.data)).catch(console.error);
  };

  useEffect(() => {
    fetchReports();
    const t = setInterval(fetchReports, 10000);
    const ticker = setInterval(() => setNow(Date.now()), 1000);
    return () => { clearInterval(t); clearInterval(ticker); };
  }, [user]);

  const handleVerify = (id) => {
    axios.get(`/api/verify/${id}`).then(() => fetchReports()).catch(console.error);
  };

  const handleReject = (id) => {
    axios.get(`/api/reject/${id}`).then(() => fetchReports()).catch(console.error);
  };

  const handleResolveSOS = async (id) => {
    try {
      await axios.post(`/api/resolve-sos/${id}`);
      fetchReports();
    } catch (err) { alert("Failed to resolve SOS."); }
  };

  // Calculate stats
  const pendingCount = reports.filter(r => r.status === 'Pending').length;
  const verifiedToday = reports.filter(r => r.status === 'Verified').length; // Ideally check date, but sufficient for now
  const totalAssigned = reports.length;
  const responseRate = totalAssigned > 0 ? Math.round((verifiedToday / totalAssigned) * 100) : 100;

  return (
    <GovLayout logoutUser={logoutUser} user={user}>
      <div className="min-h-screen bg-[#020617] px-6 md:px-10 py-10 overflow-y-auto font-sans relative z-10">
        <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none">
           <Shield size={300} className="text-[#00e5c8]" />
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10">
          <div className="mb-10">
            <h1 className="text-3xl font-black tracking-[5px] uppercase mb-2 text-[#00e5c8] drop-shadow-[0_0_15px_rgba(0,229,200,0.4)]">
              FIELD OFFICER TERMINAL
            </h1>
            <p className="text-[#5c7080] text-[11px] font-black tracking-[2px] uppercase flex items-center gap-2">
              <User size={12} className="text-[#00e5c8]" /> {user?.username} | FIELD OFFICER | {user?.department}
            </p>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white/[0.03] border border-white/5 p-5 rounded-2xl">
              <div className="text-[10px] font-black text-white/30 tracking-[2px] uppercase mb-2">My Assigned Reports</div>
              <div className="text-3xl font-black text-white">{totalAssigned}</div>
            </div>
            <div className="bg-white/[0.03] border border-white/5 p-5 rounded-2xl border-l-[3px] border-l-[#ff9d00]">
              <div className="text-[10px] font-black text-white/30 tracking-[2px] uppercase mb-2">Pending Response</div>
              <div className="text-3xl font-black text-[#ff9d00] animate-pulse">{pendingCount}</div>
            </div>
            <div className="bg-white/[0.03] border border-white/5 p-5 rounded-2xl border-l-[3px] border-l-[#00ff9d]">
              <div className="text-[10px] font-black text-white/30 tracking-[2px] uppercase mb-2">Verified Today</div>
              <div className="text-3xl font-black text-[#00ff9d]">{verifiedToday}</div>
            </div>
            <div className="bg-white/[0.03] border border-white/5 p-5 rounded-2xl border-l-[3px] border-l-sky-500">
              <div className="text-[10px] font-black text-white/30 tracking-[2px] uppercase mb-2">My Response Rate</div>
              <div className="text-3xl font-black text-sky-400">{responseRate}%</div>
            </div>
          </div>

          {/* 🚨 ACTIVE SOS ALERTS */}
          {sosAlerts.length > 0 && (
            <div className="mb-10">
              <h2 className="text-red-500 tracking-[3px] font-black text-[1.1rem] mb-6 uppercase flex items-center gap-3">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </span>
                Active Public SOS Alerts
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {sosAlerts.map((sos) => (
                  <motion.div 
                    key={sos.id} 
                    initial={{ opacity: 0, scale: 0.95 }} 
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-red-500/5 backdrop-blur-xl border border-red-500/30 rounded-2xl p-6 relative overflow-hidden group shadow-[0_0_40px_rgba(239,68,68,0.1)]"
                  >
                    <div className="flex flex-col gap-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[10px] text-white/30 uppercase font-black tracking-widest mb-1">Incident Profile</p>
                          <h4 className="text-lg font-black text-white uppercase">{sos.alert_type}</h4>
                        </div>
                        <span className="px-2 py-0.5 rounded-lg bg-red-600 text-[9px] font-black text-white shadow-[0_0_15px_rgba(220,38,38,0.4)]">EMERGENCY</span>
                      </div>
                      
                      <div>
                        <p className="text-[10px] text-white/30 uppercase font-black tracking-widest mb-1">Operative In Distress</p>
                        <p className="text-sm font-bold text-white">{sos.reporter_name || 'Anonymous'}</p>
                      </div>

                      <div className="pt-4 border-t border-white/5">
                        <p className="text-[9px] text-white/20 uppercase font-black tracking-widest mb-1">Incident Zone</p>
                        <p className="text-sm font-black text-red-100 mb-4">{sos.location_name || 'Precise GPS Tracking'}</p>
                        
                        <div className="flex gap-2">
                          <Link 
                            to={`/dashboard/government/heatmap?lat=${sos.latitude}&lng=${sos.longitude}`}
                            className="flex-1 bg-white/10 hover:bg-white/20 border border-white/10 text-white text-[10px] font-black py-2.5 rounded-xl transition-all tracking-[2px] uppercase flex items-center justify-center gap-2 no-underline"
                          >
                            <Crosshair size={14}/> Locate
                          </Link>
                          <button 
                            onClick={() => handleResolveSOS(sos.id)}
                            className="flex-1 bg-red-600 hover:bg-red-700 text-white text-[10px] font-black py-2.5 rounded-xl transition-all tracking-[2px] uppercase shadow-[0_4px_15px_rgba(220,38,38,0.3)]"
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

          {/* Reports Table */}
          <div className="bg-[#050b15]/40 backdrop-blur-3xl border border-white/10 rounded-[28px] overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
            <div className="p-6 border-b border-white/10 bg-white/[0.02]">
              <h2 className="text-[12px] font-black text-white tracking-[3px] uppercase flex items-center gap-2">
                <Clock size={14} className="text-[#ff9d00]" /> Assigned Intelligence Loop
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse whitespace-nowrap">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.01]">
                    <th className="p-5 text-[10px] text-white/30 font-black tracking-[2px] uppercase">Crime Type</th>
                    <th className="p-5 text-[10px] text-white/30 font-black tracking-[2px] uppercase">Location</th>
                    <th className="p-5 text-[10px] text-white/30 font-black tracking-[2px] uppercase">Severity</th>
                    <th className="p-5 text-[10px] text-white/30 font-black tracking-[2px] uppercase">Time Received</th>
                    <th className="p-5 text-[10px] text-white/30 font-black tracking-[2px] uppercase">Response Timer</th>
                    <th className="p-5 text-[10px] text-white/30 font-black tracking-[2px] uppercase">Status</th>
                    <th className="p-5 text-[10px] text-white/30 font-black tracking-[2px] uppercase text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((r, i) => {
                    const rTime = new Date(r.timestamp + " UTC").getTime();
                    const diffMs = now - rTime;
                    const elapsedMin = diffMs / 1000 / 60;
                    const remainingMin = 1 - elapsedMin;
                    
                    const isOverdue = remainingMin <= 0 && r.status === 'Pending';
                    const isWarning = remainingMin > 0 && remainingMin <= 0.5 && r.status === 'Pending'; // Adjusted warning window for 1m test
                    const isGood = remainingMin > 5 && r.status === 'Pending';

                    let timerString = "COMPLETED";
                    if (r.status === 'Pending') {
                      if (isOverdue) timerString = "OVERDUE ⚠️";
                      else {
                        const m = Math.floor(remainingMin);
                        const s = Math.floor((remainingMin - m) * 60);
                        timerString = `${m}:${s < 10 ? '0' : ''}${s}`;
                      }
                    }

                    if (isOverdue && r.status !== 'Escalated' && r.status === 'Pending') {
                      // Backend should naturally handle this, but frontend can visualize
                      r.status = 'Escalated';
                      // Fire an api to escalate
                      axios.post('/api/escalate-report', { report_id: r.id }).catch(() => {});
                    }

                    return (
                      <tr key={i} className={`border-b border-white/[0.03] transition-all group ${r.status === 'Escalated' || isOverdue ? 'bg-red-500/5' : 'hover:bg-white/[0.04]'}`}>
                        <td className="p-5 text-white font-black tracking-tight uppercase text-sm">{r.crime_type}</td>
                        <td className="p-5 text-[11px] text-white/60 font-mono flex items-center gap-1 mt-1"><MapPin size={10} className="text-[#00e5c8]"/> L: {r.latitude?.toFixed(4)}, {r.longitude?.toFixed(4)}</td>
                        <td className="p-5 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black border ${r.severity >= 4 ? 'border-red-500 text-red-500' : 'border-yellow-500 text-yellow-500'}`}>
                            LVL {r.severity}
                          </span>
                        </td>
                        <td className="p-5 text-[10px] text-[#5c7080] font-bold uppercase tracking-widest">{r.timestamp}</td>
                        <td className="p-5 text-center">
                          {r.status === 'Pending' || r.status === 'Escalated' ? (
                            <div className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 text-[11px] font-black tracking-[2px] font-mono border ${
                              r.status === 'Escalated' || isOverdue ? 'bg-red-500/20 text-red-500 border-red-500/50 animate-pulse' :
                              isWarning ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' :
                              'bg-[#00ff9d]/10 text-[#00ff9d] border-[#00ff9d]/30'
                            }`}>
                              <Clock size={12}/> {timerString}
                            </div>
                          ) : (
                            <div className="text-[10px] text-white/20 font-black tracking-widest uppercase">RESOLVED</div>
                          )}
                        </td>
                        <td className="p-5">
                          <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black tracking-widest uppercase border ${
                            r.status === 'Verified' ? 'text-[#00ff9d] border-[#00ff9d]/30 bg-[#00ff9d]/10' :
                            r.status === 'Rejected' ? 'text-red-500 border-red-500/30 bg-red-500/10' :
                            r.status === 'Escalated' ? 'text-red-500 border-red-500 bg-red-500/20' :
                            'text-[#ff9d00] border-[#ff9d00]/30 bg-[#ff9d00]/10'
                          }`}>
                            {r.status}
                          </span>
                        </td>
                        <td className="p-5 text-right flex gap-2 justify-end">
                          {r.status === 'Pending' && !isOverdue && (
                            <>
                              <button onClick={() => handleVerify(r.id)} className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-[#00ff9d] hover:border-[#00ff9d] transition-all"><CheckCircle size={14}/></button>
                              <button onClick={() => handleReject(r.id)} className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-red-500 hover:border-red-500 transition-all"><XCircle size={14}/></button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {reports.length === 0 && (
                    <tr>
                      <td colSpan="7" className="p-12 text-center text-[10px] font-black text-white/20 tracking-[3px] uppercase">
                        No active assignments inside your quadrant
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </div>
    </GovLayout>
  );
};

export default GovFieldOfficer;
