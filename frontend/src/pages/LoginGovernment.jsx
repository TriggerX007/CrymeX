import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { ChevronLeft, Lock, User, ArrowRight, Eye, EyeOff, ShieldCheck, Terminal, Fingerprint } from 'lucide-react';
import { CanvasRevealEffect } from '../components/ui/CanvasRevealEffect';

const LoginGovernment = ({ loginUser }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const [selectedRole, setSelectedRole] = useState(null);

  const set = (k) => (e) => setFormData(prev => ({ ...prev, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null); setLoading(true);
    try {
      const res = await axios.post('/login/government', { ...formData, role: selectedRole });
      if (res.data.success) {
        loginUser(res.data.user);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Authorization failed. Access denied.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#020617]">
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, background: '#000000' }}>
        <CanvasRevealEffect
          animationSpeed={4}
          colors={[[255, 255, 255]]}
          dotSize={3}
          showGradient={false}
          containerClassName="bg-black"
          style={{ background: '#000000' }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.65)' }} />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl items-center justify-center px-4 py-12">
        {/* Back link */}
        <Link to="/" className="absolute top-6 left-6 inline-flex items-center gap-1.5 text-slate-500 hover:text-sky-400 text-sm no-underline transition-all font-medium group z-10">
          <ChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" /> Portal Exit
        </Link>

        <div className="w-full max-w-[1000px] grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left: Security Context */}
          <motion.div
            initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="hidden lg:flex flex-col pr-12"
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-xl bg-slate-900 border border-sky-500/30 flex items-center justify-center shadow-[0_0_30px_rgba(56,189,248,0.15)]">
                <ShieldCheck size={28} className="text-sky-400" />
              </div>
              <div>
                <div className="text-xs font-bold text-sky-500 tracking-[3px] uppercase">Official Portal</div>
                <div className="text-xl font-bold tracking-tight text-white">GCAS CORE SYSTEM</div>
              </div>
            </div>

            <h2 className="text-[2.5rem] font-bold text-white leading-tight mb-6">
              Advanced Crime<br/>
              <span className="text-sky-400">Analysis & Response</span>
            </h2>

            <div className="space-y-6">
              {[
                { icon: Fingerprint, title: 'Identity Verification', desc: 'Secure biometric-grade authentication required for all personnel.' },
                { icon: Terminal, title: 'Encrypted Session', desc: 'All interactions are monitored and end-to-end encrypted via TLS 1.3.' },
                { icon: ShieldCheck, title: 'Authorized Only', desc: 'Restricted to government officials and verified law enforcement.' },
              ].map((item, i) => (
                <div key={i} className="flex gap-4">
                  <div className="mt-1 text-sky-500"><item.icon size={20} /></div>
                  <div>
                    <div className="text-sm font-bold text-slate-200">{item.title}</div>
                    <div className="text-xs text-slate-500 leading-relaxed">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right: Security Terminal Card or Role Selection */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            {!selectedRole ? (
              <div className="flex flex-col gap-6 relative z-20">
                <div className="mb-4">
                  <h1 className="text-2xl font-bold text-white tracking-tight mb-2 flex items-center gap-3">
                    <ShieldCheck size={28} className="text-sky-400" /> Select Authorization Level
                  </h1>
                  <p className="text-slate-500 text-sm">Please identify your operational profile.</p>
                </div>
                
                {/* Field Officer Card */}
                <div 
                  onClick={() => setSelectedRole('field_officer')}
                  className="p-6 rounded-2xl bg-slate-900/40 border border-sky-500/20 hover:border-[#00e5c8] cursor-pointer transition-all group backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.5)] hover:shadow-[0_20px_60px_rgba(0,229,200,0.15)] flex flex-col gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-slate-800 border border-[#00e5c8]/30 flex items-center justify-center shadow-[0_0_20px_rgba(0,229,200,0.15)] group-hover:scale-110 transition-transform">
                      <span className="text-3xl">👮</span>
                    </div>
                    <div>
                      <h3 className="text-[#00e5c8] font-black tracking-widest text-base m-0 leading-none">FIELD OFFICER</h3>
                      <p className="text-slate-400 text-xs mt-1.5 leading-snug">Crime report management<br/>and field operations</p>
                    </div>
                  </div>
                  <div className="text-xs font-black tracking-[3px] text-slate-500 group-hover:text-[#00e5c8] transition-colors flex items-center gap-2 uppercase w-full justify-between mt-2 pt-4 border-t border-slate-800">
                    SELECT ROLE <ArrowRight size={16}/>
                  </div>
                </div>

                {/* Senior Official Card */}
                <div 
                  onClick={() => setSelectedRole('senior_official')}
                  className="p-6 rounded-2xl bg-slate-900/40 border border-sky-500/20 hover:border-[#ffd700] cursor-pointer transition-all group backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.5)] hover:shadow-[0_20px_60px_rgba(255,215,0,0.15)] flex flex-col gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-slate-800 border border-[#ffd700]/30 flex items-center justify-center shadow-[0_0_20px_rgba(255,215,0,0.15)] group-hover:scale-110 transition-transform">
                      <span className="text-3xl">🏛️</span>
                    </div>
                    <div>
                      <h3 className="text-[#ffd700] font-black tracking-widest text-base m-0 leading-none">SENIOR OFFICIAL</h3>
                      <p className="text-slate-400 text-xs mt-1.5 leading-snug">Command center access<br/>and escalation management</p>
                    </div>
                  </div>
                  <div className="text-xs font-black tracking-[3px] text-slate-500 group-hover:text-[#ffd700] transition-colors flex items-center gap-2 uppercase w-full justify-between mt-2 pt-4 border-t border-slate-800">
                    SELECT ROLE <ArrowRight size={16}/>
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative p-10 rounded-2xl border border-sky-500/10 bg-slate-900/40 backdrop-blur-2xl shadow-[0_40px_100px_rgba(0,0,0,0.6)] group">
                {/* Corner Accents */}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-sky-500/20 rounded-tl-2xl transition-all group-focus-within:border-sky-500/60" />
                <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-sky-500/20 rounded-tr-2xl transition-all group-focus-within:border-sky-500/60" />
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-sky-500/20 rounded-bl-2xl transition-all group-focus-within:border-sky-500/60" />
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-sky-500/20 rounded-br-2xl transition-all group-focus-within:border-sky-500/60" />

                <button 
                  onClick={() => setSelectedRole(null)} 
                  className="absolute top-8 right-8 text-[10px] uppercase tracking-widest font-black text-slate-500 hover:text-white transition-all flex items-center gap-1 bg-white/5 pb-[2px] pt-1 px-3 rounded-lg border border-white/10 hover:bg-white/10 cursor-pointer"
                >
                  <ChevronLeft size={12}/> Change Role
                </button>

                <div className="mb-8">
                  <div className={`text-[10px] font-black tracking-[3px] uppercase mb-3 inline-flex px-2 py-0.5 rounded border ${selectedRole === 'senior_official' ? 'text-[#ffd700] border-[#ffd700]/30 bg-[#ffd700]/10' : 'text-[#00e5c8] border-[#00e5c8]/30 bg-[#00e5c8]/10'}`}>
                    {selectedRole === 'senior_official' ? '🏛️ SENIOR OFFICIAL' : '👮 FIELD OFFICER'}
                  </div>
                  <h1 className="text-xl font-bold text-white tracking-tight mb-2 flex items-center gap-2">
                    <Terminal size={18} className="text-sky-400" /> System Authentication
                  </h1>
                  <p className="text-slate-500 text-sm">Please enter your security credentials to access the terminal.</p>
                </div>

                {error && (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                    className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-xs mb-6 font-mono"
                  >
                    [ERR] {error}
                  </motion.div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2 block">Personnel ID</label>
                    <div className="relative group/field">
                      <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within/field:text-sky-400 transition-colors" />
                      <input
                        type="text" placeholder="G-XXXX-XXXX" value={formData.username} onChange={set('username')} required
                        className="w-full bg-slate-950/50 border border-slate-800 rounded-xl pl-11 pr-4 py-4 text-white text-sm placeholder:text-slate-700 focus:outline-none focus:border-sky-500/40 focus:ring-1 focus:ring-sky-500/10 transition-all font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2 block">Security Token</label>
                    <div className="relative group/field">
                      <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within/field:text-sky-400 transition-colors" />
                      <input
                        type={showPassword ? 'text' : 'password'} placeholder="••••••••" value={formData.password} onChange={set('password')} required
                        className="w-full bg-slate-950/50 border border-slate-800 rounded-xl pl-11 pr-12 py-4 text-white text-sm placeholder:text-slate-700 focus:outline-none focus:border-sky-500/40 focus:ring-1 focus:ring-sky-500/10 transition-all font-mono"
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400 transition-colors bg-transparent border-none">
                        {showPassword ? <EyeOff size={16}/> : <Eye size={16}/>}
                      </button>
                    </div>
                  </div>

                  {selectedRole === 'senior_official' && (
                    <div style={{ color: 'rgba(255,255,255,0.2)', fontSize: '10px' }} className="text-center font-mono mt-2">
                      Default: senior_admin / Senior@123
                    </div>
                  )}

                  <button
                    type="submit" disabled={loading}
                    className={`w-full mt-2 text-slate-950 font-bold text-sm py-4 px-4 rounded-xl shadow-[0_8px_30px_rgba(14,165,233,0.3)] hover:shadow-[0_8px_40px_rgba(14,165,233,0.5)] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2 uppercase tracking-widest ${selectedRole === 'senior_official' ? 'bg-[#ffd700] hover:bg-[#e6c200]' : 'bg-[#00e5c8] hover:bg-[#00cca8]'}`}
                  >
                    {loading ? (
                      <div className="w-5 h-5 rounded-full border-2 border-slate-900/30 border-t-slate-950 animate-spin" />
                    ) : (
                      <>Establish Link <ArrowRight size={18} /></>
                    )}
                  </button>
                  <div className="text-center mt-4">
                    <Link to="/register/government" style={{ color: 'rgba(0,229,200,0.4)', fontSize: '11px', letterSpacing: '2px', textDecoration: 'none', transition: 'color 0.3s' }} onMouseEnter={(e) => e.target.style.color = 'rgba(0,229,200,0.7)'} onMouseLeave={(e) => e.target.style.color = 'rgba(0,229,200,0.4)'}>
                      New personnel? Register here &rarr;
                    </Link>
                  </div>
                </form>

                <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col items-center gap-3">
                  <div className="flex items-center gap-2 text-[10px] text-slate-600 uppercase tracking-widest font-bold">
                    <Fingerprint size={12} className="text-sky-500" /> Biometric Link Active
                  </div>
                  <p className="text-[11px] text-slate-600 text-center leading-relaxed">
                    Notice: Attempting unauthorized access to this terminal is a violation of Federal Security Regulation 42-A and will be subject to prosecution.
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default LoginGovernment;