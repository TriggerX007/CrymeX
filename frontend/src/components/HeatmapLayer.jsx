import { useEffect } from 'react';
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
