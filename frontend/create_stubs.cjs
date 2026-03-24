const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'src', 'pages');
if (!fs.existsSync(pagesDir)) {
  fs.mkdirSync(pagesDir, { recursive: true });
}

const compsDir = path.join(__dirname, 'src', 'components');
if (!fs.existsSync(compsDir)) {
  fs.mkdirSync(compsDir, { recursive: true });
}

const pages = [
  'Login', 'LoginPublic', 'LoginGovernment',
  'PublicHeatmap', 'SafeZones', 'ReportCrime',
  'GovDashboard', 'GovHeatmap', 'GovReports', 'GovAnalytics', 'GovForecast'
];

pages.forEach(p => {
  fs.writeFileSync(path.join(pagesDir, p + '.jsx'), `import React from 'react';\nconst ${p} = (props) => <div className='p-8'>${p} Page Stub</div>;\nexport default ${p};`);
});

fs.writeFileSync(path.join(compsDir, 'HeatmapLayer.jsx'), `import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';

const HeatmapLayer = ({ crimes }) => {
  const map = useMap();
  useEffect(() => {
    if (!crimes || crimes.length === 0) return;
    const points = crimes.map(c => [c.latitude, c.longitude, c.severity || 1]);
    const layer = L.heatLayer(points, {
      radius: 25,
      blur: 20,
      maxZoom: 15,
      gradient: { 0.4: 'cyan', 0.6: 'lime', 0.8: 'yellow', 1.0: 'red' }
    });
    layer.addTo(map);
    return () => map.removeLayer(layer);
  }, [map, crimes]);
  return null;
};
export default HeatmapLayer;
`);
