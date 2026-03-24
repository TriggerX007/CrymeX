import React, { useEffect, useState } from 'react';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from 'react-leaflet';
import { useSearchParams } from 'react-router-dom';
import HeatmapLayer from '../components/HeatmapLayer';
import GovLayout from '../components/layout/GovLayout';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import 'leaflet/dist/leaflet.css';

// Custom Marker Factory
function createCrimeMarker(crimeType) {
  const iconMap = {
    'Theft': '🛒', 'Burglary': '🏠', 'Assault': '👊', 'Physical Harm': '🩸',
    'Robbery': '🔫', 'Armed Robbery': '🚔', 'Cyber Crime': '💻', 'Fraud': '💳',
    'Vandalism': '🔨', 'Property Vandalism': '🏚️', 'Drug': '💊', 'Emergency SOS': '🚨', 'Other': '⚠️'
  };

  let icon = '⚠️';
  for (const [key, value] of Object.entries(iconMap)) {
    if (crimeType.toLowerCase().includes(key.toLowerCase())) {
      icon = value;
      break;
    }
  }

  const isSOS = crimeType === 'Emergency SOS';

  return L.divIcon({
    className: 'custom-crime-marker',
    html: `
      <div style="position: relative; width: 44px; height: 54px; display: flex; flex-direction: column; align-items: center; ${isSOS ? 'animation: marker-pulse 2s infinite;' : ''}">
        <div style="
          width: 44px; height: 44px;
          background: linear-gradient(135deg, ${isSOS ? '#ff2a55' : '#ff3b3b'}, ${isSOS ? '#cc0022' : '#cc0000'});
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          border: 3px solid rgba(255,255,255,0.4);
          box-shadow: 0 4px 15px rgba(255,59,59,0.5), 0 0 0 3px rgba(255,59,59,0.2);
          display: flex; align-items: center; justify-content: center; position: relative;
        ">
          <span style="transform: rotate(45deg); font-size: 18px; position: absolute; filter: drop-shadow(0 0 2px rgba(255,255,255,0.5));">${icon}</span>
        </div>
        <div style="width: 6px; height: 10px; background: ${isSOS ? '#cc0022' : '#cc0000'}; clip-path: polygon(50% 100%, 0 0, 100% 0); margin-top: -2px;"></div>
      </div>
    `,
    iconSize: [44, 54],
    iconAnchor: [22, 54],
    popupAnchor: [0, -54]
  });
}

const legendCategories = [
  { id: 'Theft', label: 'Theft / Burglary', emoji: '🛒', matches: ['theft', 'burglary'] },
  { id: 'Assault', label: 'Assault', emoji: '👊', matches: ['assault', 'harm'] },
  { id: 'Robbery', label: 'Armed Robbery', emoji: '🔫', matches: ['robbery', 'gun'] },
  { id: 'Cyber', label: 'Cyber Crime', emoji: '💻', matches: ['cyber', 'fraud'] },
  { id: 'Vandalism', label: 'Property Vandalism', emoji: '🔨', matches: ['vandalism'] },
  { id: 'Drug', label: 'Drug Related', emoji: '💊', matches: ['drug'] },
  { id: 'Other', label: 'Other Incident', emoji: '⚠️', matches: ['other', 'emergency'] }
];

const CrimePopupContent = ({ c, i, locationCache, setLocationCache }) => {
  const [locationName, setLocationName] = useState('Locating...');

  useEffect(() => {
    const key = `${c.latitude},${c.longitude}`;
    if (locationCache[key]) {
      setLocationName(locationCache[key]);
      return;
    }
    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${c.latitude}&lon=${c.longitude}`)
      .then(res => res.json())
      .then(data => {
        const name = 
          data.address?.suburb ||
          data.address?.neighbourhood ||
          data.address?.road ||
          data.address?.city ||
          'Unknown Location';
        setLocationName(name);
        setLocationCache(prev => ({ ...prev, [key]: name }));
      })
      .catch(() => setLocationName('Unknown Location'));
  }, [c.latitude, c.longitude, locationCache, setLocationCache]);

  return (
    <div className="p-4 bg-[#050b15]/60 backdrop-blur-2xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#ff3b3b] to-red-900"></div>
      <div className="flex items-center justify-between mb-4">
         <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black tracking-widest uppercase border ${c.status === 'Verified' ? 'text-[#00ff9d] border-[#00ff9d]/30 bg-[#00ff9d]/10' : 'text-[#ff9d00] border-[#ff9d00]/30 bg-[#ff9d00]/10'}`}>
           {c.status}
         </span>
         <span className="text-[10px] text-white/30 font-mono font-bold tracking-tighter">REF# {c.id || i}</span>
      </div>
      <h3 className="text-white text-lg font-black tracking-tight mb-2 uppercase leading-none font-sans">{c.crime_type}</h3>
      <div className="flex items-center gap-4 mb-4 border-y border-white/5 py-3">
         <div className="flex flex-col gap-1">
            <span className="text-[9px] text-white/20 uppercase font-black tracking-widest">Severity Rank</span>
            <div className="flex gap-1">
               {[1,2,3,4,5].map(tick => (
                 <div key={tick} className={`w-2 h-2 rounded-full border border-white/5 ${tick <= (c.severity || 1) ? (c.severity > 3 ? 'bg-red shadow-[0_0_8px_red]' : 'bg-[#00ff9d] shadow-[0_0_8px_#00ff9d]') : 'bg-white/5'}`}></div>
               ))}
            </div>
         </div>
      </div>
      <div className="flex items-center justify-between opacity-60">
         <div className="flex items-center gap-1.5 text-[10px] text-white font-bold uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-white/20"></span> Log Time
         </div>
         <div className="text-[11px] text-white font-black font-mono">{c.timestamp?.split(' ')[1] || 'LIVE'}</div>
      </div>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 12px',
        background: 'rgba(255,255,255,0.05)',
        borderRadius: '8px',
        marginTop: '8px'
      }}>
        <span>📍</span>
        <span style={{ fontSize: '13px', color: '#00e5c8', fontWeight: '600' }}>
          {locationName}
        </span>
      </div>
    </div>
  );
};

const MapRecenter = ({ lat, lng }) => {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) {
      map.setView([lat, lng], 17); // Precision zoom to pinpoint level
    }
  }, [lat, lng, map]);
  return null;
};

const GovHeatmap = ({ logoutUser, user }) => {
  const [crimes, setCrimes] = useState([]);
  const [locationCache, setLocationCache] = useState({});
  const [sosAlerts, setSosAlerts] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0 });
  const [filter, setFilter] = useState('all');
  const [isMobileLegendOpen, setIsMobileLegendOpen] = useState(false);
  const [searchParams] = useSearchParams();
  
  const targetLat = searchParams.get('lat');
  const targetLng = searchParams.get('lng');

  const initialCenter = targetLat && targetLng ? [parseFloat(targetLat), parseFloat(targetLng)] : [9.96, 76.28];

  const fetchData = () => {
    axios.get('/api/crimes').then(r => setCrimes(r.data)).catch(console.error);
    axios.get('/api/stats').then(r => setStats(r.data)).catch(console.error);
    axios.get('/api/sos-alerts').then(r => setSosAlerts(r.data)).catch(console.error);
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const getFilteredCrimes = () => {
    if (filter === 'all') return crimes;
    const category = legendCategories.find(c => c.id === filter);
    if (!category) return crimes;
    return crimes.filter(crime => 
      category.matches.some(m => crime.crime_type.toLowerCase().includes(m))
    );
  };

  const filteredCrimes = getFilteredCrimes();
  const sosCrimes = filteredCrimes.filter(c => c.crime_type === 'Emergency SOS');

  const getCategoryCount = (matches) => {
    return crimes.filter(crime => 
      matches.some(m => crime.crime_type.toLowerCase().includes(m))
    ).length;
  };

  return (
    <GovLayout logoutUser={logoutUser} user={user}>
      <div className="h-[calc(100vh-6rem)] flex flex-col relative overflow-hidden bg-[#020617] font-sans">
        {/* Top Intelligence Grid */}
        <motion.div
          initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between px-8 py-5 bg-[#050b15]/90 backdrop-blur-3xl border-b border-[#00e6ff]/20 z-[1100] shadow-[0_10px_40px_rgba(0,0,0,0.7)]"
        >
          <div className="flex items-center gap-6">
            <div>
              <h1 className="text-2xl font-black tracking-[4px] uppercase m-0 text-white drop-shadow-[0_0_15px_rgba(0,230,255,0.4)]">
                Command Heatmap
              </h1>
              <div className="flex items-center gap-4 mt-2">
                 <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-teal/10 border border-teal/20 text-[10px] font-black text-teal uppercase tracking-widest">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal animate-pulse"></span> Spatial Uplink Active
                 </div>
                 <p className="text-white/30 text-[9px] tracking-[2px] uppercase font-bold m-0">Sector Grid // Region A-12</p>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="bg-white/5 border border-white/10 rounded-2xl px-5 py-2.5 text-center shadow-inner hover:border-teal/30 transition-colors group">
              <div className="text-white/40 text-[9px] tracking-[3px] font-black uppercase mb-1">Live Incidents</div>
              <div className="text-white text-2xl font-black group-hover:text-teal transition-colors">{filteredCrimes.length}</div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl px-5 py-2.5 text-center relative overflow-hidden shadow-inner hover:border-orange-400/30 transition-colors group">
               {sosCrimes.length > 0 && (
                 <div className="absolute top-0 right-0 w-2 h-2 bg-red animate-pulse rounded-full m-2 shadow-[0_0_10px_#ff3b3b]"></div>
               )}
              <div className="text-white/40 text-[9px] tracking-[3px] font-black uppercase mb-1">High Risk</div>
              <div className="text-orange-400 text-2xl font-black group-hover:text-orange-300 transition-colors">{stats.pending}</div>
            </div>
          </div>
        </motion.div>

        <div className="flex-1 relative flex">
          {/* Map Section */}
          <div className="flex-1 relative">
            <MapContainer center={initialCenter} zoom={initialCenter[0] === 9.96 ? 13 : 17} zoomControl={false} className="h-full w-full z-0" style={{ background: '#020617' }}>
              <MapRecenter lat={targetLat} lng={targetLng} />
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; CARTO'
              />
              <HeatmapLayer crimes={filteredCrimes} />

              {/* Crime Markers */}
              {filteredCrimes.map((c, i) => (
                <Marker 
                  key={`crime-${c.id || i}`} 
                  position={[c.latitude, c.longitude]} 
                  icon={createCrimeMarker(c.crime_type)}
                >
                  <Popup closeButton={false} minWidth={240}>
                    <CrimePopupContent c={c} i={i} locationCache={locationCache} setLocationCache={setLocationCache} />
                  </Popup>
                </Marker>
              ))}
              {/* SOS Alerts Markers */}
              {sosAlerts.map((sos, idx) => (
                <React.Fragment key={`sos-${sos.id || idx}`}>
                  <CircleMarker 
                    center={[sos.latitude, sos.longitude]}
                    radius={15}
                    pathOptions={{ color: '#ff3b3b', fillColor: '#ff3b3b', fillOpacity: 0.6, weight: 2, className: 'sos-pulse' }}
                  >
                    <Popup closeButton={false} minWidth={220}>
                      <div className="p-5 bg-[#050b15]/95 backdrop-blur-3xl rounded-3xl border-2 border-red-500/50 shadow-[0_0_50px_rgba(239,68,68,0.4)]">
                        <div className="text-red-500 text-[10px] font-black uppercase tracking-[4px] mb-3 flex items-center gap-2">
                           <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                           Active SOS: {sos.alert_type}
                        </div>
                        <h4 className="text-white text-lg font-black uppercase tracking-tight mb-2">
                           {sos.reporter_name || 'Civic Operative'}
                        </h4>
                        <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20 mb-4">
                           <p className="text-[11px] text-red-400 font-bold mb-1 uppercase tracking-widest">Incident Zone</p>
                           <p className="text-[13px] text-white font-black leading-tight">{sos.location_name || 'Precise GPS Coordinates'}</p>
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-white/40 font-black uppercase tracking-widest pt-2 border-t border-white/5">
                           <span>LAT: {sos.latitude.toFixed(4)}</span>
                           <span>LNG: {sos.longitude.toFixed(4)}</span>
                        </div>
                      </div>
                    </Popup>
                  </CircleMarker>
                </React.Fragment>
              ))}
            </MapContainer>

            {/* Mobile Legend Floating Button */}
            <button
               onClick={() => setIsMobileLegendOpen(true)}
               className="lg:hidden fixed bottom-10 left-1/2 -translate-x-1/2 px-6 py-3.5 bg-teal text-[#050b15] font-black text-sm uppercase tracking-[2px] rounded-2xl shadow-[0_15px_30px_rgba(0,229,200,0.4)] z-[2000] active:scale-95 transition-all"
            >
               📋 Legend
            </button>
          </div>

          {/* Desktop Legend Panel */}
          <motion.div 
             initial={{ x: 300 }} animate={{ x: 0 }}
             className="hidden lg:flex flex-col w-[260px] bg-[#050b15]/85 backdrop-blur-3xl border-l border-white/10 z-[1000] p-6 shadow-[-15px_0_50px_rgba(0,0,0,0.5)] h-full overflow-y-auto custom-scrollbar"
          >
             <div className="mb-8">
               <h2 className="text-[#00e5c8] text-[11px] font-black tracking-[5px] uppercase mb-1 drop-shadow-[0_0_8px_rgba(0,229,200,0.4)]">Crime Index</h2>
               <p className="text-white/20 text-[9px] uppercase font-bold tracking-widest m-0">Select category to filter map</p>
               <div className="w-12 h-[2px] bg-teal mt-4 rounded-full"></div>
             </div>

             <div className="flex flex-col gap-2">
                <button
                   onClick={() => setFilter('all')}
                   className={`flex items-center justify-between w-full h-11 px-4 rounded-xl text-left transition-all border ${filter === 'all' ? 'bg-teal/10 border-teal/40 text-teal' : 'bg-white/5 border-transparent text-white/50 hover:bg-white/[0.08]'}`}
                >
                   <span className="text-[12px] font-black uppercase tracking-widest">Show All</span>
                   <span className="text-[11px] font-mono font-bold opacity-60">{crimes.length}</span>
                </button>

                <div className="my-4 h-[1px] bg-white/5"></div>

                {legendCategories.map(cat => {
                   const count = getCategoryCount(cat.matches);
                   const isActive = filter === cat.id;
                   return (
                     <button
                        key={cat.id}
                        onClick={() => setFilter(isActive ? 'all' : cat.id)}
                        className={`flex items-center gap-3 w-full h-14 pl-2 pr-4 rounded-2xl transition-all relative group overflow-hidden ${isActive ? 'bg-teal/[0.08]' : 'hover:bg-white/5'}`}
                     >
                        {isActive && <div className="absolute left-0 top-2 bottom-2 w-[4px] bg-teal rounded-r-full shadow-[0_0_10px_teal]"></div>}
                        
                        {/* Mini Pin Icon */}
                        <div className="w-10 h-10 shrink-0 relative flex flex-col items-center justify-center scale-75">
                           <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#ff3b3b] to-[#cc0000] flex items-center justify-center border-2 border-white/30 shadow-lg">
                              <span className="text-[14px]">{cat.emoji}</span>
                           </div>
                           <div className="w-[3px] h-2 bg-[#cc0000] -mt-0.5 clip-path-teardrop"></div>
                        </div>

                        <span className={`flex-1 text-[11px] font-black uppercase tracking-tight text-left leading-tight ${isActive ? 'text-white' : 'text-white/40 group-hover:text-white/80'}`}>
                           {cat.label}
                        </span>

                        <div className={`px-2 py-0.5 rounded-lg text-[9px] font-black font-mono border transition-all ${isActive ? 'bg-teal/20 border-teal/40 text-teal' : 'bg-white/5 border-white/10 text-white/20 group-hover:text-white/40'}`}>
                           {count}
                        </div>
                     </button>
                   );
                })}
             </div>
          </motion.div>

          {/* Mobile Bottom Legend Sheet */}
          <AnimatePresence>
            {isMobileLegendOpen && (
              <>
                <motion.div 
                   initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                   onClick={() => setIsMobileLegendOpen(false)}
                   className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-[2500]"
                />
                <motion.div
                   initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
                   transition={{ type: "spring", damping: 25, stiffness: 200 }}
                   className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#050b15] border-t border-white/10 rounded-t-[32px] p-8 z-[2600] maxHeight-[80vh] overflow-y-auto"
                >
                   <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mb-8" onClick={() => setIsMobileLegendOpen(false)}></div>
                   <div className="mb-8">
                     <h2 className="text-[#00e5c8] text-sm font-black tracking-[4px] uppercase mb-1">Crime Index</h2>
                     <p className="text-white/30 text-[10px] uppercase font-bold tracking-widest">Tap to filter Intelligence Map</p>
                   </div>
                   <div className="flex flex-col gap-3">
                      <button onClick={() => { setFilter('all'); setIsMobileLegendOpen(false); }} className={`h-14 px-6 rounded-2xl font-black text-xs uppercase tracking-widest border transition-all ${filter === 'all' ? 'bg-teal border-teal text-[#050b15]' : 'bg-white/5 border-white/10 text-white/40'}`}>All Incidents ({crimes.length})</button>
                      {legendCategories.map(cat => {
                        const count = getCategoryCount(cat.matches);
                        const isActive = filter === cat.id;
                        return (
                          <button key={cat.id} onClick={() => { setFilter(isActive ? 'all' : cat.id); setIsMobileLegendOpen(false); }} className={`flex items-center gap-4 h-16 pl-3 pr-6 rounded-[24px] border transition-all ${isActive ? 'bg-teal/10 border-teal text-teal' : 'bg-white/5 border-white/10 text-white/40'}`}>
                             <div className="w-12 h-12 rounded-full bg-red/20 border border-red/40 flex items-center justify-center text-xl shrink-0">{cat.emoji}</div>
                             <span className="flex-1 font-black uppercase text-xs tracking-tight">{cat.label}</span>
                             <span className="font-mono font-bold text-xs opacity-60">{count}</span>
                          </button>
                        );
                      })}
                   </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .leaflet-popup-content-wrapper { background: transparent !important; box-shadow: none !important; padding: 0 !important; }
        .leaflet-popup-content { margin: 0 !important; width: auto !important; }
        .leaflet-popup-tip { background: rgba(10, 20, 40, 0.9) !important; backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255,0.15); }
        .clip-path-teardrop { clip-path: polygon(50% 100%, 0 0, 100% 0); }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        
        @keyframes sos-pulse-anim {
          0% { stroke-width: 2; fill-opacity: 0.6; }
          50% { stroke-width: 8; fill-opacity: 0.3; }
          100% { stroke-width: 2; fill-opacity: 0.6; }
        }
        .sos-pulse {
          animation: sos-pulse-anim 1.5s infinite ease-in-out;
        }
      ` }} />
    </GovLayout>
  );
};

export default GovHeatmap;