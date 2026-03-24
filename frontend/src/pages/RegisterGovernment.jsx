import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, Lock, User, ArrowRight, Eye, EyeOff, ShieldCheck, Terminal, Fingerprint, Mail, BadgeCent } from 'lucide-react';
import { CanvasRevealEffect } from '../components/ui/CanvasRevealEffect';

const RegisterGovernment = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [formData, setFormData] = useState({ fullName: '', username: '', email: '', password: '', confirmPassword: '', invite_code: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (k) => (e) => setFormData(prev => ({ ...prev, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (formData.password !== formData.confirmPassword) {
      setError('Security tokens do not match.');
      return;
    }
    
    setLoading(true);
    try {
      const payload = { ...formData, role: selectedRole };
      const res = await axios.post('/register/government', payload);
      if (res.data.success) {
        navigate('/login/government');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. System rejected credentials.');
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
        <Link to="/login/government" className="absolute top-6 left-6 inline-flex items-center gap-1.5 text-slate-500 hover:text-sky-400 text-sm no-underline transition-all font-medium group z-10">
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
              Official Personnel<br/>
              <span style={{ color: '#00e5c8' }}>Registration Terminal</span>
            </h2>

            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="mt-1" style={{ color: '#00e5c8' }}><Lock size={20} /></div>
                <div>
                  <div className="text-sm font-bold text-slate-200">Secure Registration</div>
                  <div className="text-xs text-slate-500 leading-relaxed">All personnel data encrypted and verified through secure channels.</div>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="mt-1" style={{ color: '#00e5c8' }}><ShieldCheck size={20} /></div>
                <div>
                  <div className="text-sm font-bold text-slate-200">Access Level Assignment</div>
                  <div className="text-xs text-slate-500 leading-relaxed">Role-based access automatically assigned upon identity verification.</div>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="mt-1" style={{ color: '#00e5c8' }}><Fingerprint size={20} /></div>
                <div>
                  <div className="text-sm font-bold text-slate-200">Instant Activation</div>
                  <div className="text-xs text-slate-500 leading-relaxed">Credentials activated immediately after biometric verification.</div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Registration Form Panel or Role Selection */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            style={{ width: '100%', maxWidth: '420px', margin: '0 auto' }}
          >
            {!selectedRole ? (
              <div className="flex flex-col gap-6 relative z-20">
                <div className="mb-4">
                  <h1 className="text-2xl font-bold text-white tracking-tight mb-2 flex items-center gap-3">
                    <ShieldCheck size={28} style={{ color: '#00e5c8' }} /> Select Assignment
                  </h1>
                  <p className="text-slate-500 text-sm">Please select your operational registration branch.</p>
                </div>
                
                {/* Field Officer Card */}
                <div 
                  onClick={() => setSelectedRole('field_officer')}
                  className="p-6 rounded-2xl bg-slate-900/60 border border-[#00e5c8]/20 hover:border-[#00e5c8]/60 cursor-pointer transition-all group backdrop-blur shadow-[0_20px_60px_rgba(0,0,0,0.5)] hover:bg-[#00e5c8]/5"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-[#00e5c8]/10 flex items-center justify-center">
                      <span className="text-2xl">👮</span>
                    </div>
                    <div>
                      <h3 className="text-[#00e5c8] font-bold tracking-widest text-sm m-0">FIELD OFFICER</h3>
                      <p className="text-slate-400 text-xs mt-1">Standard registration for<br/>active duty field agents</p>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-slate-500 group-hover:text-[#00e5c8] transition-colors flex items-center gap-2 uppercase tracking-[2px]">
                    Register Role <ArrowRight size={14}/>
                  </div>
                </div>

                {/* Senior Official Card */}
                <div 
                  onClick={() => setSelectedRole('senior_official')}
                  className="p-6 rounded-2xl bg-slate-900/60 border border-[#ffd700]/20 hover:border-[#ffd700]/60 cursor-pointer transition-all group backdrop-blur shadow-[0_20px_60px_rgba(0,0,0,0.5)] hover:bg-[#ffd700]/5"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-[#ffd700]/10 flex items-center justify-center">
                      <span className="text-2xl">🏛️</span>
                    </div>
                    <div>
                      <h3 className="text-[#ffd700] font-bold tracking-widest text-sm m-0">SENIOR OFFICIAL</h3>
                      <p className="text-slate-400 text-xs mt-1">Requires secure Command<br/>Center invitation code</p>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-slate-500 group-hover:text-[#ffd700] transition-colors flex items-center gap-2 uppercase tracking-[2px]">
                    Register Role <ArrowRight size={14}/>
                  </div>
                </div>
              </div>
            ) : (
            <div style={{
              background: 'rgba(10,20,40,0.85)', backdropFilter: 'blur(20px)',
              border: '1px solid rgba(0,229,200,0.15)', borderRadius: '16px', padding: '40px',
              position: 'relative'
            }}>
              
              <button 
                onClick={() => setSelectedRole(null)} 
                className="absolute top-6 right-6 text-[10px] uppercase tracking-widest font-black text-slate-500 hover:text-white transition-all flex items-center gap-1 bg-white/5 pb-[2px] pt-1 px-3 rounded-lg border border-white/10 hover:bg-white/10 cursor-pointer"
              >
                <ChevronLeft size={12}/> Back
              </button>

              <div className="mb-6">
                <div className={`text-[9px] font-black tracking-[3px] uppercase mb-2 inline-flex px-2 py-0.5 rounded border ${selectedRole === 'senior_official' ? 'text-[#ffd700] border-[#ffd700]/30 bg-[#ffd700]/10' : 'text-[#00e5c8] border-[#00e5c8]/30 bg-[#00e5c8]/10'}`}>
                  {selectedRole === 'senior_official' ? '🏛️ SENIOR REGISTRATION' : '👮 OFFICER REGISTRATION'}
                </div>
                <h1 className="text-xl font-bold text-white tracking-tight mb-2 flex items-center gap-2">
                  <Terminal size={18} style={{ color: selectedRole === 'senior_official' ? '#ffd700' : '#00e5c8' }} /> Enlistment Record
                </h1>
                <p className="text-slate-400 text-[11px]">Complete all fields to register your credentials.</p>
              </div>

              {error && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-xs mb-6 font-mono"
                >
                  [ERR] {error}
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                
                <div>
                  <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1.5 block">Full Name</label>
                  <div className="relative group">
                    <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition-colors" />
                    <input
                      type="text" placeholder="First Last" value={formData.fullName} onChange={set('fullName')} required
                      style={{
                        width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(0,229,200,0.2)',
                        borderRadius: '8px', color: 'white', padding: '12px 16px 12px 42px', fontSize: '13px', transition: 'border-color 0.3s'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'rgba(0,229,200,0.5)'}
                      onBlur={(e) => e.target.style.borderColor = 'rgba(0,229,200,0.2)'}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1.5 block">Personnel ID</label>
                  <div className="relative group">
                    <BadgeCent size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition-colors" />
                    <input
                      type="text" placeholder="G-XXXX-XXXX" value={formData.username} onChange={set('username')} required
                      style={{
                        width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(0,229,200,0.2)',
                        borderRadius: '8px', color: 'white', padding: '12px 16px 12px 42px', fontSize: '13px', transition: 'border-color 0.3s',
                        fontFamily: 'monospace'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'rgba(0,229,200,0.5)'}
                      onBlur={(e) => e.target.style.borderColor = 'rgba(0,229,200,0.2)'}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1.5 block">Email Address</label>
                  <div className="relative group">
                    <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition-colors" />
                    <input
                      type="email" placeholder="official@gov.in" value={formData.email} onChange={set('email')} required
                      style={{
                        width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(0,229,200,0.2)',
                        borderRadius: '8px', color: 'white', padding: '12px 16px 12px 42px', fontSize: '13px', transition: 'border-color 0.3s'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'rgba(0,229,200,0.5)'}
                      onBlur={(e) => e.target.style.borderColor = 'rgba(0,229,200,0.2)'}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1.5 block">Security Token</label>
                  <div className="relative group">
                    <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition-colors" />
                    <input
                      type={showPassword ? 'text' : 'password'} placeholder="••••••••" value={formData.password} onChange={set('password')} required
                      style={{
                        width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(0,229,200,0.2)',
                        borderRadius: '8px', color: 'white', padding: '12px 40px 12px 42px', fontSize: '13px', transition: 'border-color 0.3s',
                        fontFamily: 'monospace'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'rgba(0,229,200,0.5)'}
                      onBlur={(e) => e.target.style.borderColor = 'rgba(0,229,200,0.2)'}
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
                      {showPassword ? <EyeOff size={16}/> : <Eye size={16}/>}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1.5 block">Confirm Token</label>
                  <div className="relative group">
                    <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition-colors" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'} placeholder="••••••••" value={formData.confirmPassword} onChange={set('confirmPassword')} required
                      style={{
                        width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(0,229,200,0.2)',
                        borderRadius: '8px', color: 'white', padding: '12px 40px 12px 42px', fontSize: '13px', transition: 'border-color 0.3s',
                        fontFamily: 'monospace'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'rgba(0,229,200,0.5)'}
                      onBlur={(e) => e.target.style.borderColor = 'rgba(0,229,200,0.2)'}
                    />
                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
                      {showConfirmPassword ? <EyeOff size={16}/> : <Eye size={16}/>}
                    </button>
                  </div>
                </div>

                {selectedRole === 'senior_official' && (
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1.5 block text-[#ffd700]">Authorization Code</label>
                    <div className="relative group">
                      <ShieldCheck size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition-colors" />
                      <input
                        type="text" placeholder="GCAS-XXXX-XXXX" value={formData.invite_code} onChange={set('invite_code')} required
                        style={{
                          width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,215,0,0.3)',
                          borderRadius: '8px', color: 'white', padding: '12px 16px 12px 42px', fontSize: '13px', transition: 'border-color 0.3s',
                          fontFamily: 'monospace'
                        }}
                        onFocus={(e) => e.target.style.borderColor = 'rgba(255,215,0,0.8)'}
                        onBlur={(e) => e.target.style.borderColor = 'rgba(255,215,0,0.3)'}
                      />
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit" disabled={loading}
                    style={{
                      width: '100%', background: selectedRole === 'senior_official' ? '#ffd700' : '#00e5c8', color: 'black', fontWeight: '900', letterSpacing: '2px',
                      borderRadius: '8px', padding: '16px', fontSize: '11px', border: 'none', cursor: 'pointer',
                      transition: 'background 0.3s', textTransform: 'uppercase'
                    }}
                    onMouseEnter={(e) => e.target.style.background = selectedRole === 'senior_official' ? 'rgba(255,215,0,0.7)' : 'rgba(0,229,200,0.85)'}
                    onMouseLeave={(e) => e.target.style.background = selectedRole === 'senior_official' ? '#ffd700' : '#00e5c8'}
                  >
                    ESTABLISH LINK &rarr;
                  </button>
                </div>
              </form>

              <div className="mt-6 pt-5 border-t border-slate-800/50 flex flex-col items-center gap-2">
                <div className="flex items-center gap-2 text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                  <ShieldCheck size={12} style={{ color: '#00e5c8' }} /> BIOMETRIC LINK ACTIVE
                </div>
                <p className="text-[10px] text-slate-500 text-center leading-relaxed max-w-[280px]">
                  Notice: Unauthorized registration attempts are monitored and subject to prosecution.
                </p>
              </div>

            </div>
            )}

            <div className="text-center mt-5 relative z-20">
              <Link to="/login/government" style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12px', textDecoration: 'none', transition: 'color 0.3s' }} onMouseEnter={(e) => e.target.style.color = 'rgba(255,255,255,0.6)'} onMouseLeave={(e) => e.target.style.color = 'rgba(255,255,255,0.3)'}>
                Already registered? &larr; Return to Authentication
              </Link>
            </div>

          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default RegisterGovernment;
