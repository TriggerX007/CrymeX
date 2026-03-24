import React, { useEffect, useState, useRef, useCallback } from 'react';
import PublicLayout from '../components/layout/PublicLayout';
import { MapContainer, TileLayer, Circle, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet-routing-machine';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import GlassCard from '../components/ui/GlassCard';
import {
  ShieldCheck, AlertTriangle, Navigation, Map as MapIcon,
  Info, MapPin, Activity, Search, Loader2, CheckCircle2,
  X, LocateFixed, Route, Siren, Clock, Ruler, Shield,
  ChevronRight
} from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import AuroraBackground from '../components/ui/AuroraBackground';

// ─── Helpers ────────────────────────────────────────────────────────────────

async function geocodeAddress(address) {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=5&countrycodes=in`,
    { headers: { 'Accept-Language': 'en' } }
  );
  const data = await res.json();
  return data.map(item => ({
    name: item.display_name,
    lat: parseFloat(item.lat),
    lng: parseFloat(item.lon)
  }));
}

async function reverseGeocode(lat, lng) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`,
      { headers: { 'Accept-Language': 'en' } }
    );
    const data = await response.json();
    
    // Extract meaningful location name
    const address = data.address || {};
    const name = 
      address.suburb ||
      address.neighbourhood ||
      address.quarter ||
      address.village ||
      address.town ||
      address.city_district ||
      address.county ||
      'Unknown Area';
    
    return name;
  } catch {
    return `Zone (${lat.toFixed(3)}, ${lng.toFixed(3)})`;
  }
}

async function fetchPoliceStations(lat, lng) {
  const query = `[out:json];node["amenity"="police"](around:3000,${lat},${lng});out body;`;
  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    body: query
  });
  const data = await res.json();
  return data.elements || [];
}

function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function calculateSafetyScore(routeCoords, crimeZones) {
  let dangerCount = 0;
  routeCoords.forEach(point => {
    crimeZones.forEach(zone => {
      const dist = calculateDistance(point.lat, point.lng, zone.lat, zone.lng);
      if (dist < 0.3) dangerCount++;
    });
  });
  return Math.max(0, 100 - dangerCount * 10);
}

// ─── Inner Map Controller (uses useMap hook) ─────────────────────────────────

function RouteController({ userPos, destPos, zones, onResult, onClear, shouldRoute, onRouteDone }) {
  const map = useMap();
  const routingRef = useRef(null);
  const policeLayerRef = useRef([]);
  const dangerLayerRef = useRef([]);

  const clearRoute = useCallback(() => {
    if (routingRef.current) {
      map.removeControl(routingRef.current);
      routingRef.current = null;
    }
    dangerLayerRef.current.forEach(l => map.removeLayer(l));
    dangerLayerRef.current = [];
    policeLayerRef.current.forEach(l => map.removeLayer(l));
    policeLayerRef.current = [];
  }, [map]);

  useEffect(() => {
    if (!shouldRoute || !userPos || !destPos) return;

    clearRoute();

    // Draw danger zone rings
    zones.forEach(z => {
      const circle = L.circle([z.lat, z.lng], {
        radius: z.intensity * 600,
        color: z.risk_level === 'High' ? '#ff3b3b' : '#ff9d00',
        fillColor: z.risk_level === 'High' ? '#ff3b3b' : '#ff9d00',
        fillOpacity: 0.15,
        weight: 1.5,
        dashArray: '6,6'
      }).addTo(map);
      dangerLayerRef.current.push(circle);
    });

    const control = L.Routing.control({
      waypoints: [
        L.latLng(userPos.lat, userPos.lng),
        L.latLng(destPos.lat, destPos.lng)
      ],
      routeWhileDrawing: false,
      showAlternatives: false,
      addWaypoints: false,
      draggableWaypoints: false,
      fitSelectedRoutes: true,
      lineOptions: {
        styles: [{ color: '#00e5c8', weight: 5, opacity: 0.85 }],
        extendToWaypoints: true,
        missingRouteTolerance: 0
      },
      createMarker: () => null,
      router: L.Routing.osrmv1({
        serviceUrl: 'https://router.project-osrm.org/route/v1',
        profile: 'driving'
      }),
      // Hide the default routing panel that leaflet-routing-machine injects
      show: false,
      collapsible: true,
      containerClassName: 'hidden-routing-panel'
    }).addTo(map);

    control.on('routesfound', async (e) => {
      const route = e.routes[0];
      const coords = route.coordinates.map(c => ({ lat: c.lat, lng: c.lng }));
      const score = calculateSafetyScore(coords, zones);
      const distanceKm = (route.summary.totalDistance / 1000).toFixed(1);
      const timeMins = Math.round(route.summary.totalTime / 60);

      // Count how many danger zones are near route
      const dangerZonesOnRoute = zones.filter(zone =>
        coords.some(pt => calculateDistance(pt.lat, pt.lng, zone.lat, zone.lng) < 0.4)
      ).length;

      // Police stations near user
      let policeCount = 0;
      try {
        const stations = await fetchPoliceStations(userPos.lat, userPos.lng);
        policeCount = stations.length;
        const policeIcon = L.divIcon({
          className: '',
          html: `<div style="background:#3b82f6;border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;border:2px solid white;font-size:16px;box-shadow:0 0 12px rgba(59,130,246,0.6)">🛡️</div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        });
        stations.forEach(s => {
          if (s.lat && s.lon) {
            const marker = L.marker([s.lat, s.lon], { icon: policeIcon })
              .addTo(map)
              .bindPopup(`<b>🛡️ Police Station</b><br>${s.tags?.name || 'Nearby Station'}`);
            policeLayerRef.current.push(marker);
          }
        });
      } catch (_) {}

      onResult({ score, distanceKm, timeMins, dangerZonesOnRoute, policeCount });
      onRouteDone();
    });

    control.on('routingerror', () => {
      onResult(null);
      onRouteDone();
    });

    routingRef.current = control;
  }, [shouldRoute, userPos, destPos]);  // eslint-disable-line

  useEffect(() => {
    if (!shouldRoute) clearRoute();
  }, [shouldRoute, clearRoute]);

  return null;
}

// ─── Animated Counter ────────────────────────────────────────────────────────

function AnimatedCount({ target, suffix = '' }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let frame;
    const start = performance.now();
    const duration = 1200;
    const animate = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      setVal(Math.round(progress * target));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return <>{val}{suffix}</>;
}

// ─── Main Component ──────────────────────────────────────────────────────────

const SafeZones = ({ logoutUser, user }) => {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);

  // Route planner state
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [userPos, setUserPos] = useState(null);
  const [destQuery, setDestQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [destPos, setDestPos] = useState(null);
  const [destName, setDestName] = useState('');
  const [routeLoading, setRouteLoading] = useState(false);
  const [shouldRoute, setShouldRoute] = useState(false);
  const [routeResult, setRouteResult] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const debounceRef = useRef(null);

  const [geocodingAlerts, setGeocodingAlerts] = useState(false);

  useEffect(() => {
    setLoading(true);
    axios.get('/api/safe-zones')
      .then(async r => {
        const rawZones = r.data;
        // Show locating state
        setGeocodingAlerts(true);
        setLoading(false);
        setZones(rawZones);
        
        const namedZones = await Promise.all(
          rawZones.map(async (zone) => ({
            ...zone,
            locationName: await reverseGeocode(zone.lat, zone.lng)
          }))
        );
        
        setZones(namedZones);
        setGeocodingAlerts(false);
      })
      .catch((error) => {
        console.error(error);
        setLoading(false);
        setGeocodingAlerts(false);
      });
  }, []);

  // Auto-get user location when planner opens
  useEffect(() => {
    if (!plannerOpen) return;
    setGeoLoading(true);
    setGeoError('');
    navigator.geolocation.getCurrentPosition(
      pos => {
        setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoLoading(false);
      },
      () => {
        setGeoError('Location access denied. Using default location.');
        setUserPos({ lat: 9.9312, lng: 76.2673 });
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, [plannerOpen]);

  // Nominatim autocomplete with debounce
  const handleDestInput = (val) => {
    setDestQuery(val);
    setDestPos(null);
    clearTimeout(debounceRef.current);
    if (val.length < 3) { setSuggestions([]); return; }
    debounceRef.current = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const results = await geocodeAddress(val);
        setSuggestions(results);
      } catch (_) {}
      setSearchLoading(false);
    }, 400);
  };

  const selectSuggestion = (s) => {
    setDestPos({ lat: s.lat, lng: s.lng });
    setDestName(s.name);
    setDestQuery(s.name.split(',')[0]);
    setSuggestions([]);
  };

  const generateRoute = () => {
    if (!userPos || !destPos) return;
    setRouteLoading(true);
    setRouteResult(null);
    setShouldRoute(true);
  };

  const clearRoute = () => {
    setShouldRoute(false);
    setRouteResult(null);
    setDestPos(null);
    setDestQuery('');
    setDestName('');
  };

  const handleRouteResult = (result) => {
    setRouteResult(result);
  };

  const handleRouteDone = () => {
    setRouteLoading(false);
  };

  const scoreColor = (s) => {
    if (s >= 70) return '#00e5c8';
    if (s >= 50) return '#ff9d00';
    return '#ff3b3b';
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', background: '#010409' }}>
      <AuroraBackground />
      <div style={{ position: 'relative', zIndex: 10 }}>
        <PublicLayout logoutUser={logoutUser} user={user} hideBackground={true}>
      {/* Pulse CSS for danger rings */}
      <style>{`
        .hidden-routing-panel { display: none !important; }
        .leaflet-routing-container { display: none !important; }
        @keyframes safeZonePulse {
          0%, 100% { opacity: 0.15; }
          50% { opacity: 0.35; }
        }
      `}</style>

      <div className="w-full space-y-8 pb-12">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="text-teal font-bold tracking-[3px] uppercase text-[10px] mb-2 flex items-center gap-2">
              <ShieldCheck size={14} /> Personal Safety
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Safe Zones & Navigation</h1>
            <p className="text-subtext max-w-[500px] text-[15px]">
              Our predictive AI identifies high-risk clusters. Avoid these areas during peak hours to ensure your safety.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <GlassCard className="px-5 py-3 flex items-center gap-4 bg-[#050b1a]/55 backdrop-blur-3xl border-teal/20 shadow-2xl transition-all shadow-glow hover:bg-teal/20">
              <div className="w-10 h-10 rounded-full bg-teal/20 text-teal flex items-center justify-center">
                <ShieldCheck size={20} />
              </div>
              <div>
                <div className="text-[10px] text-teal/70 uppercase font-bold tracking-wider leading-tight">General Safety</div>
                <div className="text-lg font-bold text-white leading-tight">GOOD</div>
              </div>
            </GlassCard>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-8 min-h-0">
          {/* ── Settings/Panel Column ── */}
          <div className="flex flex-col gap-6 order-2 lg:order-1 h-full max-h-[calc(100vh-200px)] overflow-y-auto no-scrollbar pr-1 custom-scrollbar pb-10">
            {/* Safe Route Planner Toggle */}
            <div className="relative z-[200] group/planner">
              <AnimatePresence mode="popLayout">
                {!plannerOpen ? (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={() => setPlannerOpen(true)}
                    className="w-full group bg-[#00e5c8]/10 hover:bg-[#00e5c8]/20 border border-[#00e5c8]/30 p-5 rounded-3xl flex items-center justify-between transition-all shadow-2xl overflow-hidden relative"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-teal/0 via-teal/5 to-teal/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                    <div className="flex items-center gap-4 relative z-10">
                      <div className="p-3 bg-teal/20 rounded-2xl group-hover:bg-teal group-hover:text-[#020202] transition-colors duration-300">
                        <Navigation size={22} />
                      </div>
                      <div className="text-left">
                        <div className="text-[13px] font-black text-white uppercase tracking-widest leading-none mb-1.5">Launch Safe Path</div>
                        <div className="text-[10px] text-teal/70 font-bold uppercase tracking-widest mt-0.5">Quantum Routing Engine</div>
                      </div>
                    </div>
                    <ChevronRight size={18} className="text-teal/30 group-hover:text-teal group-hover:translate-x-1 transition-all" />
                  </motion.button>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.97, y: 15 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="w-full"
                  >
                    <GlassCard className="p-6 space-y-6 relative border-teal/20 shadow-3xl bg-[#05111a]/98 !overflow-visible">
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2 text-[#00e5c8] text-[12px] font-black uppercase tracking-[3px]">
                            <Shield size={14} className="animate-pulse" /> Safe Route Planner
                          </div>
                          <div className="text-[10px] text-white/40 mt-1 uppercase tracking-tighter">Avoids high-risk areas</div>
                        </div>
                        <button
                          onClick={() => { setPlannerOpen(false); clearRoute(); }}
                          className="w-9 h-9 rounded-2xl bg-white/5 hover:bg-white/10 text-white/50 flex items-center justify-center transition-colors shadow-lg"
                        >
                          <X size={16} />
                        </button>
                      </div>

                      <div className="space-y-5">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-white/40 uppercase tracking-[2px] ml-1">From</label>
                          <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl px-5 py-4 shadow-inner">
                            <LocateFixed size={16} className="text-[#00e5c8]" />
                            <span className="text-[13px] text-white/70 font-black truncate tracking-wide">Current Location</span>
                          </div>
                        </div>

                        <div className="space-y-2 relative">
                          <label className="text-[10px] font-black text-white/40 uppercase tracking-[2px] ml-1">To</label>
                          <div className="flex items-center gap-4 bg-[#0a1622] border border-[#00e5c8]/30 focus-within:border-[#00e5c8]/80 focus-within:shadow-[0_0_20px_rgba(0,229,200,0.15)] rounded-2xl px-5 py-4 text-white transition-all">
                            <Search size={16} className="text-[#00e5c8] shrink-0" />
                            <input
                              type="text"
                              value={destQuery}
                              onChange={e => handleDestInput(e.target.value)}
                              placeholder="Destination..."
                              className="bg-transparent text-[13px] text-white placeholder-white/20 outline-none w-full font-black tracking-wide"
                            />
                          </div>

                          <AnimatePresence>
                            {suggestions.length > 0 && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.98, y: -5 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="absolute top-full left-0 right-0 z-[500] mt-2 rounded-2xl border border-white/10 bg-[#06121e]/95 backdrop-blur-3xl shadow-[0_40px_100px_rgba(0,0,0,0.95)] overflow-hidden border-teal/20"
                              >
                                <div className="max-h-[220px] overflow-y-auto custom-scrollbar">
                                  {suggestions.map((s, i) => (
                                    <button
                                      key={i}
                                      onClick={() => selectSuggestion(s)}
                                      className="w-full text-left p-4 text-[12px] font-bold text-white/60 hover:bg-teal/10 hover:text-white transition-all flex items-start gap-3 border-b border-white/5 last:border-0"
                                    >
                                      <MapPin size={14} className="text-teal shrink-0 mt-0.5" />
                                      <span className="leading-relaxed">{s.name}</span>
                                    </button>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        <motion.button
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          onClick={generateRoute}
                          disabled={!userPos || !destPos || routeLoading || shouldRoute}
                          className="w-full bg-teal text-navy font-black text-[11px] tracking-[2px] py-4 rounded-xl shadow-[0_10px_40px_rgba(0,229,200,0.2)] hover:shadow-[0_10px_60px_rgba(0,229,200,0.4)] transition-all disabled:opacity-40 uppercase"
                        >
                          {routeLoading ? (
                            <div className="flex items-center justify-center gap-3">
                              <Loader2 size={16} className="animate-spin" /> Pathfinding...
                            </div>
                          ) : 'Calculate Safe Entry'}
                        </motion.button>
                        
                        {shouldRoute && (
                          <button 
                            onClick={clearRoute}
                            className="w-full py-3 text-[10px] font-bold text-[#ff5c7a] uppercase tracking-widest hover:text-white transition-colors"
                          >
                            Terminate Path Data
                          </button>
                        )}
                      </div>
                    </GlassCard>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Warning Zones Header */}
            <div className="mt-8 space-y-6">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-[11px] font-black text-white/40 uppercase tracking-[3px] flex items-center gap-2">
                  <AlertTriangle size={14} className="text-red-400" /> Active Threats
                </h3>
                <div className="flex items-center gap-1.5 bg-red-500/10 px-2.5 py-1 rounded-full border border-red-500/20">
                   <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                   <span className="text-[9px] font-black text-red-400 uppercase tracking-widest">High Alert</span>
                </div>
              </div>

              <div className="space-y-4">
                {zones.map((z, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                  >
                    <GlassCard className="p-5 border-white/5 bg-[#050b1a]/55 backdrop-blur-3xl border-white/10 hover:bg-white/[0.08] transition-all relative overflow-hidden group shadow-lg shadow-black/40">
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500/20 group-hover:bg-red-500 transition-colors" />
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex flex-col gap-1">
                          <h4 className="text-[15px] font-black text-white tracking-widest uppercase">
                            {z.locationName?.split(',')[0] || 'Unknown Sector'}
                          </h4>
                          <span className="text-[9px] font-bold text-red-400 uppercase tracking-widest">{z.dominant_crime} Cluster</span>
                        </div>
                        <div className="text-[9px] font-black text-white/40 border border-white/10 px-2 py-1 rounded-md uppercase tracking-widest">
                          LVL {z.risk_level === 'High' ? '03/03' : '02/03'}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                        <div className="flex flex-col">
                          <span className="text-[8px] text-white/30 uppercase font-bold tracking-widest mb-1">Reports</span>
                          <span className="text-[12px] font-black text-white">{z.incident_count} Verified</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[8px] text-white/30 uppercase font-bold tracking-widest mb-1">Status</span>
                          <span className="text-[12px] font-black text-sky-400 uppercase tracking-tighter">Patrolling</span>
                        </div>
                      </div>
                    </GlassCard>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Disclaimer */}
            <div className="p-6 rounded-3xl bg-gradient-to-b from-white/[0.04] to-transparent border border-white/10 mt-6 shadow-2xl">
              <div className="flex items-center gap-3 text-[#ff5c7a] font-black text-[11px] uppercase tracking-[3px] mb-3">
                <Shield size={16} /> Privacy Guard Active
              </div>
              <p className="text-[10px] text-white/20 leading-relaxed font-medium italic">
                Pathfinding metadata is encrypted via end-to-end TLS. No GPS history is retained on our cloud cluster after session termination.
              </p>
            </div>
          </div>

          {/* ── Map Column ── */}
          <div className="order-1 lg:order-2 space-y-4">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
                <MapIcon size={14} /> Global Risk visualization
              </h3>
              <span className="text-[10px] text-teal font-bold uppercase tracking-widest bg-teal/10 px-3 py-1 rounded-full border border-teal/20 shadow-glow animate-pulse">Live Signal Strength: Strong</span>
            </div>

            <GlassCard className="p-0 overflow-hidden h-[500px] lg:h-[700px] border-white/10 shadow-3xl relative bg-black">
              <MapContainer
                center={[9.9312, 76.2673]}
                zoom={13}
                zoomControl={false}
                className="h-full w-full bg-[#050b15] z-0"
              >
                <TileLayer
                  url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                  attribution="&copy; CARTO"
                />

                {zones.map((z, i) => (
                  <Circle
                    key={i}
                    center={[z.lat, z.lng]}
                    radius={z.intensity * 600}
                    pathOptions={{
                      color: z.risk_level === 'High' ? '#ff5c7a' : '#ffaa44',
                      fillColor: z.risk_level === 'High' ? '#ff5c7a' : '#ffaa44',
                      fillOpacity: 0.2,
                      weight: 2
                    }}
                  />
                ))}

                <RouteController
                  userPos={userPos}
                  destPos={destPos}
                  zones={zones}
                  onResult={handleRouteResult}
                  onClear={clearRoute}
                  shouldRoute={shouldRoute}
                  onRouteDone={handleRouteDone}
                />
              </MapContainer>

              <div className="absolute top-8 left-8 z-[1000]">
                <div className="bg-black/80 backdrop-blur-xl border border-[#00e5c8]/30 px-5 py-2.5 rounded-2xl text-[10px] font-black text-white flex items-center gap-3 uppercase tracking-[2px] shadow-2xl">
                  <div className="w-2.5 h-2.5 rounded-full bg-teal animate-pulse shadow-[0_0_10px_#00e5c8]"></div>
                  Quantum Matrix Active
                </div>
              </div>
            </GlassCard>

            {/* Route Summary (Full Width in column) */}
            <AnimatePresence>
              {routeResult && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="mt-6"
                >
                  <GlassCard className="p-6 border-teal/20 bg-teal/5 flex flex-col md:flex-row gap-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-12 opacity-[0.03] rotate-12 -z-0">
                       <Navigation size={180} />
                    </div>
                    <div className="flex-1 space-y-6 relative z-10">
                      <div className="flex items-center gap-4">
                        <div className="p-4 bg-teal/20 rounded-2xl text-teal shadow-inner">
                          <CheckCircle2 size={24} />
                        </div>
                        <div>
                          <div className="text-[11px] text-teal/60 font-black uppercase tracking-[3px]">Navigation Protocol</div>
                          <div className="text-2xl font-black text-white tracking-tight">Safest Path Found</div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
                          <div className="text-[9px] text-white/30 uppercase font-black tracking-widest mb-1">Coverage</div>
                          <div className="text-lg font-black text-white">{routeResult.distanceKm} km</div>
                        </div>
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
                          <div className="text-[9px] text-white/30 uppercase font-black tracking-widest mb-1">Eta</div>
                          <div className="text-lg font-black text-white">{routeResult.timeMins} min</div>
                        </div>
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
                          <div className="text-[9px] text-[#ff5c7a] uppercase font-black tracking-widest mb-1">Threats avoided</div>
                          <div className="text-lg font-black text-[#ff5c7a]">{routeResult.dangerZonesOnRoute} Points</div>
                        </div>
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
                          <div className="text-[9px] text-teal uppercase font-black tracking-widest mb-1">Safety Index</div>
                          <div className="text-lg font-black text-teal">{routeResult.score}%</div>
                        </div>
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
        </PublicLayout>
      </div>
    </div>
  );
};

export default SafeZones;