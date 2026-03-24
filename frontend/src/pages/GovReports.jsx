import React, { useEffect, useState } from 'react';
import GovLayout from '../components/layout/GovLayout';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, MapPin, Clock, User, Phone, Mail, Shield, BarChart3, History } from 'lucide-react';

const ReporterProfileModal = ({ userId, onClose }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      setLoading(true);
      axios.get(`/api/reporter/${userId}`)
        .then(r => setProfile(r.data))
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [userId]);

  if (!userId) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 md:p-6 overflow-y-auto custom-scrollbar">
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-2xl bg-[#050f1e]/95 backdrop-blur-[30px] border border-[#00e5c8]/20 rounded-[32px] overflow-hidden shadow-[0_25px_80px_rgba(0,0,0,0.8)] z-[2001]"
        >
          {loading ? (
            <div className="h-[500px] flex items-center justify-center text-[#00e5c8] font-black uppercase tracking-[3px] animate-pulse">Retrieving Intel...</div>
          ) : profile ? (
            <div className="p-8">
              {/* Header */}
              <div className="flex items-start justify-between mb-8">
                <div className="flex items-center gap-6">
                   <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#00e5c8] to-[#00bfa5] flex items-center justify-center shadow-[0_0_30px_rgba(0,229,200,0.3)]">
                      <User size={40} className="text-[#050b15]" />
                   </div>
                   <div>
                      <h2 className="text-2xl font-black text-white uppercase tracking-tight m-0">{profile.full_name}</h2>
                      <p className="text-white/40 text-[10px] font-black tracking-[2px] uppercase mt-1 flex items-center gap-2">
                        <Shield size={12} className="text-[#00e5c8]" /> CID: {profile.id} · Member Since {profile.created_at?.split(' ')[0] || '2024'}
                      </p>
                      <div className="flex gap-2 mt-3">
                         <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black tracking-widest border transition-all ${
                           profile.credibility_score >= 80 ? 'text-[#00ff9d] border-[#00ff9d]/30 bg-[#00ff9d]/10 ring-4 ring-[#00ff9d]/5' :
                           profile.credibility_score >= 50 ? 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10' :
                           'text-red-500 border-red-500/30 bg-red-500/10'
                         }`}>
                           {profile.credibility_score >= 80 ? 'TRUSTED AGENT' : profile.credibility_score >= 50 ? 'MODERATE RISK' : 'LOW CREDIBILITY'}
                         </span>
                         {profile.is_phone_verified ? (
                           <span className="px-2 py-0.5 rounded-lg text-[9px] font-black tracking-widest text-[#00e6ff] border border-[#00e6ff]/30 bg-[#00e6ff]/10">VERIFIED OPS</span>
                         ) : (
                           <span className="px-2 py-0.5 rounded-lg text-[9px] font-black tracking-widest text-white/30 border border-white/10 bg-white/5 uppercase">Identity Pending</span>
                         )}
                      </div>
                   </div>
                </div>
                <button onClick={onClose} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all cursor-pointer">
                   <XCircle size={24} />
                </button>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {[
                  { label: 'Total Intel', value: profile.total_reports, icon: BarChart3, color: 'text-white' },
                  { label: 'Verified', value: profile.verified_reports, icon: CheckCircle, color: 'text-[#00ff9d]' },
                  { label: 'Rejected', value: profile.rejected_reports, icon: XCircle, color: 'text-red-500' },
                  { label: 'Trust Score', value: `${Math.round(profile.credibility_score)}%`, icon: Shield, color: 'text-[#00e5c8]' },
                ].map((s, i) => (
                  <div key={i} className="bg-white/[0.03] border border-white/5 p-4 rounded-2xl group hover:border-white/10 transition-all">
                     <s.icon size={16} className={`${s.color} opacity-40 mb-2 group-hover:opacity-100 transition-all`} />
                     <div className="text-xl font-black text-white leading-none">{s.value}</div>
                     <div className="text-[10px] font-bold text-white/20 uppercase tracking-[1px] mt-1">{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Contact Intel */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                 <div className="flex items-center gap-4 bg-white/[0.03] border border-white/5 p-4 rounded-2xl">
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white/40">
                       <Phone size={18} />
                    </div>
                    <div>
                       <div className="text-[9px] font-black text-white/20 uppercase tracking-widest mb-1">Secure Line</div>
                       <div className="text-sm font-bold text-white tracking-tight">{profile.phone_number}</div>
                    </div>
                 </div>
                 <div className="flex items-center gap-4 bg-white/[0.03] border border-white/5 p-4 rounded-2xl">
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white/40">
                       <Mail size={18} />
                    </div>
                    <div>
                       <div className="text-[9px] font-black text-white/20 uppercase tracking-widest mb-1">Encrypted Email</div>
                       <div className="text-sm font-bold text-white tracking-tight">{profile.email}</div>
                    </div>
                 </div>
              </div>

              {/* Recent Activity */}
              <div>
                 <div className="flex items-center gap-2 mb-4">
                    <History size={16} className="text-[#00e5c8]" />
                    <h4 className="text-[11px] font-black text-[#00e5c8] uppercase tracking-[3px]">Submission Log</h4>
                 </div>
                 <div className="flex flex-col gap-2 max-h-[160px] overflow-y-auto custom-scrollbar pr-2">
                    {profile.past_reports?.length > 0 ? profile.past_reports.map((r, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-all">
                         <div className="flex flex-col">
                            <span className="text-xs font-black text-white uppercase">{r.crime_type}</span>
                            <span className="text-[9px] text-white/30 font-bold uppercase mt-0.5 tracking-widest">{r.timestamp}</span>
                         </div>
                         <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black tracking-widest uppercase border ${
                           r.status === 'Verified' ? 'text-[#00ff9d] border-[#00ff9d]/30 bg-[#00ff9d]/10' :
                           r.status === 'Rejected' ? 'text-red-500 border-red-500/30 bg-red-500/10' :
                           'text-yellow-400 border-yellow-400/30 bg-yellow-400/10'
                         }`}>
                           {r.status}
                         </span>
                      </div>
                    )) : (
                      <div className="text-center py-6 text-white/20 text-xs font-bold tracking-widest bg-white/[0.02] rounded-xl border border-dashed border-white/10 italic">No historical logs found</div>
                    )}
                 </div>
              </div>
            </div>
          ) : (
            <div className="h-[200px] flex items-center justify-center text-red-500">Failed to load reporter intelligence.</div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const GovReports = ({ logoutUser, user }) => {
  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selectedReporterId, setSelectedReporterId] = useState(null);

  const fetchReports = () => {
    axios.get('/api/gov/reports').then(r => setReports(r.data)).catch(console.error);
  };

  useEffect(() => { fetchReports(); }, []);

  const handleVerify = (id) => {
    axios.get(`/api/verify/${id}`).then(() => fetchReports()).catch(console.error);
  };

  const handleReject = (id) => {
    axios.get(`/api/reject/${id}`).then(() => fetchReports()).catch(console.error);
  };

  const filtered = filter === 'all' ? reports : reports.filter(r => r.status === filter);

  return (
    <GovLayout logoutUser={logoutUser} user={user}>
      <div className="min-h-screen px-6 md:px-10 py-10 overflow-hidden font-sans relative">
        {/* Background Video Map */}
        <div className="fixed inset-0 z-[-1] pointer-events-none">
          <video 
            autoPlay 
            loop 
            muted 
            playsInline 
            src="/static/assets/1.0.mp4" 
            className="w-full h-full object-cover opacity-90 mix-blend-screen"
          />
          <div className="absolute inset-0 bg-[#020617]/85 backdrop-blur-sm"></div>
        </div>

        <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none z-0">
           <Shield size={300} className="text-[#00e6ff]" />
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 max-h-[calc(100vh-8rem)] overflow-y-auto custom-scrollbar">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <h1 className="text-3xl font-black tracking-[5px] uppercase mb-2 text-white drop-shadow-[0_0_15px_rgba(0,230,255,0.4)]">
                Intelligence Feed
              </h1>
              <p className="text-[#5c7080] text-[11px] font-black tracking-[2px] uppercase flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#00e6ff] animate-pulse"></span> Analyzing incoming spatial data streams
              </p>
            </div>

            {/* Filters */}
            <div className="flex gap-2 flex-wrap">
              {['all', 'Pending', 'Verified', 'Rejected'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-5 py-2.5 rounded-xl text-[10px] font-black tracking-[2px] uppercase border transition-all cursor-pointer ${
                    filter === f
                      ? 'bg-[#00e6ff]/20 border-[#00e6ff]/50 text-[#00e6ff] shadow-[0_0_20px_rgba(0,230,255,0.2)]'
                      : 'bg-white/5 border-white/5 text-[#5c7080] hover:border-white/20 hover:text-white'
                  }`}
                >
                  {f === 'all' ? `All (${reports.length})` : `${f} (${reports.filter(r => r.status === f).length})`}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="bg-[#050b15]/40 backdrop-blur-3xl border border-white/10 rounded-[28px] overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse whitespace-nowrap">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.02]">
                    <th className="p-5 text-[10px] text-white/30 font-black tracking-[2px] uppercase">ID</th>
                    <th className="p-5 text-[10px] text-white/30 font-black tracking-[2px] uppercase">Incident & Identity</th>
                    <th className="p-5 text-[10px] text-white/30 font-black tracking-[2px] uppercase">Contact Intel</th>
                    <th className="p-5 text-[10px] text-white/30 font-black tracking-[2px] uppercase text-center">Trust Index</th>
                    <th className="p-5 text-[10px] text-white/30 font-black tracking-[2px] uppercase">Status</th>
                    <th className="p-5 text-[10px] text-white/30 font-black tracking-[2px] uppercase text-right">Verification</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r, i) => (
                    <tr key={r.id || i} className="border-b border-white/[0.03] hover:bg-white/[0.04] transition-all group">
                      <td className="p-5 text-white/20 font-mono text-xs font-bold leading-none">#{r.id}</td>
                      <td className="p-5">
                         <div className="flex flex-col gap-1.5">
                            <span className="text-white text-base font-black tracking-tight leading-none group-hover:text-[#00e6ff] transition-all">{r.crime_type}</span>
                            <div 
                               onClick={() => r.reporter_id && setSelectedReporterId(r.reporter_id)}
                               className="flex items-center gap-2 cursor-pointer group/name"
                            >
                               <span className="text-[11px] text-[#5c7080] font-bold group-hover/name:text-white transition-all uppercase tracking-wider">{r.reporter_name || 'Anonymous Submission'}</span>
                               {r.reporter_id && <span className="text-[8px] px-1 bg-white/5 rounded text-white/20 group-hover/name:bg-[#00e6ff]/20 group-hover/name:text-[#00e6ff] transition-all font-black">PROFILE</span>}
                            </div>
                         </div>
                      </td>
                      <td className="p-5">
                         <div className="flex flex-col gap-2">
                           <div className="flex items-center gap-2">
                              <span className="p-1 rounded bg-white/5 text-white/30 group-hover:text-white/60 transition-all"><Phone size={10} /></span>
                              <span className="text-[11px] text-white/50 font-bold group-hover:text-white transition-all">{r.reporter_phone || 'N/A'}</span>
                              {r.reporter_id && <span className="text-[9px] text-[#00ff9d] font-black ml-1">✓</span>}
                           </div>
                           <div className="flex items-center gap-2">
                              <span className="p-1 rounded bg-white/5 text-white/30 group-hover:text-white/60 transition-all"><Mail size={10} /></span>
                              <span className="text-[11px] text-white/40 font-medium group-hover:text-white/60 transition-all">{r.reporter_email || 'intel@crimesys.gov'}</span>
                           </div>
                         </div>
                      </td>
                      <td className="p-5 text-center">
                         <div className="inline-flex flex-col items-center">
                            <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black tracking-[2px] uppercase border font-sans ${
                              r.reporter_credibility >= 80 ? 'text-[#00ff9d] border-[#00ff9d]/30 bg-[#00ff9d]/10' :
                              r.reporter_credibility >= 50 ? 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10' :
                              'text-red-500 border-red-500/30 bg-red-500/10'
                            }`}>
                              {r.reporter_credibility >= 80 ? 'TRUSTED' : r.reporter_credibility >= 50 ? 'MODERATE' : 'UNRELIABLE'}
                            </span>
                            <span className="text-[10px] text-white/20 font-mono mt-1 font-bold">{Math.round(r.reporter_credibility || 50)}% RANK</span>
                         </div>
                      </td>
                      <td className="p-5">
                        <div className="flex flex-col gap-1.5">
                           <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black tracking-widest uppercase w-fit inline-block ${
                             r.status === 'Verified' ? 'text-[#00ff9d] bg-[#00ff9d]/10 border border-[#00ff9d]/30 shadow-[0_0_15px_rgba(0,255,157,0.1)]' :
                             r.status === 'Rejected' ? 'text-[#ff3b3b] bg-[#ff3b3b]/10 border border-[#ff3b3b]/30' :
                             'text-[#ff9d00] bg-[#ff9d00]/10 border border-[#ff9d00]/30 animate-pulse'
                           }`}>
                             {r.status}
                           </span>
                           <span className="flex items-center gap-1.5 text-[10px] text-[#5c7080] font-bold tracking-tight uppercase">
                             <Clock size={10} className="text-[#00e6ff]/40" /> {r.timestamp}
                           </span>
                        </div>
                      </td>
                      <td className="p-5 text-right">
                        {r.status === 'Pending' ? (
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => handleVerify(r.id)}
                              className="w-10 h-10 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center text-[#5c7080] hover:bg-[#00ff9d]/20 hover:border-[#00ff9d] hover:text-[#00ff9d] transition-all cursor-pointer group/btn"
                              title="VERIFY INCIDENT"
                            >
                              <CheckCircle size={18} className="transition-all" />
                            </button>
                            <button
                              onClick={() => handleReject(r.id)}
                              className="w-10 h-10 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center text-[#5c7080] hover:bg-red-500/20 hover:border-red-500 hover:text-red-500 transition-all cursor-pointer group/btn"
                              title="REJECT SUBMISSION"
                            >
                              <XCircle size={18} className="transition-all" />
                            </button>
                          </div>
                        ) : (
                          <div className="text-[9px] font-black text-white/10 uppercase tracking-widest pr-2">Case Finalized</div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filtered.length === 0 && (
              <div className="py-24 text-center">
                 <div className="w-16 h-16 bg-white/5 rounded-3xl mx-auto mb-6 flex items-center justify-center opacity-20">
                    <Shield size={32} className="text-white" />
                 </div>
                 <p className="text-white/30 text-sm font-black tracking-[4px] uppercase italic">Intelligence stream silent</p>
              </div>
            )}
          </div>
        </motion.div>

        <ReporterProfileModal userId={selectedReporterId} onClose={() => setSelectedReporterId(null)} />
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 5px; height: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0, 230, 255, 0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(0, 230, 255, 0.2); }
      ` }} />
    </GovLayout>
  );
};

export default GovReports;