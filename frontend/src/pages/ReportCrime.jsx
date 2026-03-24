import React, { useState, useEffect } from 'react';
import PublicLayout from '../components/layout/PublicLayout';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { motion } from 'framer-motion';
import GlassCard from '../components/ui/GlassCard';
import axios from 'axios';
import L from 'leaflet';
import { Send, CheckCircle, MapPin, AlertCircle, ShieldAlert, History, Info } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import AuroraBackground from '../components/ui/AuroraBackground';

// Fix leaflet default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

async function reverseGeocode(lat, lng) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`,
      { headers: { 'Accept-Language': 'en' } }
    );
    const data = await response.json();
    const address = data.address || {};
    const name = 
      address.road ||
      address.suburb ||
      address.neighbourhood ||
      address.quarter ||
      address.village ||
      address.town ||
      address.city_district ||
      'Unknown Area';
    
    const city = address.city || address.town || '';
    return city && name !== city ? `${name}, ${city}` : name;
  } catch {
    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  }
}

const LocationPicker = ({ position, setPosition }) => {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    }
  });
  return position ? <Marker position={position} /> : null;
};

const ReportCrime = ({ logoutUser, user }) => {
  const [position, setPosition] = useState(null);
  const [locationName, setLocationName] = useState('');
  const [crimeType, setCrimeType] = useState('');
  const [severity, setSeverity] = useState(3);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => setPosition([pos.coords.latitude, pos.coords.longitude]),
      () => setPosition([9.96, 76.28])
    );
  }, []);

  useEffect(() => {
    if (!position) return;
    let isMounted = true;
    setLocationName('📍 Locating...');
    
    reverseGeocode(position[0], position[1]).then(name => {
      if (isMounted) setLocationName(name);
    });

    return () => { isMounted = false; };
  }, [position]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!position) { setError('Location data missing. Please tap the map.'); return; }
    if (!crimeType) { setError('Please specify the incident type.'); return; }
    setSubmitting(true); setError(null);
    try {
      await axios.post('/report-crime', {
        latitude: position[0],
        longitude: position[1],
        crime_type: crimeType,
        severity
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 5000);
      setCrimeType('');
      setSeverity(3);
    } catch (err) {
      setError(err.response?.data?.error || 'Network error while filing report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', background: '#010409' }}>
      <AuroraBackground />
      <div style={{ position: 'relative', zIndex: 10 }}>
        <PublicLayout logoutUser={logoutUser} user={user} hideBackground={true}>
      <div className="w-full space-y-8 pb-12">
        {/* Header */}
        <header>
          <div className="text-[#ff5c7a] font-bold tracking-[3px] uppercase text-[10px] mb-2 flex items-center gap-2">
            <ShieldAlert size={14} /> Emergency Reporting
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">File an Incident Report</h1>
          <p className="text-subtext max-w-[600px] text-[15px]">
            Provide accurate coordinates and details to help local enforcement and community members stay informed. 
            All reports are reviewed before public broadcast.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8 items-start">
          {/* Form Section */}
          <div className="flex flex-col gap-6 order-2 lg:order-1">
            <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest flex items-center gap-2 px-1">
              <History size={14} className="text-sky-400" /> 1. Incident Details
            </h3>
            <GlassCard className="p-8 border-white/10 relative overflow-hidden bg-[#050b1a]/55 backdrop-blur-3xl border-white/10 relative overflow-hidden shadow-2xl shadow-black/60 transition-all font-medium">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#ff5c7a]/5 blur-2xl rounded-full"></div>
              
              {success && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  className="bg-teal/10 border border-teal/20 text-teal px-5 py-4 rounded-2xl mb-6 text-sm flex gap-3 shadow-[0_4px_20px_rgba(0,229,200,0.1)]"
                >
                  <CheckCircle size={20} className="shrink-0" />
                  <div>
                    <div className="font-bold text-[13px]">Submission Received</div>
                    <div className="text-[10px] opacity-80 mt-1">Our team will verify the report shortly.</div>
                  </div>
                </motion.div>
              )}
              
              {error && (
                <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  className="bg-red-500/10 border border-red-500/20 text-red-400 px-5 py-3.5 rounded-xl mb-6 text-xs flex gap-2 font-medium"
                >
                  <AlertCircle size={16} className="shrink-0" /> {error}
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2 text-white">
                  <label className="text-[11px] text-white/40 uppercase tracking-[2px] font-bold block ml-1">Incident Category</label>
                  <select
                    value={crimeType}
                    onChange={e => setCrimeType(e.target.value)}
                    className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-4 text-white text-sm focus:outline-none focus:border-teal/40 transition-all appearance-none cursor-pointer hover:bg-white/[0.06]"
                    required
                  >
                    <option value="" className="bg-[#0f172a]">Select Category...</option>
                    <option value="Theft" className="bg-[#0f172a]">Theft / Burglary</option>
                    <option value="Assault" className="bg-[#0f172a]">Assault / Physical Harm</option>
                    <option value="Robbery" className="bg-[#0f172a]">Armed Robbery</option>
                    <option value="Cyber Crime" className="bg-[#0f172a]">Cyber Crime / Fraud</option>
                    <option value="Vandalism" className="bg-[#0f172a]">Property Vandalism</option>
                    <option value="Drug Offense" className="bg-[#0f172a]">Drug Related Activity</option>
                    <option value="Other" className="bg-[#0f172a]">Other Incident</option>
                  </select>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-end px-1">
                    <label className="text-[11px] text-white/40 uppercase tracking-[2px] font-bold block">Severity Assessment</label>
                    <span className={`text-xs font-black ${severity > 3 ? 'text-[#ff5c7a]' : 'text-teal'}`}>LVL {severity}/5</span>
                  </div>
                  <input
                    type="range" min="1" max="5" value={severity} step="1"
                    onChange={e => setSeverity(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-teal hover:accent-teal/80 transition-all"
                  />
                  <div className="flex justify-between text-[9px] text-white/30 font-bold uppercase tracking-wider">
                    <span>Low Impact</span>
                    <span>High Risk</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-4 bg-gradient-to-r from-[#ff5c7a] to-[#ff2a55] text-white font-black uppercase tracking-widest text-[11px] py-4 px-4 rounded-xl shadow-[0_8px_30px_rgba(255,92,122,0.3)] hover:shadow-[0_8px_40px_rgba(255,92,122,0.4)] hover:-translate-y-0.5 active:translate-y-0.5 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Send size={18} className={submitting ? 'animate-pulse' : ''} />
                  {submitting ? 'Transmitting...' : 'Dispatch Protocol'}
                </button>
              </form>

              <div className="mt-10 p-4 rounded-xl bg-white/[0.03] border border-white/5">
                <div className="flex items-center gap-2 text-white/50 font-bold text-[10px] mb-2 uppercase tracking-widest">
                  <Info size={12} /> Legal Notice
                </div>
                <p className="text-[10px] text-white/20 leading-relaxed italic">
                  Abuse of reporting is a criminal offense. IPs are logged for security verification.
                </p>
              </div>
            </GlassCard>
          </div>

          {/* Map Section */}
          <div className="flex flex-col gap-4 order-1 lg:order-2">
            <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest flex items-center gap-2 px-1">
              <MapPin size={14} className="text-teal" /> 2. Verify Precise Location
            </h3>
            <GlassCard className="p-0 overflow-hidden h-[500px] lg:h-[700px] border-white/10 shadow-3xl relative bg-black">
              <div className="absolute top-6 left-6 z-[1000] flex pointer-events-none">
                <div className="bg-black/80 backdrop-blur-xl border border-white/10 px-6 py-4 rounded-2xl flex items-center gap-4 pointer-events-auto shadow-2xl">
                  <div className="w-10 h-10 rounded-full bg-teal/20 text-teal flex items-center justify-center animate-pulse">
                    <MapPin size={20} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-white/40 font-black uppercase tracking-widest mb-1">Incident Coordinates</span>
                    <span className={`text-sm font-black text-white ${locationName === '📍 Locating...' ? 'animate-pulse' : ''}`}>
                      {position ? locationName : 'Select point on map...'}
                    </span>
                  </div>
                </div>
              </div>
              <MapContainer center={position || [9.96, 76.28]} zoom={14} zoomControl={false} className="h-full w-full bg-[#050b15] z-0">
                <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" attribution='&copy; CARTO' />
                <LocationPicker position={position} setPosition={setPosition} />
              </MapContainer>
              <div className="absolute bottom-6 right-6 z-[1000]">
                 <p className="bg-black/80 backdrop-blur-md px-4 py-2 rounded-xl text-[11px] font-bold text-white/60 border border-white/10 flex items-center gap-2">
                   <Info size={14} className="text-teal" /> 
                   Precision focus: Tap the exact spot to synchronize coordinates.
                 </p>
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
        </PublicLayout>
      </div>
    </div>
  );
};

export default ReportCrime;