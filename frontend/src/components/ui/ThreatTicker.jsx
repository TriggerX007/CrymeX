import React, { useEffect, useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, ShieldAlert, Radio, Clock, MapPin, Zap, AlertTriangle, ShieldCheck, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const crimeEmojis = {
  'theft': '🛒',
  'burglary': '🛒', 
  'assault': '👊',
  'robbery': '🔫',
  'cyber': '💻',
  'fraud': '💻',
  'vandalism': '🔨',
  'drug': '💊',
  'sos': '🚨',
  'default': '⚠️'
};

const severityColors = {
  5: '#ff0000',
  4: '#ff3b3b',
  3: '#ff8c42',
  2: '#ffcc00',
  1: '#00e5c8',
};

const getEmoji = (type) => {
  const lower = (type || '').toLowerCase();
  for (const [key, emoji] of Object.entries(crimeEmojis)) {
    if (lower.includes(key)) return emoji;
  }
  return crimeEmojis.default;
};

async function reverseGeocode(lat, lng) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`,
      { headers: { 'Accept-Language': 'en' } }
    );
    const data = await response.json();
    const address = data.address;
    const name = 
      address.road ||
      address.suburb ||
      address.neighbourhood ||
      address.quarter ||
      address.village ||
      address.town ||
      address.city_district ||
      'Unknown Area';
    const city = address.city || address.town || address.county || '';
    return city ? `${name}, ${city}` : name;
  } catch {
    return `${parseFloat(lat).toFixed(4)}, ${parseFloat(lng).toFixed(4)}`;
  }
}

const ThreatTicker = () => {
  const [crimes, setCrimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());
  const [selectedCrime, setSelectedCrime] = useState(null);
  const [locationName, setLocationName] = useState('Locating...');
  const [hasEmergency, setHasEmergency] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetch = () => {
      axios.get('/api/crimes').then(res => {
        const sorted = res.data.sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));
        setCrimes(sorted);
        setHasEmergency(sorted.some(c => (c.severity || 0) >= 4));
        setLoading(false);
      }).catch(console.error);
    };

    fetch();
    const interval = setInterval(fetch, 30000);
    const clock = setInterval(() => setCurrentTime(new Date().toLocaleTimeString()), 1000);
    
    return () => {
      clearInterval(interval);
      clearInterval(clock);
    };
  }, []);

  useEffect(() => {
    if (selectedCrime) {
      setLocationName('Locating...');
      reverseGeocode(selectedCrime.latitude, selectedCrime.longitude).then(setName => {
        setLocationName(setName);
      });
    }
  }, [selectedCrime]);

  const tickerItems = useMemo(() => [...crimes, ...crimes], [crimes]);

  if (loading || crimes.length === 0) return null;

  return (
    <div className={`w-full transition-all duration-1000 ${hasEmergency ? 'animate-emergency-border' : ''}`} style={{
        height: '140px',
        background: 'rgba(5, 5, 5, 0.4)',
        backdropFilter: 'blur(20px)',
        borderTop: '1px solid rgba(255,59,59,0.2)',
        borderBottom: '1px solid rgba(0,229,200,0.1)',
        position: 'relative'
    }}>
      <style>{`
        @keyframes tickerScroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes scanLine {
          0% { left: -20px; opacity: 0; }
          40% { opacity: 1; }
          60% { opacity: 1; }
          100% { left: 100%; opacity: 0; }
        }
        @keyframes threatPulse {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.6); opacity: 0.3; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes emergencyFlash {
          0%, 100% { border-color: rgba(255, 59, 59, 0.2); box-shadow: none; }
          50% { border-color: rgba(255, 59, 59, 0.8); box-shadow: inset 0 0 20px rgba(255, 59, 59, 0.2); }
        }
        .animate-ticker {
          animation: tickerScroll 40s linear infinite;
        }
        .animate-ticker:hover {
          animation-play-state: paused;
        }
        .animate-scan {
          animation: scanLine 8s ease-in-out infinite;
        }
        .animate-emergency-border {
          animation: emergencyFlash 3s ease-in-out infinite;
        }
        .pulse-core {
          animation: threatPulse 2s ease-in-out infinite;
        }
      `}</style>

      {/* Grid Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] z-0" style={{
        backgroundImage: 'linear-gradient(rgba(0,229,200,1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,229,200,1) 1px, transparent 1px)',
        backgroundSize: '20px 20px'
      }} />

      {/* Content Container (Overflow Hidden) */}
      <div className="w-full h-full relative overflow-hidden">
          {/* Layer 1: Header Bar */}
          <div className="h-[32px] bg-red-500/5 border-b border-red-500/10 flex items-center justify-between px-6 relative z-10 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_#ef4444]" />
              <span className="text-[10px] font-black text-red-500 uppercase tracking-[3px] flex items-center gap-2">
                <Radio size={12} className="opacity-70" /> Live Threat Feed
              </span>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-[9px] font-bold text-white/40 tracking-[2px] uppercase flex items-center gap-2">
                <Zap size={10} className="text-teal" /> Ernakulam Sector · KL
              </div>
              <div className="h-[12px] w-px bg-white/10" />
              <div className="text-[10px] font-mono text-white/60 tracking-widest">{currentTime}</div>
              <div className="bg-teal/10 text-teal border border-teal/20 px-2 py-0.5 rounded text-[8px] font-black tracking-widest uppercase">Active</div>
            </div>
          </div>

          {/* Layer 2: Scrolling Ticker */}
          <div className="h-[108px] flex items-center relative z-10">
            <div className="flex items-center animate-ticker whitespace-nowrap">
              {tickerItems.map((crime, idx) => (
                <div 
                  key={`${crime.id}-${idx}`}
                  onClick={() => {
                    setSelectedCrime(crime);
                    // Auto scroll to show popup after it renders
                    setTimeout(() => {
                      const popup = document.getElementById('threat-popup');
                      if (popup) {
                        popup.scrollIntoView({ 
                          behavior: 'smooth', 
                          block: 'center' 
                        });
                      }
                    }, 100);
                  }}
                  className="inline-flex items-center gap-4 px-12 h-[108px] border-r border-white/5 cursor-pointer hover:bg-white/[0.02] transition-colors relative group"
                >
                  <div className="relative w-4 h-4 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full opacity-40 pulse-core" style={{ backgroundColor: severityColors[crime.severity || 1] }} />
                    <div className="w-1.5 h-1.5 rounded-full z-10" style={{ backgroundColor: severityColors[crime.severity || 1] }} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg filter drop-shadow-[0_0_5px_rgba(255,255,255,0.2)]">{getEmoji(crime.crime_type)}</span>
                      <span className="text-[13px] font-black text-white uppercase tracking-wider group-hover:text-teal transition-colors">{crime.crime_type || 'Unknown Node'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                       <div className="text-[10px] text-white/40 font-bold uppercase tracking-widest max-w-[140px] truncate">
                          <MapPin size={10} className="inline mr-1 text-[#00e5c8]/60" /> {crime.location_name?.split(',')[0]}
                       </div>
                       <div className="text-[9px] font-mono text-white/20">{crime.timestamp?.split(' ')[1] || '00:00:00'}</div>
                    </div>
                  </div>
                  <div className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${crime.status === 'Verified' ? 'bg-teal/10 text-teal border-teal/20' : 'bg-orange-500/10 text-orange-400 border-orange-500/20'}`}>
                    {crime.status}
                  </div>
                  <div className="absolute right-0 h-12 w-px bg-gradient-to-b from-transparent via-teal/30 to-transparent opacity-40" />
                </div>
              ))}
            </div>
          </div>

          {/* Layer 3: HUD Effects */}
          <div className="absolute top-0 bottom-0 w-[2px] bg-gradient-to-b from-transparent via-teal/60 to-transparent animate-scan z-20 pointer-events-none" />
          <div className="absolute left-0 top-0 w-32 h-full bg-gradient-to-r from-[#050505] to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 w-32 h-full bg-gradient-to-l from-[#050505] to-transparent z-10 pointer-events-none" />
      </div>

      {/* Interrogation Popup (Moved outside overflow-hidden) */}
      <AnimatePresence>
        {selectedCrime && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm pointer-events-none">
            <motion.div 
              id="threat-popup"
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              style={{
                background: 'rgba(5, 10, 25, 0.45)',
                backdropFilter: 'blur(32px) saturate(180%)',
                WebkitBackdropFilter: 'blur(32px) saturate(180%)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '20px',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.15), inset 0 -1px 0 rgba(0,0,0,0.1), 0 8px 40px rgba(0,0,0,0.4)'
              }}
              className="p-5 pointer-events-auto w-full max-w-[340px] relative overflow-y-auto max-h-[85vh] no-scrollbar"
            >
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-teal to-transparent shadow-[0_0_15px_rgba(0,229,200,0.5)]" />
              
              <button onClick={() => setSelectedCrime(null)} className="absolute top-4 right-5 text-white/30 hover:text-white transition-colors uppercase text-[8px] font-black tracking-widest flex items-center gap-1.5 z-20">
                 Close [x]
              </button>
              
              <div className="flex flex-col gap-3.5 pt-1">
                {/* Header Row: Icon + Type */}
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 min-w-[3rem] rounded-2xl bg-white/5 flex items-center justify-center text-3xl border border-white/10 shadow-[inset_0_0_10px_rgba(255,255,255,0.05)]">
                    {getEmoji(selectedCrime.crime_type)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg font-black text-white uppercase tracking-tight leading-none mb-1.5 truncate">{selectedCrime.crime_type}</h3>
                    <div className="flex items-center gap-2">
                       <span className={`text-[8px] font-black px-2 py-0.5 rounded border ${
                         selectedCrime.status === 'Verified' ? 'bg-teal/10 text-teal border-teal/20' : 'bg-orange-500/10 text-orange-400 border-orange-500/20'
                       }`}>
                         {selectedCrime.status}
                       </span>
                       <span className="text-[9px] text-white/20 font-mono italic">NODE_{selectedCrime.id || 'XXX'}</span>
                    </div>
                  </div>
                </div>

                {/* Location Section + Locate Button */}
                <div className="space-y-2.5">
                  <div 
                    style={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '12px'
                    }}
                    className="p-4 relative group"
                  >
                    <div className="text-[9px] text-teal font-black tracking-[2px] mb-2 flex items-center gap-1.5 opacity-60">
                       <MapPin size={10} /> Geolocation Uplink
                    </div>
                    <div className={`text-[13px] font-bold text-white leading-snug tracking-wide flex items-center gap-2 ${locationName === 'Locating...' ? 'animate-pulse' : ''}`}>
                       📍 {locationName}
                    </div>

                    {/* Locate on Map Button (Moved UP) */}
                    <motion.button
                      whileHover={{ 
                        background: 'rgba(0,229,200,0.2)',
                        boxShadow: '0 0 20px rgba(0,229,200,0.2)'
                      }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                          setSelectedCrime(null);
                          navigate('/dashboard/public/map', { 
                            state: { 
                              focusLat: selectedCrime.latitude, 
                              focusLng: selectedCrime.longitude,
                              crimeType: selectedCrime.crime_type,
                              zoom: 16
                            } 
                          });
                      }}
                      className="w-full mt-3 py-2.5 rounded-lg bg-gradient-to-br from-[#00e5c8]/15 to-[#00e5c8]/5 border border-[#00e5c8]/30 text-[#00e5c8] text-[10px] font-black uppercase tracking-[2px] flex items-center justify-center gap-2 transition-all group"
                    >
                      <Target size={12} className="animate-pulse" /> LOCATE ON MAP
                    </motion.button>
                  </div>

                  {/* Compact Stats Grid */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div 
                      style={{
                        background: 'rgba(255, 255, 255, 0.05)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '12px'
                      }}
                      className="p-3"
                    >
                      <div className="text-[8px] text-white/20 uppercase font-black mb-1">Confidence</div>
                      <div className="text-[12px] font-black text-white flex items-center gap-2">
                        <ShieldCheck size={14} className="text-teal" /> {selectedCrime.credibility_score || '92'}%
                      </div>
                    </div>
                    <div 
                      style={{
                        background: 'rgba(255, 255, 255, 0.05)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '12px'
                      }}
                      className="p-3"
                    >
                      <div className="text-[8px] text-white/20 uppercase font-black mb-1">Timestamp</div>
                      <div className="text-[12px] font-black text-white flex items-center gap-2">
                        <Clock size={14} className="text-white/40" /> {selectedCrime.timestamp?.split(' ')[1] || '04:32:00'}
                      </div>
                    </div>
                  </div>

                  {/* Priority Bar */}
                  <div className="space-y-1.5 px-1">
                     <div className="flex justify-between text-[9px] font-black text-white/40 uppercase tracking-widest">
                       <span>Threat Priority</span>
                       <span style={{ color: severityColors[selectedCrime.severity || 1] }}>Priority Level</span>
                     </div>
                     <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 p-[1px]">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${(selectedCrime.severity || 1) * 20}%` }}
                          transition={{ duration: 1.5, ease: "circOut" }}
                          style={{ backgroundColor: severityColors[selectedCrime.severity || 1] }}
                          className="h-full rounded-full shadow-[0_0_10px_rgba(0,0,0,0.5)]"
                        />
                     </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ThreatTicker;
