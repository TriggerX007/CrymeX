import React, { useEffect, useState, useRef, useCallback } from 'react';
import PublicLayout from '../components/layout/PublicLayout';
import { MapContainer, TileLayer, useMap, Marker, Popup } from 'react-leaflet';
import HeatmapLayer from '../components/HeatmapLayer';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import GlassCard from '../components/ui/GlassCard';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { 
  Map as MapIcon, Layers, Info, Filter, Search, Maximize2, 
  Calendar, Clock, AlertTriangle, TrendingUp, BarChart3, 
  Activity, MapPin, Loader2, X, ChevronRight, Zap
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import VideoIntro from '../components/ui/VideoIntro';
import { useLocation } from 'react-router-dom';
import AuroraBackground from '../components/ui/AuroraBackground';

// ─── Helpers ────────────────────────────────────────────────────────────────

function timeAgo(timestamp) {
  if (!timestamp) return 'Just now';
  const diff = Date.now() - new Date(timestamp);
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

function getCrimeEmoji(type) {
  const map = {
    'theft': '🛒', 'burglary': '🛒',
    'assault': '👊', 'physical': '👊',
    'robbery': '🔫', 'armed': '🔫',
    'cyber': '💻', 'fraud': '💻',
    'vandalism': '🔨', 'property': '🔨',
    'drug': '💊',
  };
  const lower = (type || '').toLowerCase();
  for (const [key, emoji] of Object.entries(map)) {
    if (lower.includes(key)) return emoji;
  }
  return '⚠️';
}

function getSafetyTip(crimeType) {
  const tips = {
    'theft': '🔒 Keep valuables secure and out of sight',
    'assault': '🌙 Avoid this area at night',
    'robbery': '👥 Travel in groups when possible',
    'cyber': '🔐 Be cautious of online scams in this area',
    'vandalism': '👁️ Stay aware of your surroundings',
    'drug': '🚶 Avoid isolated areas here',
  };
  const lower = (crimeType || '').toLowerCase();
  for (const [key, tip] of Object.entries(tips)) {
    if (lower.includes(key)) return tip;
  }
  return '⚠️ Stay vigilant in this area';
}

async function reverseGeocode(lat, lng) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`,
      { headers: { 'Accept-Language': 'en' } }
    );
    const data = await response.json();
    return data.display_name || `Zone near ${lat.toFixed(3)}, ${lng.toFixed(3)}`;
  } catch {
    return `Zone near ${lat.toFixed(3)}, ${lng.toFixed(3)}`;
  }
}

async function searchLocality(query) {
  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=in&limit=5`,
    { headers: { 'Accept-Language': 'en' } }
  );
  return await response.json();
}

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// ─── Sub-Components ─────────────────────────────────────────────────────────

const MapController = ({ flyTo }) => {
  const map = useMap();
  const location = useLocation();

  useEffect(() => {
    if (flyTo) {
      map.flyTo([flyTo.lat, flyTo.lng], 15, { duration: 1.5 });
    }
  }, [flyTo, map]);

  useEffect(() => {
    if (location.state?.focusLat && map) {
      const timer = setTimeout(() => {
        map.flyTo(
          [location.state.focusLat, location.state.focusLng],
          location.state.zoom || 16,
          { duration: 2.5, easeLinearity: 0.25 }
        );
        
        const highlight = L.circle(
          [location.state.focusLat, location.state.focusLng],
          {
            radius: 120,
            color: '#ff3b3b',
            fillColor: '#ff3b3b',
            fillOpacity: 0.15,
            weight: 2,
            dashArray: '8, 8'
          }
        ).addTo(map);

        setTimeout(() => {
          if (map.hasLayer(highlight)) map.removeLayer(highlight);
        }, 8000);
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [location.state, map]);

  return null;
};

const MapClickPopup = ({ crimes }) => {
  const map = useMap();
  const [popupData, setPopupData] = useState(null);

  useMapEvents({
    async click(e) {
      const { lat, lng } = e.latlng;
      const nearCrimes = crimes.filter(c => calculateDistance(lat, lng, c.latitude, c.longitude) < 0.5);
      if (nearCrimes.length === 0) return;

      setPopupData({ loading: true, lat, lng });
      const areaName = await reverseGeocode(lat, lng);
      const counts = {};
      nearCrimes.forEach(c => {
        counts[c.crime_type] = (counts[c.crime_type] || 0) + 1;
      });
      const mostCommon = Object.entries(counts).sort((a,b) => b[1] - a[1])[0][0];
      const avgSeverity = Math.round(nearCrimes.reduce((acc, c) => acc + (c.severity || 0), 0) / nearCrimes.length);

      setPopupData({
        loading: false, lat, lng, areaName, count: nearCrimes.length, mostCommon, severity: avgSeverity
      });
    }
  });

  if (!popupData) return null;

  return (
    <Popup position={[popupData.lat, popupData.lng]} onClose={() => setPopupData(null)}>
      <div className="w-[200px] text-white">
        {popupData.loading ? (
          <div className="flex items-center justify-center p-4">
            <Loader2 className="animate-spin text-teal" />
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <div className="text-[10px] text-white/40 uppercase font-black tracking-widest mb-1 flex items-center gap-1">
                <MapPin size={10} /> {popupData.areaName.split(',')[0]}
              </div>
              <div className="text-sm font-bold text-teal">{popupData.count} crimes recorded</div>
            </div>
            <div className="bg-white/5 p-2 rounded-lg border border-white/10">
              <div className="text-[9px] text-white/40 uppercase font-bold mb-1">Most Common</div>
              <div className="flex items-center gap-2 text-xs font-bold">
                <span>{getCrimeEmoji(popupData.mostCommon)}</span>
                <span>{popupData.mostCommon}</span>
              </div>
            </div>
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-white/40 font-bold">SEVERITY:</span>
              <div className="flex gap-1">
                {[1,2,3,4,5].map(i => (
                  <div key={i} className={`h-1.5 w-1.5 rounded-full ${i <= popupData.severity ? 'bg-[#ff5c7a]' : 'bg-white/10'}`}></div>
                ))}
              </div>
            </div>
            <p className="text-[10px] italic text-teal/80 leading-relaxed border-t border-white/5 pt-2">
              {getSafetyTip(popupData.mostCommon)}
            </p>
          </div>
        )}
      </div>
    </Popup>
  );
};

function useMapEvents(handlers) {
  const map = useMap();
  useEffect(() => {
    Object.entries(handlers).forEach(([event, handler]) => {
      map.on(event, handler);
    });
    return () => {
      Object.entries(handlers).forEach(([event, handler]) => {
        map.off(event, handler);
      });
    };
  }, [map, handlers]);
}

// ─── Main Component ──────────────────────────────────────────────────────────

let introPlayedThisSession = false;

const PublicHeatmap = ({ logoutUser, user }) => {
  const [showIntro, setShowIntro] = useState(() => {
    if (introPlayedThisSession) return false;
    return true;
  });

  const handleIntroComplete = () => {
    introPlayedThisSession = true;
    setShowIntro(false);
  };

  const [crimes, setCrimes] = useState([]);
  const [filteredCrimes, setFilteredCrimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [crimeTypeFilter, setCrimeTypeFilter] = useState('ALL');
  const [timeFilter, setTimeFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [flyTo, setFlyTo] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [feedItems, setFeedItems] = useState([]);

  const crimeTypes = [
    { label: 'ALL', emoji: '🌐' },
    { label: 'Theft', emoji: '🛒' },
    { label: 'Assault', emoji: '👊' },
    { label: 'Robbery', emoji: '🔫' },
    { label: 'Cyber Crime', emoji: '💻' },
    { label: 'Vandalism', emoji: '🔨' },
    { label: 'Drug Related', emoji: '💊' },
    { label: 'Other', emoji: '⚠️' }
  ];

  const timeFilters = [
    { id: 'ALL', label: 'All Time' },
    { id: 'TODAY', label: 'Today' },
    { id: 'WEEK', label: 'This Week' },
    { id: 'MONTH', label: 'This Month' }
  ];

  const fetchCrimes = useCallback(() => {
    axios.get('/api/crimes')
      .then(r => {
        setCrimes(r.data);
        if (loading) setLoading(false);
      })
      .catch(console.error);
  }, [loading]);

  useEffect(() => {
    fetchCrimes();
    const interval = setInterval(fetchCrimes, 30000);
    return () => clearInterval(interval);
  }, [fetchCrimes]);

  useEffect(() => {
    let filtered = [...crimes];
    if (crimeTypeFilter !== 'ALL') {
      filtered = filtered.filter(c => c.crime_type.toLowerCase().includes(crimeTypeFilter.toLowerCase()));
    }
    if (timeFilter === 'TODAY') {
      const today = new Date().toDateString();
      filtered = filtered.filter(c => new Date(c.timestamp).toDateString() === today);
    } else if (timeFilter === 'WEEK') {
      const weekAgo = new Date(Date.now() - 7*24*60*60*1000);
      filtered = filtered.filter(c => new Date(c.timestamp) > weekAgo);
    } else if (timeFilter === 'MONTH') {
      const monthAgo = new Date(Date.now() - 30*24*60*60*1000);
      filtered = filtered.filter(c => new Date(c.timestamp) > monthAgo);
    }
    setFilteredCrimes(filtered);
  }, [crimes, crimeTypeFilter, timeFilter]);

  useEffect(() => {
    if (searchQuery.length < 3) {
      setSuggestions([]);
      return;
    }
    const delayDebounceFn = setTimeout(() => {
      setSearchLoading(true);
      searchLocality(searchQuery).then(data => {
        const enriched = data.map(item => {
          const lat = parseFloat(item.lat);
          const lon = parseFloat(item.lon);
          const nearby = crimes.filter(c => calculateDistance(lat, lon, c.latitude, c.longitude) < 1).length;
          return { ...item, nearbyCrimes: nearby };
        });
        setSuggestions(enriched);
        setSearchLoading(false);
      });
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, crimes]);

  useEffect(() => {
    const recent = [...crimes].sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 10);
    const resolveFeed = async () => {
      const unresolved = recent.filter(r => !r.areaResolved);
      if (unresolved.length === 0) {
        setFeedItems(recent);
        return;
      }
      const resolved = await Promise.all(recent.map(async (item) => {
        if (item.areaResolved) return item;
        const address = await reverseGeocode(item.latitude, item.longitude);
        return { ...item, areaResolved: address.split(',')[0], areaFullName: address };
      }));
      setFeedItems(resolved);
    };
    resolveFeed();
  }, [crimes]);

  const stats = React.useMemo(() => {
    if (!filteredCrimes.length) return null;
    const hourCounts = Array(24).fill(0);
    filteredCrimes.forEach(c => {
      const h = new Date(c.timestamp).getHours();
      hourCounts[h]++;
    });
    const peakHour = hourCounts.indexOf(Math.max(...hourCounts));
    const peakHourFormatted = `${peakHour === 0 ? 12 : peakHour > 12 ? peakHour - 12 : peakHour} ${peakHour >= 12 ? 'PM' : 'AM'}`;
    const typeMap = {};
    filteredCrimes.forEach(c => {
      typeMap[c.crime_type] = (typeMap[c.crime_type] || 0) + 1;
    });
    const sortedTypes = Object.entries(typeMap).sort((a,b) => b[1] - a[1]);
    const commonType = sortedTypes[0]?.[0] || 'N/A';
    const chartData = sortedTypes.map(([name, count]) => ({ name, count }));
    const phases = [
      { name: 'Morning', hours: [6, 12], val: 0 },
      { name: 'Afternoon', hours: [12, 18], val: 0 },
      { name: 'Evening', hours: [18, 22], val: 0 },
      { name: 'Night', hours: [22, 6], val: 0 }
    ];
    phases.forEach(p => {
      const inPhase = filteredCrimes.filter(c => {
        const h = new Date(c.timestamp).getHours();
        if (p.name === 'Night') return h >= 22 || h < 6;
        return h >= p.hours[0] && h < p.hours[1];
      }).length;
      p.val = Math.max(0, 100 - (inPhase * 10));
    });
    return { peakHourFormatted, commonType, chartData, phases };
  }, [filteredCrimes]);

  return (
    <div style={{ position: 'relative', minHeight: '100vh', background: '#010409' }}>
      <AuroraBackground />
      <AnimatePresence>
        {showIntro && <VideoIntro onComplete={handleIntroComplete} />}
      </AnimatePresence>
      <div style={{ position: 'relative', zIndex: 10 }}>
        <PublicLayout logoutUser={logoutUser} user={user} hideBackground={true}>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: showIntro ? 0 : 1, y: showIntro ? 10 : 0 }}
            transition={{ duration: 0.45, delay: 0.05, ease: "easeOut" }}
            className="flex flex-col gap-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 min-h-[650px] mt-4">
              <div className="flex flex-col gap-6">
                <GlassCard className="p-4 flex flex-col gap-5 bg-[#050b1a]/55 backdrop-blur-3xl border-white/10 overflow-hidden font-medium">
                  <div>
                    <div className="text-[10px] font-black text-white/30 uppercase tracking-[3px] mb-3 flex items-center gap-2">
                      <Filter size={14} className="text-teal" /> Crime Categories
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {crimeTypes.map(type => (
                        <motion.button
                          key={type.label}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setCrimeTypeFilter(type.label)}
                          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-[10px] font-black transition-all border ${
                            crimeTypeFilter === type.label 
                              ? 'bg-teal/20 border-teal/40 text-teal shadow-[0_0_20px_rgba(0,229,200,0.15)]' 
                              : 'bg-white/5 border-transparent text-white/40 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <span className="text-sm">{type.emoji}</span>
                          <span className="truncate">{type.label}</span>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-black text-white/30 uppercase tracking-[3px] mb-3 flex items-center gap-2">
                      <Calendar size={14} className="text-sky-400" /> Time Horizon
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {timeFilters.map(tf => (
                        <motion.button
                          key={tf.id}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setTimeFilter(tf.id)}
                          className={`flex-1 min-w-[70px] px-2 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border ${
                            timeFilter === tf.id
                              ? 'bg-sky-500/20 border-sky-500/40 text-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.15)]'
                              : 'bg-white/5 border-transparent text-white/40 hover:bg-white/10'
                          }`}
                        >
                          {tf.label}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                  <div className="h-px bg-white/5 w-full"></div>
                  {stats && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                          <div className="text-[8px] text-white/30 uppercase font-bold mb-1">Peak Hour</div>
                          <div className="text-[12px] font-black text-white flex items-center gap-1">
                            <Clock size={12} className="text-amber-400" /> {stats.peakHourFormatted}
                          </div>
                        </div>
                        <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                          <div className="text-[8px] text-white/30 uppercase font-bold mb-1">Primary Threat</div>
                          <div className="text-[12px] font-black text-white flex items-center gap-1">
                            <AlertTriangle size={12} className="text-[#ff5c7a]" /> {stats.commonType.split(' ')[0]}
                          </div>
                        </div>
                      </div>
                      <div>
                         <div className="text-[10px] font-black text-white/30 uppercase tracking-[3px] mb-4 flex items-center gap-2">
                            <Zap size={14} className="text-yellow-400" /> Phase Safety
                         </div>
                         <div className="space-y-3">
                            {stats.phases.map(p => (
                              <div key={p.name}>
                                <div className="flex justify-between text-[9px] font-bold text-white/60 mb-1 tracking-wider uppercase">
                                  <span>{p.name}</span>
                                  <span className={p.val > 70 ? 'text-teal' : p.val > 40 ? 'text-amber-400' : 'text-[#ff5c7a]'}>
                                    {Math.round(p.val)}% Safe
                                  </span>
                                </div>
                                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                  <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${p.val}%` }}
                                    transition={{ duration: 0.45, ease: "easeOut" }}
                                    className={`h-full ${p.val > 70 ? 'bg-teal' : p.val > 40 ? 'bg-amber-400' : 'bg-[#ff5c7a]'}`}
                                  />
                                </div>
                              </div>
                            ))}
                         </div>
                      </div>
                    </div>
                  )}
                </GlassCard>
              </div>

              <GlassCard className="p-0 overflow-hidden relative group border-white/10 shadow-3xl bg-black">
                <div className="absolute top-8 left-8 z-[1000] w-full max-w-sm">
                  <div className="relative">
                    <div className="bg-[#050b1a]/55 backdrop-blur-2xl border-white/10 p-3 rounded-2xl flex items-center gap-3 shadow-2xl focus-within:border-teal/50 transition-all">
                      {searchLoading ? <Loader2 size={16} className="text-teal animate-spin" /> : <Search size={16} className="text-white/40" />}
                      <input 
                        type="text" value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search locality (e.g. Kochi, MG Road)..." 
                        className="grow bg-transparent border-none text-[13px] text-white placeholder:text-white/20 focus:outline-none font-medium" 
                      />
                      {searchQuery && <X size={14} className="text-white/20 hover:text-white cursor-pointer" onClick={() => setSearchQuery('')} />}
                    </div>
                    <AnimatePresence>
                      {suggestions.length > 0 && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10 }}
                          transition={{ duration: 0.3, ease: "easeOut" }}
                          className="absolute top-full left-0 right-0 mt-2 bg-[#050f1e]/98 backdrop-blur-3xl border border-white/10 rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-[1001]"
                        >
                          {suggestions.map((s, idx) => (
                            <button
                              key={idx}
                              onClick={() => {
                                setFlyTo({ lat: parseFloat(s.lat), lng: parseFloat(s.lon) });
                                setSearchQuery('');
                                setSuggestions([]);
                              }}
                              className="w-full text-left px-5 py-4 hover:bg-white/5 transition-colors border-b border-white/5 last:border-none group flex items-start gap-4"
                            >
                              <div className="bg-white/5 p-2 rounded-xl group-hover:bg-teal/10 group-hover:text-teal text-white/30 transition-colors">
                                <MapPin size={16} />
                              </div>
                              <div className="flex-1">
                                <div className="text-[13px] text-white font-bold line-clamp-1">{s.display_name}</div>
                                <div className="text-[10px] text-white/30 flex items-center gap-2 mt-1 uppercase tracking-widest font-black">
                                  <AlertTriangle size={10} className="text-amber-500" /> {s.nearbyCrimes} nearby incidents
                                </div>
                              </div>
                              <ChevronRight size={14} className="text-white/10 group-hover:text-teal group-hover:translate-x-1 transition-all self-center" />
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
                <div className="absolute top-[110px] right-6 z-[1000]">
                   <button className="p-3 bg-[#050b1a]/55 backdrop-blur-2xl border-white/10 rounded-2xl text-white/60 hover:text-teal transition-all shadow-2xl">
                     <Maximize2 size={18} />
                   </button>
                </div>
                <MapContainer center={[9.96, 76.28]} zoom={13} zoomControl={false} className="h-full w-full bg-[#050b15] z-0" style={{ background: '#050b15' }}>
                  <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" attribution='&copy; CARTO' />
                  <HeatmapLayer crimes={filteredCrimes} />
                  <MapController flyTo={flyTo} />
                  <MapClickPopup crimes={crimes} />
                </MapContainer>
                <div className="absolute bottom-10 right-10 z-[1000]">
                  <div className="bg-[#050b1a]/55 backdrop-blur-3xl border-white/10 p-5 rounded-3xl shadow-[0_15px_40px_rgba(0,0,0,0.4)]">
                    <div className="text-[10px] font-black text-white/20 uppercase tracking-[3px] mb-4 border-b border-white/5 pb-2">Risk Density Gradient</div>
                    <div className="space-y-4">
                      <div className="flex justify-between items-end px-0.5">
                        <span className="text-[9px] font-black text-teal tracking-widest uppercase mb-1">Safe</span>
                        <span className="text-[9px] font-black text-[#ff5c7a] tracking-widest uppercase mb-1">Critical</span>
                      </div>
                      <div className="h-3 w-56 rounded-full bg-gradient-to-r from-teal via-yellow-400 to-[#ff5c7a] shadow-[0_0_15px_rgba(0,229,200,0.1)]" />
                    </div>
                  </div>
                </div>
                <div className="absolute bottom-10 left-10 z-[1000]">
                   <div className="bg-black/80 backdrop-blur-xl border border-[#00e5c8]/30 px-4 py-2 rounded-full text-[9px] font-black text-white flex items-center gap-2 uppercase tracking-[2px]">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00e5c8] opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00e5c8]"></span>
                      </span>
                      Quantum Surveillance Active
                   </div>
                </div>
              </GlassCard>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-sm font-black text-white flex items-center gap-3 tracking-[0.2em]">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                  </span>
                  LIVE CRIME FEED
                </h3>
                <div className="text-[10px] text-white/30 font-bold uppercase tracking-widest">Sorting by: Latest First</div>
              </div>
              <div className="flex overflow-x-auto gap-4 pb-4 no-scrollbar custom-scrollbar overflow-y-hidden">
                <AnimatePresence initial={false}>
                  {feedItems.map((item, idx) => (
                    <motion.div
                      key={item.id || idx} initial={{ opacity: 0, x: -20, scale: 0.95 }} animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.35, ease: "easeOut" }} className="flex-shrink-0 w-80"
                    >
                      <GlassCard className={`p-4 border-l-4 rounded-2xl flex flex-col gap-3 bg-[#050b1a]/55 backdrop-blur-md transition-all hover:bg-white/[0.08] ${
                        item.severity >= 4 ? 'border-l-red-500' : item.severity >= 3 ? 'border-l-orange-400' : 'border-l-teal'
                      }`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{getCrimeEmoji(item.crime_type)}</span>
                            <span className="text-xs font-black text-white tracking-wide uppercase">{item.crime_type}</span>
                          </div>
                          <span className="text-[10px] font-black text-white/30">{timeAgo(item.timestamp)}</span>
                        </div>
                        <div>
                          <div className="text-[10px] text-white/40 font-bold uppercase tracking-widest flex items-center gap-1 mb-1">
                            <MapPin size={10} className="text-teal" /> {item.areaResolved || 'Unknown Area'}
                          </div>
                          <p className="text-[11px] text-white/60 line-clamp-1 italic">{item.areaFullName || 'Verifying location details...'}</p>
                        </div>
                        <div className="flex items-center gap-2 pt-2 border-t border-white/5 mt-auto">
                          <div className={`text-[8px] font-black px-2 py-0.5 rounded-md uppercase tracking-[0.1em] ${
                            item.severity >= 4 ? 'bg-red-500/20 text-red-500' : item.severity >= 3 ? 'bg-orange-500/20 text-orange-500' : 'bg-teal/20 text-teal'
                          }`}>
                            {item.severity >= 4 ? 'CRITICAL' : item.severity >= 3 ? 'ELEVATED' : 'STABLE'}
                          </div>
                          <div className="text-[8px] text-white/20 font-bold ml-auto uppercase tracking-tighter">REF-ID: {item.id || 'XXX'}</div>
                        </div>
                      </GlassCard>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </PublicLayout>
      </div>
    </div>
  );
};

export default PublicHeatmap;