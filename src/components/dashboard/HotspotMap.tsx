import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { HotspotCluster, AccidentRecord } from "@/data/mockAccidentData";
import { motion } from "framer-motion";
import { HeatmapLayer } from "./HeatmapLayer";
import { useState } from "react";
import { Layers, Map as MapIcon, Zap } from "lucide-react";

interface HotspotMapProps {
  hotspots: HotspotCluster[];
  accidents: AccidentRecord[];
  showAccidents?: boolean;
  activeState?: string;
}

const stateCoordinates: Record<string, { center: [number, number]; zoom: number }> = {
  "All": { center: [15.5, 78.5], zoom: 4.5 },
  "Maharashtra": { center: [19.751, 75.713], zoom: 5.5 },
  "Karnataka": { center: [15.3173, 75.7139], zoom: 5.5 },
  "Tamil Nadu": { center: [11.1271, 78.6569], zoom: 5.5 },
  "Telangana": { center: [18.1124, 79.0193], zoom: 5.5 },
  "Kerala": { center: [10.8505, 76.2711], zoom: 5.5 },
  "Andhra Pradesh": { center: [15.9129, 79.7400], zoom: 5.5 },
};

const severityColor: Record<string, string> = {
  Low: '#22c55e',
  Medium: '#eab308',
  High: '#f97316',
  Fatal: '#ef4444',
};

export function HotspotMap({ hotspots, accidents, showAccidents = false, activeState = "All" }: HotspotMapProps) {
  const { center, zoom } = stateCoordinates[activeState] || stateCoordinates["All"];
  const [showHeatmap, setShowHeatmap] = useState(true);

  // Convert accidents to heatmap points [lat, lng, intensity]
  const heatmapPoints = accidents.map(a => {
    const intensity = a.severity === 'Fatal' ? 1.0 : a.severity === 'High' ? 0.7 : a.severity === 'Medium' ? 0.4 : 0.2;
    return [a.latitude, a.longitude, intensity] as [number, number, number];
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="glass-panel rounded-lg overflow-hidden relative"
      style={{ height: '500px' }}
    >
      {/* Map Controls */}
      <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
        <button 
          onClick={() => setShowHeatmap(!showHeatmap)}
          className={`px-3 py-1.5 rounded-md border text-[10px] font-bold transition-all flex items-center gap-1.5 ${showHeatmap ? 'bg-primary text-primary-foreground border-primary' : 'bg-background/80 text-foreground border-border'}`}
        >
          <Zap className="w-3 h-3" />
          AI Heatmap {showHeatmap ? 'Enabled' : 'Disabled'}
        </button>
      </div>

      <MapContainer
        key={activeState} 
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {showHeatmap && <HeatmapLayer points={heatmapPoints} />}

        {/* Accident dots */}
        {showAccidents && !showHeatmap && accidents.map((a) => (
          <CircleMarker
            key={a.id}
            center={[a.latitude, a.longitude]}
            radius={3}
            pathOptions={{
              color: severityColor[a.severity],
              fillColor: severityColor[a.severity],
              fillOpacity: 0.5,
              weight: 1,
            }}
          >
            <Popup>
              <div className="text-xs space-y-1">
                <p className="font-bold">{a.severity} Severity</p>
                <p>{a.date} {a.time}</p>
                <p>Cause: {a.cause}</p>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {/* Hotspot clusters */}
        {hotspots.map((h) => (
          <CircleMarker
            key={h.id}
            center={[h.latitude, h.longitude]}
            radius={Math.min(40, Math.max(10, h.accidentCount / 30))}
            pathOptions={{
              color: h.riskScore > 0.85 ? '#ef4444' : h.riskScore > 0.7 ? '#f97316' : '#eab308',
              fillColor: h.riskScore > 0.85 ? '#ef4444' : h.riskScore > 0.7 ? '#f97316' : '#eab308',
              fillOpacity: 0.15,
              weight: 1,
              className: 'glowing-hotspot'
            }}
          >
            <Popup>
              <div className="text-xs space-y-1 min-w-[160px]">
                <p className="font-bold text-sm">{h.name}</p>
                <p>Accidents: <strong>{h.accidentCount}</strong></p>
                <p>Risk Score: <strong>{(h.riskScore * 100).toFixed(0)}%</strong></p>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </motion.div>
  );
}
