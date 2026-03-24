import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Map, MapPin, ChevronRight, AlertTriangle, CheckCircle, Navigation, ShieldAlert, BarChart3, Activity, Users, Cpu, Radio, Zap, Globe, Loader2, Info } from 'lucide-react';
import { MapContainer, TileLayer } from 'react-leaflet';
import HeatmapLayer from '../components/HeatmapLayer';
import PublicLayout from '../components/layout/PublicLayout';
import GlassCard from '../components/ui/GlassCard';
import ThreatTicker from '../components/ui/ThreatTicker';
import axios from 'axios';
import { Link } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import LiquidButton from '../components/ui/LiquidButton';
import ScrambleText from '../components/ui/ScrambleText';

const PublicDashboard = ({ logoutUser, user }) => {
  const [stats, setStats] = useState({ total: 0, public: 0, pending: 0 });
  const [crimes, setCrimes] = useState([]);
  const [loading, setLoading] = useState(false);

  const username = localStorage.getItem('username') || user?.username || 'OPERATIVE';
  const operativeName = username.toUpperCase();

  useEffect(() => {
    axios.get('/api/stats').then(res => setStats(res.data)).catch(console.error);
    axios.get('/api/crimes').then(res => setCrimes(res.data)).catch(console.error);
  }, []);

  const [broadcastState, setBroadcastState] = useState('idle');
  const [executeState, setExecuteState] = useState('idle');
  const [countdown, setCountdown] = useState(3);
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [showExecuteModal, setShowExecuteModal] = useState(false);
  const [toast, setToast] = useState(null);

  const reverseGeocode = async (lat, lng) => {
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16`);
      const data = await response.json();
      return data.address.suburb || data.address.neighbourhood || data.address.city_district || "Nearby Area";
    } catch { return "Unknown Area"; }
  };

  const performBroadcast = () => {
    setShowBroadcastModal(false);
    setBroadcastState('sending');
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      const areaName = await reverseGeocode(latitude, longitude);
      try {
        await axios.post('/api/broadcast-sos', {
            latitude, longitude, location_name: areaName, timestamp: new Date().toISOString()
        });
        setBroadcastState('done');
        setToast({ icon: <Radio className="text-teal" />, msg: "📡 Alert broadcasted to your area!" });
        setTimeout(() => { setBroadcastState('idle'); setToast(null); }, 3000);
      } catch (err) { setBroadcastState('idle'); alert("Broadcast failed."); }
    }, () => setBroadcastState('idle'));
  };

  const performExecute = () => {
    setShowExecuteModal(false);
    setExecuteState('sending');
    let timer = 3;
    setCountdown(timer);
    const interval = setInterval(() => {
      timer--;
      setCountdown(timer);
      if (timer <= 0) clearInterval(interval);
    }, 1000);

    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude, accuracy } = pos.coords;
      const areaName = await reverseGeocode(latitude, longitude);
      setTimeout(async () => {
        try {
          await axios.post('/api/execute-sos', {
              latitude, longitude, accuracy, location_name: areaName, timestamp: new Date().toISOString()
          });
          setExecuteState('done');
          setToast({ icon: <ShieldAlert className="text-red-500" />, msg: "🛡️ Location transmitted. Help is on the way." });
          setTimeout(() => { setExecuteState('idle'); setToast(null); }, 4000);
        } catch (err) { setExecuteState('idle'); }
      }, 3000);
    }, () => setExecuteState('idle'), { enableHighAccuracy: true });
  };

  const [activeVid, setActiveVid] = useState(1);
  const vid1Ref = useRef(null);
  const vid2Ref = useRef(null);

  const handleVid1Ended = () => { if (vid2Ref.current) { vid2Ref.current.currentTime = 0; vid2Ref.current.play().then(() => setActiveVid(2)); } };
  const handleVid2Ended = () => { if (vid1Ref.current) { vid1Ref.current.currentTime = 0; vid1Ref.current.play().then(() => setActiveVid(1)); } };

  return (
    <PublicLayout logoutUser={logoutUser} user={user}>
      {/* Background Videos */}
      <div className="fixed inset-0 z-[-2] opacity-[0.85] pointer-events-none overflow-hidden mix-blend-screen bg-[#050b15]">
        <video ref={vid1Ref} src="/static/assets/3.1.mp4" autoPlay muted playsInline onEnded={handleVid1Ended} className={`absolute inset-0 w-full h-full object-cover mix-blend-screen transition-opacity duration-300 ${activeVid === 1 ? 'opacity-60 z-10' : 'opacity-0 z-0'}`} />
        <video ref={vid2Ref} src="/static/assets/3.2.mp4" muted playsInline onEnded={handleVid2Ended} className={`absolute inset-0 w-full h-full object-cover mix-blend-screen transition-opacity duration-300 ${activeVid === 2 ? 'opacity-60 z-10' : 'opacity-0 z-0'}`} />
        <div className="absolute inset-0 bg-[#050b15]/70 pointer-events-none z-20"></div>
      </div>

      <div className="flex flex-col gap-6 p-6 min-h-screen">
        
        {/* ROW 1: Header */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pl-6">
          <div style={{ position: 'relative' }}>
            {/* SENTINEL NETWORK badge */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px',
            }}>
              <span style={{
                width: '8px', height: '8px',
                borderRadius: '50%',
                background: '#00e5c8',
                boxShadow: '0 0 8px #00e5c8',
                display: 'inline-block',
                animation: 'pulse 2s ease-in-out infinite',
              }} />
              <ScrambleText
                text="SENTINEL NETWORK: ONLINE"
                delay={0}
                glitchInterval={5000}
                style={{
                  fontSize: '11px',
                  color: '#00e5c8',
                  letterSpacing: '3px',
                  fontWeight: '600',
                }}
              />
            </div>

            {/* OPERATIVE title */}
            <div style={{
              fontSize: 'clamp(28px, 4vw, 48px)',
              fontWeight: '800',
              letterSpacing: '-1px',
              lineHeight: 1,
              marginBottom: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}>
              <ScrambleText
                text="OPERATIVE"
                delay={200}
                glitchInterval={6000}
                className="text-white"
              />
              <ScrambleText
                text={operativeName}
                delay={600}
                glitchInterval={4000}
                style={{ 
                  color: '#00e5c8', 
                  filter: 'drop-shadow(0 0 10px rgba(0,229,200,0.6))' 
                }}
              />
            </div>

            {/* Subtitle */}
            <ScrambleText
              text="ACCESSING METROPOLITAN BEHAVIORAL FEEDS. HIGHWAYS AND LOCAL SECTORS ACTIVELY MONITORED BY CRYMEX AI."
              delay={1000}
              glitchInterval={8000}
              style={{
                fontSize: '11px',
                color: 'rgba(255,255,255,0.4)',
                letterSpacing: '2px',
                fontWeight: '500',
              }}
            />
          </div>
          
          <div className="flex items-center gap-4 mt-8">
             <LiquidButton
                onClick={() => setShowExecuteModal(true)}
                disabled={executeState !== 'idle'}
                className="text-white font-bold tracking-widest uppercase min-w-[220px] hover:bg-red-500/30 hover:shadow-[0_0_25px_rgba(255,92,122,0.4)]"
                style={{
                  border: '1px solid rgba(255, 92, 122, 0.4)',
                  color: '#ffffff',
                  letterSpacing: '3px',
                  fontSize: '13px',
                  height: '56px'
                }}
              >
                <span className="relative z-10 flex items-center gap-3">
                  {executeState === 'idle' && (
                    <>
                      <span style={{ color: '#ff5c7a', fontSize: '16px' }}>⚡</span>
                      EXECUTE SOS
                      <span style={{ 
                        width: '8px', 
                        height: '8px', 
                        borderRadius: '50%', 
                        background: '#ff5c7a',
                        boxShadow: '0 0 8px #ff5c7a',
                        animation: 'pulse 1.5s ease-in-out infinite',
                        display: 'inline-block'
                      }} />
                    </>
                  )}
                  {executeState === 'sending' && <>Transmitting... {countdown}</>}
                  {executeState === 'done' && <>✅ Confirmed <CheckCircle size={20} /></>}
                </span>
             </LiquidButton>
          </div>
        </header>

        {/* ROW 2: Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'SYSTEM INCIDENTS', value: stats.total, icon: Radio, color: 'text-[#00e5c8]', bg: 'bg-[#00e5c8]/10', border: 'border-[#00e5c8]/30' },
            { label: 'CIVIC REPORTS', value: stats.public, icon: Users, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30' },
            { label: 'PENDING NODE SYNC', value: stats.pending, icon: Activity, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30' },
            { label: 'SECURE ZONES', value: '142', icon: ShieldAlert, color: 'text-[#00e5c8]', bg: 'bg-[#00e5c8]/10', border: 'border-[#00e5c8]/30' },
          ].map((stat, i) => (
            <GlassCard 
              key={i} 
              className="p-6 flex items-center justify-between relative overflow-hidden group border-white/10"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(24px) saturate(180%)',
                WebkitBackdropFilter: 'blur(24px) saturate(180%)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '20px',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.15), inset 0 -1px 0 rgba(0,0,0,0.1), 0 8px 32px rgba(0,0,0,0.2)'
              }}
            >
                {/* Shiny top edge line */}
                <div 
                  className="absolute pointer-events-none"
                  style={{
                    top: 0, left: '15%', right: '15%',
                    height: '1px',
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)'
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                <div className="relative z-10">
                    <div className="text-[10px] text-white/40 uppercase tracking-[3px] font-black mb-2">{stat.label}</div>
                    <div className="text-4xl font-black text-white tracking-widest">{stat.value || '0'}</div>
                </div>
                <div className={`relative z-10 p-4 rounded-2xl ${stat.bg} ${stat.color} shadow-[inset_0_0_20px_rgba(0,0,0,0.5)] border border-white/5`}>
                    <stat.icon size={26} strokeWidth={2.5} />
                </div>
            </GlassCard>
          ))}
        </div>

        {/* ROW 3: Main Content (2 Columns) */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 flex-1 min-h-0">
          
          {/* CENTER: FULL WIDTH MAP */}
          <div className="flex flex-col gap-4 min-w-0">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-[11px] font-black text-white/40 flex items-center gap-2 uppercase tracking-[4px]">
                <Globe size={14} className="text-[#00e5c8]" /> LIVE TACTICAL MAP
              </h2>
              <Link to="/dashboard/public/map" className="text-[9px] font-black text-[#00e5c8] uppercase tracking-[3px] flex items-center gap-1 hover:text-white transition-colors group">
                Expand View <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            
            <GlassCard className="p-0 overflow-hidden h-[500px] border border-[#00e5c8]/20 relative shadow-[0_0_50px_rgba(0,229,200,0.1)] rounded-[32px]">
               <MapContainer center={[9.96, 76.28]} zoom={13} zoomControl={false} className="h-full w-full bg-[#050b15] z-0">
                <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                <HeatmapLayer crimes={crimes} />
              </MapContainer>
              
              <div className="absolute top-6 left-6 z-[1000]">
                <div className="bg-[#020202]/80 backdrop-blur-xl border border-[#00e5c8]/30 px-5 py-2.5 rounded-full text-[10px] font-black text-white flex items-center gap-3 uppercase tracking-[3px] shadow-2xl">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00e5c8] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00e5c8]"></span>
                  </span>
                  SECTOR: ERNAKULAM, KL
                </div>
              </div>
            </GlassCard>
          </div>

          {/* RIGHT PANEL: TERMINAL COMMANDS */}
          <GlassCard className="lg:w-[280px] p-5 border-[#00e5c8]/15 bg-white/[0.04] backdrop-blur-3xl flex flex-col gap-5 rounded-[20px] h-fit">
            <div className="text-[11px] font-black text-[#00e5c8] uppercase tracking-[4px] flex items-center gap-2">
               <Zap size={14} /> TERMINAL COMMANDS
            </div>
             {/* ── BROADCAST SOS button with red glow + targeting corners ── */}
            <motion.button
              onClick={() => setShowBroadcastModal(true)}
              disabled={broadcastState !== 'idle'}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.2 }}
              className="w-full py-6 flex flex-col items-center justify-center gap-3 relative rounded-[24px] disabled:opacity-50 group"
              style={{
                background: 'transparent',
                border: '1px solid rgba(255, 92, 122, 0.3)',
                boxShadow: '0 0 6px rgba(0,0,0,0.03), inset 1px 1px 1px -0.5px rgba(255,255,255,0.6), inset -1px -1px 1px -0.5px rgba(255,255,255,0.6), inset 0 0 6px 6px rgba(255,255,255,0.08)',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.boxShadow = '0 0 20px rgba(255,59,59,0.4), 0 0 40px rgba(255,59,59,0.2), inset 0 0 20px rgba(255,59,59,0.05)';
                e.currentTarget.style.border = '1px solid rgba(255,59,59,0.5)';
                e.currentTarget.style.background = 'rgba(255,59,59,0.08)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.boxShadow = '0 0 6px rgba(0,0,0,0.03), inset 1px 1px 1px -0.5px rgba(255,255,255,0.6), inset -1px -1px 1px -0.5px rgba(255,255,255,0.6), inset 0 0 6px 6px rgba(255,255,255,0.08)';
                e.currentTarget.style.border = '1px solid rgba(255, 92, 122, 0.3)';
                e.currentTarget.style.background = 'transparent';
              }}
            >
              {/* Targeting corners — appear on hover via group */}
              <div className="corner-brackets">
                <motion.span
                  className="corner top-left red"
                  initial={{ opacity: 0, scale: 0.6 }}
                  whileHover={{ opacity: 1, scale: 1 }}
                />
                <motion.span className="corner top-right red" initial={{ opacity: 0, scale: 0.6 }} whileHover={{ opacity: 1, scale: 1 }} />
                <motion.span className="corner bottom-left red" initial={{ opacity: 0, scale: 0.6 }} whileHover={{ opacity: 1, scale: 1 }} />
                <motion.span className="corner bottom-right red" initial={{ opacity: 0, scale: 0.6 }} whileHover={{ opacity: 1, scale: 1 }} />
              </div>

              {/* Corner hack: use group + peer for CSS-only corner reveal */}
              <span className="absolute top-[6px] left-[6px] w-3 h-3 border-t-2 border-l-2 border-[#ff3b3b] rounded-tl-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <span className="absolute top-[6px] right-[6px] w-3 h-3 border-t-2 border-r-2 border-[#ff3b3b] rounded-tr-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <span className="absolute bottom-[6px] left-[6px] w-3 h-3 border-b-2 border-l-2 border-[#ff3b3b] rounded-bl-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <span className="absolute bottom-[6px] right-[6px] w-3 h-3 border-b-2 border-r-2 border-[#ff3b3b] rounded-br-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              {/* Glass backdrop layer (Clean blur, no turbulence) */}
              <div
                className="absolute inset-0 rounded-[24px] -z-10 bg-[#050b1a]/45 backdrop-blur-xl transition-all"
              />

              {/* Icon */}
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-xl transition-all relative z-10
                ${broadcastState === 'done' ? 'bg-teal text-[#050b15]' : 'bg-red-500 text-white shadow-[0_0_20px_rgba(255,60,60,0.4)]'}`}>
                {broadcastState === 'done'
                  ? <CheckCircle size={24} />
                  : <Radio size={24} className="group-hover:broadcast-icon-pulse" />}
              </div>

              {/* Text */}
              <div className="text-center relative z-10">
                <div className="text-[13px] font-black uppercase tracking-widest text-white leading-tight">
                  {broadcastState === 'idle' ? 'Broadcast SOS' : broadcastState === 'sending' ? 'Transmitting...' : 'Alerted'}
                </div>
                <div className="text-[9px] text-white/40 font-bold uppercase tracking-widest mt-1">Community Geo-Broadcast</div>
              </div>
            </motion.button>

            {/* ── File Intel + Safe Path with teal targeting corners ── */}
            <div className="grid grid-cols-2 gap-4">
              <Link to="/report-crime" className="no-underline">
                <div className="p-4 flex flex-col items-center gap-3 border border-[#00e5c8]/10 bg-black/40 rounded-2xl h-full relative group cursor-pointer transition-all duration-300
                  hover:bg-[#00e5c8]/10 hover:border-[#00e5c8]/40 hover:shadow-[0_0_20px_rgba(0,229,200,0.3)]">
                  {/* Teal targeting corners */}
                  <span className="absolute top-[5px] left-[5px] w-3 h-3 border-t-2 border-l-2 border-[#00e5c8] rounded-tl-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="absolute top-[5px] right-[5px] w-3 h-3 border-t-2 border-r-2 border-[#00e5c8] rounded-tr-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="absolute bottom-[5px] left-[5px] w-3 h-3 border-b-2 border-l-2 border-[#00e5c8] rounded-bl-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="absolute bottom-[5px] right-[5px] w-3 h-3 border-b-2 border-r-2 border-[#00e5c8] rounded-br-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="w-10 h-10 rounded-xl bg-[#00e5c8]/10 text-[#00e5c8] flex items-center justify-center group-hover:bg-[#00e5c8] group-hover:text-black transition-all">
                    <MapPin size={18} />
                  </div>
                  <div className="text-[10px] font-black text-white uppercase tracking-widest text-center">File Intel</div>
                </div>
              </Link>
              <Link to="/dashboard/public/safe-zones" className="no-underline">
                <div className="p-4 flex flex-col items-center gap-3 border border-[#00e5c8]/10 bg-black/40 rounded-2xl h-full relative group cursor-pointer transition-all duration-300
                  hover:bg-[#00e5c8]/10 hover:border-[#00e5c8]/40 hover:shadow-[0_0_20px_rgba(0,229,200,0.3)]">
                  {/* Teal targeting corners */}
                  <span className="absolute top-[5px] left-[5px] w-3 h-3 border-t-2 border-l-2 border-[#00e5c8] rounded-tl-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="absolute top-[5px] right-[5px] w-3 h-3 border-t-2 border-r-2 border-[#00e5c8] rounded-tr-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="absolute bottom-[5px] left-[5px] w-3 h-3 border-b-2 border-l-2 border-[#00e5c8] rounded-bl-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="absolute bottom-[5px] right-[5px] w-3 h-3 border-b-2 border-r-2 border-[#00e5c8] rounded-br-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="w-10 h-10 rounded-xl bg-[#00e5c8]/10 text-[#00e5c8] flex items-center justify-center group-hover:bg-[#00e5c8] group-hover:text-black transition-all">
                    <Navigation size={18} />
                  </div>
                  <div className="text-[10px] font-black text-white uppercase tracking-widest text-center">Safe Path</div>
                </div>
              </Link>
            </div>
          </GlassCard>
        </div>

        {/* ROW 4: Intelligence Feed (Threat Ticker) */}
        <div className="mt-auto">
           <ThreatTicker />
        </div>
      </div>

      {/* SOS MODALS (Hidden by default) */}
      <AnimatePresence>
        {showBroadcastModal && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="w-full max-w-md bg-[#050a19]/95 backdrop-blur-[40px] border border-red-500/30 rounded-[32px] p-8 shadow-2xl text-center space-y-6">
              <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto text-red-500 animate-pulse"><AlertTriangle size={40} /></div>
              <div className="space-y-2"><h2 className="text-2xl font-black text-white uppercase tracking-tighter">⚠️ Broadcast Alert</h2><p className="text-white/60 text-sm leading-relaxed">This will send an emergency warning to all users in your area. Only use in genuine emergencies.</p></div>
              <div className="grid grid-cols-2 gap-4"><button onClick={() => setShowBroadcastModal(false)} className="py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-bold hover:bg-white/10 transition-colors uppercase tracking-widest">Cancel</button><button onClick={performBroadcast} className="py-4 rounded-2xl bg-gradient-to-r from-[#ff3b3b] to-[#cc0000] text-white font-bold shadow-lg hover:brightness-110 active:scale-95 transition-all uppercase tracking-widest">Confirm</button></div>
            </motion.div>
          </div>
        )}

        {showExecuteModal && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="w-full max-w-md bg-[#050a19]/95 backdrop-blur-[40px] border border-red-600/50 rounded-[32px] p-10 shadow-2xl text-center space-y-8">
              <div className="w-24 h-24 bg-red-600 rounded-full flex items-center justify-center mx-auto text-white animate-bounce"><ShieldAlert size={48} /></div>
              <div className="space-y-3"><h2 className="text-3xl font-black text-white uppercase tracking-tight text-red-500">🚨 EMERGENCY UPLINK</h2><p className="text-white/70 text-base leading-relaxed">Immediate transmission of GPS coordinates to law enforcement. Dispatched on encrypted emergency band.</p></div>
              <div className="flex flex-col gap-4 pt-4"><button onClick={performExecute} className="w-full py-5 rounded-2xl bg-gradient-to-r from-red-500 to-red-600 text-white font-black text-lg shadow-xl animate-pulse hover:scale-[1.02] active:scale-95 transition-all tracking-[4px] uppercase">Send To Police 🚨</button><button onClick={() => setShowExecuteModal(false)} className="w-full py-4 text-white/40 font-bold hover:text-white transition-colors uppercase tracking-widest">Abort</button></div>
            </motion.div>
          </div>
        )}

        {toast && (
          <motion.div initial={{ opacity: 0, x: 100 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 100 }} className="fixed top-8 right-8 z-[11000] bg-black/95 backdrop-blur-3xl border border-white/10 p-6 rounded-3xl shadow-2xl flex items-center gap-4 min-w-[320px]">
            <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-2xl">{toast.icon}</div>
            <div className="flex flex-col"><span className="text-white font-black text-sm uppercase tracking-wide">Protocol Status</span><span className="text-white/60 text-xs mt-1 font-medium">{toast.msg}</span></div>
          </motion.div>
        )}
      </AnimatePresence>
    </PublicLayout>
  );
};

export default PublicDashboard;
