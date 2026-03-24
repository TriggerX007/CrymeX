import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { ChevronLeft, Mail, Lock, User, ArrowRight, Eye, EyeOff, Shield, Phone, KeyRound, Check, Cpu, Globe, Zap } from 'lucide-react';
import Particles from '../components/ui/Particles';

// Stagger variants for form fields
const formVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: i => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.08,
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1]
    }
  }),
  exit: { opacity: 0, x: -10, transition: { duration: 0.2 } }
};

const LoginPublic = ({ loginUser }) => {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'otp'
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ 
    username: '', 
    email: '', 
    password: '',
    full_name: '',
    phone: '+91 '
  });
  const [otpValue, setOtpValue] = useState('');
  const [serverOtp, setServerOtp] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);

  // Auto-clear success message
  useEffect(() => {
    if (success && mode !== 'otp') {
      const timer = setTimeout(() => setSuccess(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [success, mode]);

  const set = (k) => (e) => {
    let val = e.target.value;
    if (k === 'email') val = val.toLowerCase();
    setFormData(prev => ({ ...prev, [k]: val }));
  };

  const handlePhoneChange = (e) => {
    const val = e.target.value;
    if (val.length < 4) return;
    if (!val.startsWith('+91 ')) {
        setFormData(prev => ({ ...prev, phone: '+91 ' + val.replace(/^\+91\s?/, '') }));
        return;
    }
    setFormData(prev => ({ ...prev, phone: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null); setSuccess(null); setLoading(true);
    try {
      if (mode === 'login') {
        const res = await axios.post('/login/public', formData);
        if (res.data.success) loginUser(res.data.user);
      } else if (mode === 'register') {
        const res = await axios.post('/register/public', formData);
        if (res.data.success) {
          setServerOtp(res.data.otp);
          setMode('otp');
          setSuccess(`Verification required. Demo OTP: ${res.data.otp}`);
        }
      } else if (mode === 'otp') {
        const res = await axios.post('/verify-otp', { otp: otpValue });
        if (res.data.success) {
            setSuccess('Identity Verified! Operational access granted.');
            setTimeout(() => {
                loginUser({ username: formData.username, role: 'public' });
            }, 1000);
        }
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Intelligence link failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#020202] font-sans selection:bg-[#00e5c8] selection:text-black">
      {/* Dynamic Scanline */}
      <div className="absolute inset-0 z-50 pointer-events-none opacity-[0.03]" 
           style={{ background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))', backgroundSize: '100% 2px, 3px 100%' }} />
      
      {/* Cyber Grid Background */}
      <div className="absolute inset-0 z-0 opacity-[0.05]"
           style={{ backgroundImage: 'linear-gradient(#00e5c8 1px, transparent 1px), linear-gradient(90deg, #00e5c8 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      <Particles color="#00e5c8" quantity={120} staticity={50} ease={30} size={0.5} className="absolute inset-0 z-[1]" />

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ x: [0, 50, 0], y: [0, -30, 0], scale: [1, 1.1, 1] }} 
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-[200px] -left-[100px] w-[700px] h-[700px] rounded-full opacity-20 blur-[150px]"
          style={{ background: 'radial-gradient(circle, #00e5c8 0%, transparent 70%)' }} 
        />
        <motion.div 
          animate={{ x: [0, -40, 0], y: [0, 60, 0], scale: [1, 1.2, 1] }} 
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute -bottom-[300px] -right-[100px] w-[600px] h-[600px] rounded-full opacity-15 blur-[150px]"
          style={{ background: 'radial-gradient(circle, #a855f7 0%, transparent 70%)' }} 
        />
      </div>

      <div className="relative z-[2] mx-auto flex min-h-screen max-w-7xl items-center justify-center px-4 py-12">
        <Link to="/" className="absolute top-8 left-8 inline-flex items-center gap-2 text-white/40 hover:text-[#00e5c8] text-[10px] no-underline transition-all font-black tracking-[4px] group z-10 uppercase">
          <ChevronLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Back to System
        </Link>

        <div className="w-full max-w-[1100px] grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left Branding */}
          <motion.div 
            initial={{ opacity: 0, x: -50, filter: 'blur(10px)' }} 
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }} 
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} 
            className="hidden lg:flex flex-col justify-center relative"
          >
            <div className="flex items-center gap-4 mb-12">
              <motion.div 
                whileHover={{ rotate: 180, scale: 1.1 }}
                className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#00e5c8] to-[#00b4d8] flex items-center justify-center shadow-[0_0_50px_rgba(0,229,200,0.4)] border border-white/30 cursor-pointer"
              >
                <Cpu size={28} className="text-[#020202]" />
              </motion.div>
              <div className="flex flex-col">
                <span className="text-3xl font-black tracking-[8px] text-white uppercase leading-none">Cryme<span className="text-[#00e5c8]">X</span></span>
                <span className="text-[10px] font-black tracking-[5px] text-[#00e5c8]/50 uppercase mt-1">Intelligence Division</span>
              </div>
            </div>

            <h2 className="text-[4rem] font-black text-white leading-[0.9] tracking-tighter mb-8 group">
              CIVIC<br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00e5c8] via-[#00b4d8] to-[#a855f7] animate-gradient-x">SENTINEL.</span>
            </h2>
            
            <p className="text-white/40 text-lg leading-relaxed max-w-[440px] mb-12 font-medium border-l-2 border-[#00e5c8]/20 pl-6">
              Establish your tactical footprint. Verified operatives gain direct uplink to metropolitan response systems and behavioral forecasting models.
            </p>

            <div className="grid grid-cols-3 gap-6">
              {[
                { icon: <Zap size={16}/>, value: 'Low Latency', label: 'Reporting' },
                { icon: <Globe size={16}/>, value: 'Real-time', label: 'Heatmapping' },
                { icon: <Shield size={16}/>, value: 'Veredified', label: 'Protocol' },
              ].map((s, i) => (
                <motion.div 
                  key={i}
                  whileHover={{ y: -5, backgroundColor: 'rgba(255,255,255,0.03)' }}
                  className="p-4 rounded-2xl border border-white/5 transition-colors"
                >
                  <div className="text-[#00e5c8] mb-2 opacity-50">{s.icon}</div>
                  <div className="text-sm font-black text-white uppercase tracking-tighter">{s.value}</div>
                  <div className="text-[9px] text-white/20 tracking-[2px] uppercase mt-1 font-black">{s.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Form Card */}
          <motion.div 
            layout
            initial={{ opacity: 0, scale: 0.9, y: 20 }} 
            animate={{ opacity: 1, scale: 1, y: 0 }} 
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="relative p-12 rounded-[50px] border border-white/10 bg-[#050505]/40 backdrop-blur-3xl shadow-[0_60px_120px_rgba(0,0,0,0.8)] overflow-hidden">
              {/* Scanline overlay for the card */}
              <motion.div 
                animate={{ y: [-100, 500] }} 
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-[#00e5c8]/5 to-transparent h-[100px] z-10"
              />
              
              <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-[#00e5c8] to-transparent shadow-[0_0_20px_rgba(0,229,200,0.5)]" />
              
              <div className="mb-12 relative z-20">
                <AnimatePresence mode="wait">
                  <motion.div 
                    key={mode}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.4 }}
                  >
                    <h1 className="text-4xl font-black text-white tracking-widest mb-3 uppercase leading-none">
                      {mode === 'login' ? 'Auth_Input' : mode === 'register' ? 'New_Uplink' : 'Matrix_Sync'}
                    </h1>
                    <div className="flex items-center gap-2">
                       <div className="w-1.5 h-1.5 rounded-full bg-[#00e5c8] animate-pulse" />
                       <p className="text-[#00e5c8] text-[10px] font-black uppercase tracking-[3px]">
                         {mode === 'login' ? 'Protocol 481: Verification Required' : mode === 'register' ? 'Registering Operational Unit' : 'Awaiting SMS Terminal Handshake'}
                       </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="min-h-[380px]">
                <AnimatePresence mode="wait">
                  <motion.form 
                    key={mode}
                    onSubmit={handleSubmit} 
                    className="space-y-6"
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                  >
                    {mode === 'otp' ? (
                      <motion.div variants={formVariants} custom={0} className="space-y-8">
                        <div className="flex justify-center py-6">
                           <motion.div
                             animate={{ scale: [1, 1.1, 1], filter: ['drop-shadow(0 0 0px #00e5c8)', 'drop-shadow(0 0 15px #00e5c8)', 'drop-shadow(0 0 0px #00e5c8)'] }}
                             transition={{ duration: 2, repeat: Infinity }}
                           >
                             <KeyRound size={64} className="text-[#00e5c8]" />
                           </motion.div>
                        </div>
                        <div className="relative group">
                          <Lock size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-[#00e5c8] transition-all" />
                          <input 
                            type="text" 
                            placeholder="6-DIGIT_CODE" 
                            maxLength={6} 
                            value={otpValue} 
                            onChange={(e) => setOtpValue(e.target.value)}
                            className="w-full bg-white/[0.03] border border-white/5 rounded-3xl pl-16 pr-6 py-5 text-white text-xl font-black tracking-[15px] text-center focus:outline-none focus:border-[#00e5c8]/40 focus:bg-white/[0.06] transition-all placeholder:tracking-normal placeholder:text-[11px] placeholder:text-white/20 shadow-inner"
                            required
                          />
                        </div>
                        <motion.button 
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="submit" 
                          disabled={loading} 
                          className="w-full bg-[#00e5c8] hover:bg-[#00ff9d] text-[#020202] font-black text-xs py-5 px-6 rounded-3xl uppercase tracking-[5px] transition-all shadow-[0_20px_40px_rgba(0,229,200,0.3)] disabled:opacity-50"
                        >
                          {loading ? 'Decrypting...' : 'Validate Linkage'}
                        </motion.button>
                        <p className="text-center text-[9px] text-white/30 font-black uppercase tracking-[2px] cursor-pointer hover:text-white transition-all underline underline-offset-4" onClick={() => setMode('register')}>
                          Retry registration protocol
                        </p>
                      </motion.div>
                    ) : (
                      <div className="space-y-6">
                        {mode === 'register' && (
                          <>
                            <motion.div variants={formVariants} custom={0} className="relative group">
                              <User size={22} className="absolute left-7 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-[#00e5c8] transition-all" />
                              <input type="text" placeholder="FULL_LEGAL_NAME" value={formData.full_name} onChange={set('full_name')} required
                                className="w-full bg-white/[0.02] border border-white/5 rounded-3xl pl-20 pr-8 py-6 text-white text-sm font-black tracking-[2px] uppercase focus:outline-none focus:border-[#00e5c8]/40 transition-all placeholder:text-white/10"
                              />
                            </motion.div>
                            <motion.div variants={formVariants} custom={1} className="relative group">
                              <Phone size={22} className="absolute left-7 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-[#00e5c8] transition-all" />
                              <input type="text" placeholder="+91 00000 00000" value={formData.phone} onChange={handlePhoneChange} required
                                className="w-full bg-white/[0.02] border border-white/5 rounded-3xl pl-20 pr-8 py-6 text-white text-sm font-black tracking-[2px] uppercase focus:outline-none focus:border-[#00e5c8]/40 transition-all placeholder:text-white/10"
                              />
                            </motion.div>
                          </>
                        )}
                        
                        <motion.div variants={formVariants} custom={2} className="relative group">
                          <User size={22} className="absolute left-7 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-[#00e5c8] transition-all" />
                          <input type="text" placeholder="OPERATIVE_ID" value={formData.username} onChange={set('username')} required
                            className="w-full bg-white/[0.02] border border-white/5 rounded-3xl pl-20 pr-8 py-6 text-white text-sm font-black tracking-[2px] uppercase focus:outline-none focus:border-[#00e5c8]/40 transition-all placeholder:text-white/10"
                          />
                        </motion.div>

                        {mode === 'register' && (
                          <motion.div variants={formVariants} custom={3} className="relative group">
                            <Mail size={22} className="absolute left-7 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-[#00e5c8] transition-all" />
                            <input type="email" placeholder="UPLINK_EMAIL" value={formData.email} onChange={set('email')} required
                              className="w-full bg-white/[0.02] border border-white/5 rounded-3xl pl-20 pr-8 py-6 text-white text-sm font-black tracking-[2px] lowercase focus:outline-none focus:border-[#00e5c8]/40 transition-all placeholder:text-white/10"
                            />
                          </motion.div>
                        )}

                        <motion.div variants={formVariants} custom={4} className="relative group">
                          <Lock size={22} className="absolute left-7 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-[#00e5c8] transition-all" />
                          <input type={showPassword ? 'text' : 'password'} placeholder="ACCESS_KEY" value={formData.password} onChange={set('password')} required
                            className="w-full bg-white/[0.02] border border-white/5 rounded-3xl pl-20 pr-16 py-6 text-white text-sm font-black tracking-[3px] uppercase focus:outline-none focus:border-[#00e5c8]/40 transition-all placeholder:text-white/10"
                          />
                          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-7 top-1/2 -translate-y-1/2 text-white/10 hover:text-[#00e5c8] transition-all bg-transparent border-none cursor-pointer">
                            {showPassword ? <EyeOff size={20}/> : <Eye size={20}/>}
                          </button>
                        </motion.div>

                        <motion.div variants={formVariants} custom={5} className="pt-6">
                           {error && (
                            <motion.div 
                              initial={{ opacity: 0, scale: 0.95 }} 
                              animate={{ opacity: 1, scale: 1 }} 
                              className="bg-red-500/10 border border-red-500/30 text-red-500 px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-wider mb-6 flex items-center gap-3 shadow-[0_0_20px_rgba(239,68,68,0.1)]"
                            >
                              <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                              Error: {error}
                            </motion.div>
                          )}
                          {success && (
                            <motion.div 
                              initial={{ opacity: 0, scale: 0.95 }} 
                              animate={{ opacity: 1, scale: 1 }} 
                              className="bg-[#00ff9d]/10 border border-[#00ff9d]/30 text-[#00ff9d] px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-wider mb-6 flex items-center gap-3 shadow-[0_0_20px_rgba(0,255,157,0.1)]"
                            >
                              <div className="w-1.5 h-1.5 rounded-full bg-[#00ff9d] animate-pulse" />
                              {success}
                            </motion.div>
                          )}

                          <motion.button 
                            whileHover={{ scale: 1.02, backgroundColor: '#00ff9d' }}
                            whileTap={{ scale: 0.98 }}
                            type="submit" 
                            disabled={loading} 
                            className="w-full bg-white text-black font-black text-xs py-5 px-6 rounded-3xl uppercase tracking-[6px] transition-all shadow-[0_20px_50px_rgba(255,255,255,0.1)] hover:shadow-[0_20px_50px_rgba(0,229,200,0.3)] disabled:opacity-50 flex items-center justify-center gap-4 group"
                          >
                            {loading ? (
                              'Synchronizing...'
                            ) : (
                              <>{mode === 'login' ? 'Auth_Uplink' : 'Initialize_Node'}<ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></>
                            )}
                          </motion.button>

                          <div className="text-center pt-8">
                             <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(null); setSuccess(null); }} className="text-[#00e5c8] text-[9px] font-black uppercase tracking-[4px] hover:text-white transition-all bg-transparent border-none cursor-pointer group flex items-center justify-center gap-3 w-full">
                                <div className="w-8 h-[1px] bg-[#00e5c8]/20 group-hover:w-12 transition-all" />
                                {mode === 'login' ? 'Register_Division_Unit' : 'Existing_Unit_Access'}
                                <div className="w-8 h-[1px] bg-[#00e5c8]/20 group-hover:w-12 transition-all" />
                             </button>
                          </div>
                        </motion.div>
                      </div>
                    )}
                  </motion.form>
                </AnimatePresence>
              </div>
            </div>

            {/* Floating detail elements */}
            <div className="absolute -bottom-6 -right-6 w-24 h-24 border-r-2 border-b-2 border-[#00e5c8]/30 rounded-br-[50px] pointer-events-none" />
            <div className="absolute -top-6 -left-6 w-24 h-24 border-l-2 border-t-2 border-[#00e5c8]/30 rounded-tl-[50px] pointer-events-none" />
          </motion.div>
        </div>
      </div>

      <style>{`
        @keyframes gradient-x {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 5s ease infinite;
        }
      `}</style>
    </div>
  );
};

export default LoginPublic;