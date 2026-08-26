import React, { useState, useEffect } from 'react';
import { Globe, Crosshair, AlertTriangle } from 'lucide-react';
import { ComposableMap, Geographies, Geography, Marker } from 'react-simple-maps';
import api from '../api';

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const GeoIntelligence = () => {
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalyses = async () => {
      try {
        const res = await api.get('/analyses');
        setAnalyses(res.data);
      } catch (err) {
        console.error("Failed to fetch analyses", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalyses();
  }, []);

  // Collect all geolocations from all analyses
  const allMarkers: any[] = [];
  const topCountries: Record<string, number> = {};

  analyses.forEach(a => {
    if (a.ip_geolocations) {
      a.ip_geolocations.forEach((geo: any) => {
        if (geo.lat && geo.lon) {
          allMarkers.push({
            coordinates: [geo.lon, geo.lat],
            name: geo.city || geo.country,
            risk: a.risk_level,
            ip: geo.ip
          });
          
          const country = geo.country || 'Unknown';
          topCountries[country] = (topCountries[country] || 0) + 1;
        }
      });
    }
  });

  const sortedCountries = Object.entries(topCountries)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="h-full flex gap-6 font-sans">
      
      {/* Left Panel: The Globe */}
      <div className="flex-1 glass-panel rounded-xl border border-white/5 bg-surface relative overflow-hidden flex flex-col">
        <div className="absolute top-6 left-6 z-10">
          <h1 className="text-2xl font-semibold text-white tracking-wide flex items-center">
            <Globe className="w-6 h-6 mr-3 text-primary" />
            Global Threat Vectors
          </h1>
          <p className="text-textMuted mt-1 text-sm font-mono tracking-widest uppercase">Live Origin Tracking</p>
        </div>

        <div className="absolute top-6 right-6 z-10 flex space-x-3">
          <div className="px-3 py-1.5 bg-[#060b15] border border-white/10 rounded flex items-center text-xs font-mono text-white">
            <span className="w-2 h-2 rounded-full bg-danger mr-2"></span> CRITICAL
          </div>
          <div className="px-3 py-1.5 bg-[#060b15] border border-white/10 rounded flex items-center text-xs font-mono text-white">
            <span className="w-2 h-2 rounded-full bg-warning mr-2"></span> HIGH
          </div>
          <div className="px-3 py-1.5 bg-[#060b15] border border-white/10 rounded flex items-center text-xs font-mono text-white">
            <span className="w-2 h-2 rounded-full bg-primary mr-2"></span> MODERATE
          </div>
        </div>

        <div className="flex-1 relative bg-[#040811] overflow-hidden flex items-center justify-center">
           <ComposableMap projection="geoMercator" projectionConfig={{ scale: 200 }} style={{ width: "100%", height: "100%" }}>
             <Geographies geography={geoUrl}>
               {({ geographies }) =>
                 geographies.map((geo) => (
                   <Geography
                     key={geo.rsmKey}
                     geography={geo}
                     fill="#0a1224"
                     stroke="#1a2b4c"
                     strokeWidth={0.5}
                     style={{
                       default: { outline: "none" },
                       hover: { fill: "#13213a", outline: "none" },
                       pressed: { outline: "none" },
                     }}
                   />
                 ))
               }
             </Geographies>
             {allMarkers.map((marker, idx) => (
               <Marker key={idx} coordinates={marker.coordinates}>
                 <circle 
                   r={marker.risk === 'Critical' ? 6 : marker.risk === 'High' ? 4 : 3} 
                   fill={marker.risk === 'Critical' ? '#ff4a4a' : marker.risk === 'High' ? '#f59e0b' : '#00f0ff'} 
                   className="animate-pulse"
                 />
               </Marker>
             ))}
           </ComposableMap>
           
           <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#040811_100%)] pointer-events-none opacity-80"></div>
           
           <div className="absolute bottom-6 left-6 border border-white/10 bg-[#060b15]/80 backdrop-blur p-4 rounded text-xs font-mono text-primary space-y-2">
              <div className="flex items-center text-white font-bold tracking-widest"><Crosshair className="w-4 h-4 mr-2" /> TACTICAL SUMMARY</div>
              <div className="text-gray-400">ACTIVE NODES: <span className="text-white">{allMarkers.length}</span></div>
              <div className="text-gray-400">SCAN RADIUS: <span className="text-white">GLOBAL</span></div>
           </div>
        </div>
      </div>

      {/* Right Panel: Analytics */}
      <div className="w-80 flex flex-col gap-6">
        
        <div className="glass-panel p-6 rounded-xl border border-white/5 bg-surface">
          <h2 className="text-xs font-bold tracking-widest text-textMuted uppercase mb-4 flex items-center">
            <AlertTriangle className="w-4 h-4 mr-2 text-warning" />
            Top Origin Hotspots
          </h2>
          <div className="space-y-4">
            {loading ? (
              <div className="text-textMuted text-xs font-mono">Scanning grid...</div>
            ) : sortedCountries.length === 0 ? (
              <div className="text-textMuted text-xs font-mono">No hostile origins detected.</div>
            ) : (
              sortedCountries.map(([country, count], i) => (
                <div key={country} className="flex flex-col">
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-gray-300">{country}</span>
                    <span className="text-danger">{count} INCIDENTS</span>
                  </div>
                  <div className="h-1 bg-surfaceLight w-full rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-danger shadow-[0_0_8px_#ff4a4a]" 
                      style={{ width: `${(count / sortedCountries[0][1]) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass-panel p-6 rounded-xl border border-white/5 bg-surface flex-1 overflow-auto hide-scrollbar">
          <h2 className="text-xs font-bold tracking-widest text-textMuted uppercase mb-4">
            Live IP Stream
          </h2>
          <div className="space-y-2">
            {allMarkers.slice(0, 20).map((m, i) => (
              <div key={i} className="bg-[#060b15] border border-white/5 p-2 rounded text-[10px] font-mono flex justify-between items-center">
                <div>
                  <div className={m.risk === 'Critical' ? 'text-danger' : m.risk === 'High' ? 'text-warning' : 'text-primary'}>
                    {m.ip}
                  </div>
                  <div className="text-gray-500 truncate max-w-[120px]">{m.name}</div>
                </div>
                <div className="text-gray-400">
                  {m.coordinates[1].toFixed(2)}, {m.coordinates[0].toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};

export default GeoIntelligence;
