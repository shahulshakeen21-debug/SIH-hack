import React, { useState, useEffect } from 'react';
import { Search, Link, ShieldAlert, Fingerprint, MapPin } from 'lucide-react';
import api from '../api';

const Forensics = () => {
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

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

  // Aggregate IoCs
  const iocs: any[] = [];
  
  analyses.forEach(a => {
    if (a.extracted_urls) {
      a.extracted_urls.forEach((url: string) => {
        iocs.push({
          type: 'URL',
          value: url,
          source: a.sha256_hash.substring(0, 12),
          risk: a.suspicious_urls?.includes(url) ? 'MALICIOUS' : 'UNKNOWN',
          date: a.date
        });
      });
    }
    
    if (a.lookalike_domains) {
      a.lookalike_domains.forEach((domain: string) => {
        iocs.push({
          type: 'DOMAIN SPOOF',
          value: domain,
          source: a.sha256_hash.substring(0, 12),
          risk: 'MALICIOUS',
          date: a.date
        });
      });
    }

    if (a.ip_geolocations) {
      a.ip_geolocations.forEach((geo: any) => {
        if (geo.ip) {
          iocs.push({
            type: 'IP ADDRESS',
            value: geo.ip,
            source: a.sha256_hash.substring(0, 12),
            risk: a.risk_level === 'Critical' ? 'MALICIOUS' : 'SUSPICIOUS',
            date: a.date,
            extra: `${geo.city || 'Unknown'}, ${geo.country || 'Unknown'}`
          });
        }
      });
    }
  });

  const filteredIocs = iocs.filter(ioc => 
    ioc.value.toLowerCase().includes(searchTerm.toLowerCase()) || 
    ioc.source.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col font-sans relative">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-semibold text-white tracking-wide">Threat Database</h1>
          <p className="text-textMuted mt-1">Global repository of aggregated Indicators of Compromise (IoCs)</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-mono text-white">{iocs.length}</div>
          <div className="text-[10px] text-textMuted tracking-widest uppercase">Total Artifacts</div>
        </div>
      </div>

      <div className="glass-panel flex-1 rounded-xl border border-white/5 bg-surface flex flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-white/5 bg-surfaceLight/20 flex justify-between items-center gap-4">
          <div className="relative flex-1 max-w-lg">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-textMuted" />
            <input 
              type="text" 
              placeholder="Search by IP, URL, or Source Hash..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#060b15] border border-white/10 rounded px-9 py-2 text-sm font-mono text-gray-300 focus:outline-none focus:border-primary/50 transition-colors"
            />
          </div>
          
          <div className="flex space-x-2">
             <div className="px-3 py-1 bg-danger/10 border border-danger/30 text-danger text-xs font-mono rounded">
               {iocs.filter(i => i.risk === 'MALICIOUS').length} MALICIOUS
             </div>
          </div>
        </div>

        {/* Data Grid */}
        <div className="flex-1 overflow-auto bg-[#040811]">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#060b15] sticky top-0 z-10">
              <tr>
                <th className="p-4 text-xs font-bold tracking-widest text-textMuted uppercase border-b border-white/5 w-32">Type</th>
                <th className="p-4 text-xs font-bold tracking-widest text-textMuted uppercase border-b border-white/5">Artifact / Value</th>
                <th className="p-4 text-xs font-bold tracking-widest text-textMuted uppercase border-b border-white/5 w-48">Source Hash</th>
                <th className="p-4 text-xs font-bold tracking-widest text-textMuted uppercase border-b border-white/5 w-32">Classification</th>
              </tr>
            </thead>
            <tbody className="font-mono text-sm">
              {loading ? (
                <tr><td colSpan={4} className="p-8 text-center text-textMuted">Querying database...</td></tr>
              ) : filteredIocs.length === 0 ? (
                <tr><td colSpan={4} className="p-8 text-center text-textMuted">No artifacts found.</td></tr>
              ) : (
                filteredIocs.map((ioc, idx) => (
                  <tr key={idx} className="border-b border-white/5 hover:bg-surfaceLight/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center text-textMuted text-xs">
                        {ioc.type === 'URL' ? <Link className="w-3 h-3 mr-2" /> : 
                         ioc.type === 'IP ADDRESS' ? <MapPin className="w-3 h-3 mr-2" /> : 
                         <ShieldAlert className="w-3 h-3 mr-2 text-warning" />}
                        {ioc.type}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-gray-300 break-all">{ioc.value}</div>
                      {ioc.extra && <div className="text-[10px] text-gray-500 mt-1">{ioc.extra}</div>}
                    </td>
                    <td className="p-4 text-gray-500 text-xs">
                      <div className="flex items-center">
                         <Fingerprint className="w-3 h-3 mr-1 text-primary/50" />
                         {ioc.source}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-[10px] tracking-widest uppercase border ${
                        ioc.risk === 'MALICIOUS' ? 'bg-danger/10 text-danger border-danger/30' :
                        ioc.risk === 'SUSPICIOUS' ? 'bg-warning/10 text-warning border-warning/30' :
                        'bg-surfaceLight text-textMuted border-white/10'
                      }`}>
                        {ioc.risk}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Forensics;
