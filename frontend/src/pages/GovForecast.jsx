import React, { useEffect, useState } from 'react';
import GovLayout from '../components/layout/GovLayout';
import { MapContainer, TileLayer, Circle, Popup } from 'react-leaflet';
import axios from 'axios';
import { motion } from 'framer-motion';
import 'leaflet/dist/leaflet.css';

const riskColors = { High: '#ff3b3b', Medium: '#ff9d00', Low: '#00e6ff' };

const GovForecast = ({ logoutUser, user }) => {
  const [clusters, setClusters] = useState([]);

  useEffect(() => {
    axios.get('/api/forecast').then(r => setClusters(r.data)).catch(console.error);
  }, []);

  const high = clusters.filter(c => c.risk_level === 'High').length;
  const med = clusters.filter(c => c.risk_level === 'Medium').length;
  const low = clusters.filter(c => c.risk_level === 'Low').length;

  return (
    <GovLayout logoutUser={logoutUser} user={user}>
      <div className="h-screen flex flex-col relative">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between px-6 py-4 bg-[#050b15]/80 backdrop-blur-md border-b border-[#00e6ff]/20 z-[500]"
        >
          <div>
            <h1 className="text-xl font-bold tracking-[3px] uppercase m-0" style={{ textShadow: '0 0 10px rgba(0,230,255,0.3)' }}>
              Crime Forecast
            </h1>
            <p className="text-[#5c7080] text-xs tracking-[1px] mt-1">KMeans clustering · Predictive risk zones</p>
          </div>
          <div className="flex gap-3">
            <div className="bg-[#ff3b3b]/10 border border-[#ff3b3b]/30 rounded-lg px-3 py-2 text-center">
              <div className="text-[#ff3b3b] text-lg font-bold">{high}</div>
              <div className="text-[#5c7080] text-[9px] tracking-[1px]">HIGH</div>
            </div>
            <div className="bg-[#ff9d00]/10 border border-[#ff9d00]/30 rounded-lg px-3 py-2 text-center">
              <div className="text-[#ff9d00] text-lg font-bold">{med}</div>
              <div className="text-[#5c7080] text-[9px] tracking-[1px]">MEDIUM</div>
            </div>
            <div className="bg-[#00e6ff]/10 border border-[#00e6ff]/30 rounded-lg px-3 py-2 text-center">
              <div className="text-[#00e6ff] text-lg font-bold">{low}</div>
              <div className="text-[#5c7080] text-[9px] tracking-[1px]">LOW</div>
            </div>
          </div>
        </motion.div>

        {/* Map */}
        <div className="flex-1 relative">
          <MapContainer center={[9.96, 76.28]} zoom={13} zoomControl={true} className="h-full w-full z-0" style={{ background: '#0d1117' }}>
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; CARTO'
            />
            {clusters.map((c, i) => (
              <Circle
                key={i}
                center={[c.lat, c.lng]}
                radius={c.intensity * 800}
                pathOptions={{
                  color: riskColors[c.risk_level],
                  fillColor: riskColors[c.risk_level],
                  fillOpacity: 0.25,
                  weight: 2,
                }}
              >
                <Popup>
                  <div style={{ color: '#e0faff', fontFamily: 'DM Sans, sans-serif' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '14px', color: riskColors[c.risk_level], marginBottom: 4 }}>
                      {c.risk_level} Risk Zone
                    </div>
                    <div style={{ fontSize: '12px', marginBottom: 2 }}>Crime: <strong>{c.dominant_crime}</strong></div>
                    <div style={{ fontSize: '12px', marginBottom: 2 }}>Incidents: <strong>{c.incident_count}</strong></div>
                    <div style={{ fontSize: '12px' }}>Avg Severity: <strong>{c.avg_severity}</strong></div>
                  </div>
                </Popup>
              </Circle>
            ))}
          </MapContainer>

          {/* Side Panel */}
          <div className="absolute top-4 right-4 z-[1000] w-[280px] max-h-[calc(100%-32px)] overflow-y-auto bg-[#050b15]/90 backdrop-blur-md border border-[#00e6ff]/20 rounded-xl p-4 shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
            <div className="text-[10px] text-[#5c7080] tracking-[2px] font-bold mb-3 uppercase">Forecast Clusters</div>
            <div className="flex flex-col gap-2">
              {clusters.map((c, i) => (
                <div key={i} className="p-3 rounded-lg border border-white/5 bg-[#050b15]/60 hover:bg-white/5 transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm" style={{ color: riskColors[c.risk_level] }}>{c.dominant_crime}</span>
                    <span className="text-[9px] font-bold tracking-[1px] px-2 py-0.5 rounded border" style={{
                      color: riskColors[c.risk_level],
                      borderColor: riskColors[c.risk_level] + '60',
                      background: riskColors[c.risk_level] + '15'
                    }}>
                      {c.risk_level}
                    </span>
                  </div>
                  <div className="text-[#5c7080] text-[11px]">{c.incident_count} incidents · Sev: {c.avg_severity}</div>
                </div>
              ))}
              {clusters.length === 0 && <div className="text-[#5c7080] text-sm text-center py-4">No forecast data available</div>}
            </div>
          </div>
        </div>
      </div>
    </GovLayout>
  );
};

export default GovForecast;