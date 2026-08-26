import React, { useState, useEffect, useRef } from 'react';
import { Activity, Shield, AlertTriangle, Terminal, Globe, Filter, Search, X } from 'lucide-react';
import { ComposableMap, Geographies, Geography, Marker } from 'react-simple-maps';
import api from '../api';
import AnalysisReport from '../components/AnalysisReport';

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const Dashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState<any>(null);
  const ws = useRef<WebSocket | null>(null);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, analysesRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/analyses')
      ]);
      setStats(statsRes.data);
      setAnalyses(analysesRes.data);
      
      // Convert recent analyses to logs
      const recentLogs = analysesRes.data.slice(0, 10).map((a: any) => ({
        id: a.id,
        type: a.risk_level === 'Critical' ? 'THREAT' : a.risk_level === 'High' ? 'REVIEW' : 'SECURE',
        time: new Date().toLocaleTimeString(), // Mock time for now, or use a.date if available
        action: a.risk_level === 'Critical' ? 'QUARANTINED' : a.risk_level === 'High' ? 'HOLD' : 'PASS',
        source: a.sender || 'Unknown',
        details: a.subject || 'No Subject',
        raw: a
      }));
      setLogs(recentLogs);

    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    
    ws.current = new WebSocket('ws://localhost:8000/ws/dashboard');
    
    ws.current.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === 'NEW_ANALYSIS') {
        const a = message.data;
        const newLog = {
           id: a.id,
           type: a.risk_level === 'Critical' ? 'THREAT' : a.risk_level === 'High' ? 'REVIEW' : 'SECURE',
           time: new Date().toLocaleTimeString(),
           action: a.risk_level === 'Critical' ? 'QUARANTINED' : a.risk_level === 'High' ? 'HOLD' : 'PASS',
           source: a.sender || 'Unknown',
           details: a.subject || 'No Subject',
           raw: a
        };
        setLogs(prev => [newLog, ...prev].slice(0, 20));
        fetchDashboardData(); // Refresh stats
      }
    };
    
    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);

  // Collect all geolocations from all analyses for the world map
  const allMarkers: any[] = [];
  analyses.forEach(a => {
    if (a.ip_geolocations) {
      a.ip_geolocations.forEach((geo: any) => {
        if (geo.lat && geo.lon) {
          allMarkers.push({
            coordinates: [geo.lon, geo.lat],
            name: geo.city || geo.country,
            risk: a.risk_level
          });
        }
      });
    }
  });

  return (
    <div className="h-full flex flex-col font-sans">
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-semibold text-white tracking-wide">Threat Matrix Overview</h1>
          <p className="text-textMuted mt-1">Real-time global interception and analysis</p>
        </div>
        <div className="flex items-center space-x-4">
           <div className="flex items-center px-3 py-1.5 rounded-full bg-success/10 border border-success/30 text-success text-xs font-mono font-medium tracking-wider shadow-[0_0_10px_rgba(0,255,157,0.2)]">
              <div className="w-2 h-2 rounded-full bg-success mr-2 animate-pulse"></div>
              SYSTEM_SECURE
           </div>
           <div className="text-textMuted font-mono text-sm tracking-widest">
              UTC {new Date().toLocaleTimeString()}
           </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 xl:grid-cols-4 gap-6 min-h-0 relative">
        
        {/* Main Content Area */}
        <div className="xl:col-span-3 flex flex-col gap-6 h-full">
          {/* Top Stats Row */}
          <div className="grid grid-cols-3 gap-6">
            <StatCard 
               title="TOTAL INGEST" 
               value={stats?.total_scanned || 0}
               id="IDX-01"
               chart={<div className="h-8 mt-2 opacity-50 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB2aWV3Qm94PSIwIDAgMTAwIDIwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxwYXRoIGQ9Ik0wLDE1IEwyMCw1IEw0MCwxMiBMNjAsMiBMODAsMTAgTDEwMCw0IiBmaWxsPSJub25lIiBzdHJva2U9IiMwMGYwZmYiIHN0cm9rZS13aWR0aD0iMS41Ii8+PC9zdmc+')] bg-no-repeat bg-[length:100%_100%]"></div>}
            />
            <StatCard 
               title="CRITICAL THREATS" 
               value={stats?.critical_threats || 0}
               id="RSK-Lvl"
               subtext={stats?.critical_threats > 0 ? "ELEVATED" : "NORMAL"}
               chart={
                 <div className="flex justify-center items-center h-20 mt-2">
                    <div className={`relative w-16 h-16 rounded-full border-4 border-surfaceLight flex items-center justify-center ${stats?.critical_threats > 0 ? 'border-t-danger border-r-danger' : 'border-t-success border-r-success'} transform rotate-45`}>
                       <span className={`transform -rotate-45 text-xl font-mono text-white`}>{stats?.critical_threats || 0}</span>
                    </div>
                 </div>
               }
            />
            <StatCard 
               title="THREAT VECTORS" 
               id="VEC-02"
               content={
                  <div className="space-y-3 mt-4">
                     <div className="flex justify-between items-center text-sm">
                        <div className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-danger mr-2 shadow-[0_0_5px_#ff4a4a]"></span><span className="font-mono text-gray-300">Phishing</span></div>
                        <span className="font-mono text-white">{stats?.phishing_detected || 0}</span>
                     </div>
                     <div className="flex justify-between items-center text-sm">
                        <div className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-warning mr-2 shadow-[0_0_5px_#f59e0b]"></span><span className="font-mono text-gray-300">BEC</span></div>
                        <span className="font-mono text-white">{stats?.bec_detected || 0}</span>
                     </div>
                  </div>
               }
            />
          </div>

          {/* Topology Map */}
          <div className="glass-panel flex-1 rounded-xl border border-white/5 bg-surface relative overflow-hidden flex flex-col">
             <div className="px-6 py-4 border-b border-white/5 flex justify-between items-center bg-surfaceLight/20 z-10">
                <span className="text-xs font-bold tracking-widest text-textMuted uppercase">LIVE NETWORK TOPOLOGY</span>
                <div className="flex space-x-2">
                   <button className="text-xs font-mono px-2 py-1 text-textMuted hover:text-white">2D</button>
                   <button className="text-xs font-mono px-2 py-1 bg-primary/20 text-primary border border-primary/30 rounded shadow-[0_0_8px_rgba(0,240,255,0.2)]">3D_MAP</button>
                </div>
             </div>
             
             {/* Real Map Content */}
             <div className="flex-1 relative bg-[#060b15] overflow-hidden flex items-center justify-center pt-8">
                <ComposableMap projection="geoMercator" projectionConfig={{ scale: 140 }} style={{ width: "100%", height: "100%" }}>
                  <Geographies geography={geoUrl}>
                    {({ geographies }) =>
                      geographies.map((geo) => (
                        <Geography
                          key={geo.rsmKey}
                          geography={geo}
                          fill="#0d1527"
                          stroke="#16203a"
                          strokeWidth={0.5}
                          style={{
                            default: { outline: "none" },
                            hover: { fill: "#1a2542", outline: "none" },
                            pressed: { outline: "none" },
                          }}
                        />
                      ))
                    }
                  </Geographies>
                  {allMarkers.map((marker, idx) => (
                    <Marker key={idx} coordinates={marker.coordinates}>
                      <circle 
                        r={marker.risk === 'Critical' ? 4 : 2} 
                        fill={marker.risk === 'Critical' ? '#ff4a4a' : marker.risk === 'High' ? '#f59e0b' : '#00f0ff'} 
                        className="animate-pulse"
                      />
                    </Marker>
                  ))}
                </ComposableMap>
                
                {/* Radar overlay effect */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#060b15_100%)] pointer-events-none opacity-80"></div>
                
                <div className="absolute bottom-4 left-6 text-xs font-mono text-primary space-y-1">
                   <div>COORD: 45.92, -12.33</div>
                   <div>SCAN_RATE: 1.2ms</div>
                </div>
             </div>
          </div>
        </div>

        {/* Right Sidebar - Inspection Stream */}
        <div className="glass-panel rounded-xl border border-white/5 bg-surface flex flex-col overflow-hidden h-full">
           <div className="px-5 py-4 border-b border-white/5 flex justify-between items-center bg-surfaceLight/20">
              <div className="flex items-center text-textMuted text-xs font-bold tracking-widest uppercase">
                 <Terminal className="w-4 h-4 mr-2" />
                 INSPECTION STREAM
              </div>
              <div className="flex items-center px-2 py-1 rounded bg-surface border border-white/10 text-[10px] font-mono tracking-widest text-textMuted">
                 <div className="w-1.5 h-1.5 rounded-full bg-primary mr-1.5 animate-pulse"></div>
                 LIVE
              </div>
           </div>
           
           <div className="p-3 border-b border-white/5">
              <div className="relative">
                 <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-textMuted" />
                 <input 
                    type="text" 
                    placeholder="Query packets... (e.g. status)" 
                    className="w-full bg-[#060b15] border border-white/10 rounded px-9 py-2 text-sm font-mono text-gray-300 focus:outline-none focus:border-primary/50 transition-colors"
                 />
              </div>
           </div>

           <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {logs.map((log) => (
                 <div 
                    key={log.id} 
                    className="font-mono text-xs border-b border-white/5 pb-4 last:border-0 cursor-pointer hover:bg-surfaceLight/50 p-2 rounded transition-colors"
                    onClick={() => setSelectedAnalysis(log.raw)}
                 >
                    <div className="flex justify-between items-start mb-2">
                       <span className={`px-1.5 py-0.5 rounded text-[10px] tracking-wider uppercase border ${
                          log.type === 'THREAT' ? 'bg-danger/10 text-danger border-danger/30' :
                          log.type === 'REVIEW' ? 'bg-warning/10 text-warning border-warning/30' :
                          'bg-success/10 text-success border-success/30'
                       }`}>
                          [{log.type}]
                       </span>
                       <span className="text-textMuted">{log.time}</span>
                    </div>
                    <div className="text-gray-300 break-words mb-2 leading-relaxed truncate">
                       {log.details}
                    </div>
                    <div className="flex justify-between text-textMuted">
                       <span className="truncate max-w-[120px]">SRC: <span className="text-gray-400">{log.source}</span></span>
                       <span>ACT: <span className={
                          log.action === 'QUARANTINED' ? 'text-danger' : 
                          log.action === 'HOLD' ? 'text-warning' : 'text-success'
                       }>{log.action}</span></span>
                    </div>
                 </div>
              ))}
              {logs.length === 0 && (
                <div className="text-center text-textMuted font-mono text-xs mt-10">No active intercepts.</div>
              )}
           </div>
        </div>

        {/* Modal for Deep Analysis Details */}
        {selectedAnalysis && (
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-50 flex justify-end">
            <div className="w-[600px] h-full shadow-2xl relative border-l border-white/10 flex flex-col bg-surface overflow-hidden">
               <button 
                  onClick={() => setSelectedAnalysis(null)} 
                  className="absolute top-4 right-4 z-10 p-2 bg-surfaceLight rounded text-textMuted hover:text-white border border-white/10"
               >
                 <X className="w-5 h-5" />
               </button>
               <AnalysisReport data={selectedAnalysis} />
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

const StatCard = ({ title, value, subtext, trend, id, chart, content }: any) => {
  return (
    <div className="glass-panel p-6 rounded-xl border border-white/5 bg-surface relative overflow-hidden group hover:border-primary/20 transition-all duration-300">
      <div className="flex justify-between items-start mb-4">
        <div className="text-xs font-bold tracking-widest text-textMuted uppercase">{title}</div>
        {id && <div className="text-[10px] font-mono text-textMuted/50 tracking-wider absolute top-4 right-4">{id}</div>}
      </div>
      
      {value !== undefined && (
         <div className="flex items-baseline">
           <div className="text-4xl font-semibold text-white tracking-tight mr-3">{value}</div>
           {trend && <div className="text-primary font-mono text-sm">{trend}</div>}
         </div>
      )}
      
      {subtext && (
         <div className="mt-2 text-center relative z-10">
            <span className={`px-3 py-1 bg-surfaceLight rounded text-xs font-mono tracking-widest border ${subtext === 'ELEVATED' ? 'text-danger border-danger/20' : 'text-success border-success/20'}`}>
               {subtext}
            </span>
         </div>
      )}

      {chart}
      {content}
    </div>
  );
};

export default Dashboard;
