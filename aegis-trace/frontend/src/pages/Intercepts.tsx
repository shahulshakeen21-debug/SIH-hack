import React, { useState, useEffect } from 'react';
import { Shield, Search, Filter, AlertTriangle, X } from 'lucide-react';
import api from '../api';
import AnalysisReport from '../components/AnalysisReport';

const Intercepts = () => {
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState('ALL');
  const [selectedAnalysis, setSelectedAnalysis] = useState<any>(null);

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

  const filteredAnalyses = analyses.filter(a => {
    const matchesSearch = 
      (a.sender || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
      (a.subject || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (a.sha256_hash || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterLevel === 'ALL' || a.risk_level.toUpperCase() === filterLevel;
    
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="h-full flex flex-col font-sans relative">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-semibold text-white tracking-wide">Global Intercepts</h1>
          <p className="text-textMuted mt-1">Historical log of all neutralized threats and scanned traffic</p>
        </div>
      </div>

      <div className="glass-panel flex-1 rounded-xl border border-white/5 bg-surface flex flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-white/5 bg-surfaceLight/20 flex justify-between items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-textMuted" />
            <input 
              type="text" 
              placeholder="Search sender, subject, or SHA256 hash..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#060b15] border border-white/10 rounded px-9 py-2 text-sm font-mono text-gray-300 focus:outline-none focus:border-primary/50 transition-colors"
            />
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center text-xs font-mono text-textMuted uppercase tracking-widest">
              <Filter className="w-4 h-4 mr-2" />
              Risk Level:
            </div>
            <select 
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value)}
              className="bg-[#060b15] border border-white/10 rounded px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-primary/50"
            >
              <option value="ALL">ALL LEVELS</option>
              <option value="CRITICAL">CRITICAL</option>
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LOW">LOW</option>
            </select>
          </div>
        </div>

        {/* Data Grid */}
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#040811] sticky top-0 z-10">
              <tr>
                <th className="p-4 text-xs font-bold tracking-widest text-textMuted uppercase border-b border-white/5">Time / ID</th>
                <th className="p-4 text-xs font-bold tracking-widest text-textMuted uppercase border-b border-white/5">Risk</th>
                <th className="p-4 text-xs font-bold tracking-widest text-textMuted uppercase border-b border-white/5">Sender</th>
                <th className="p-4 text-xs font-bold tracking-widest text-textMuted uppercase border-b border-white/5">Subject</th>
                <th className="p-4 text-xs font-bold tracking-widest text-textMuted uppercase border-b border-white/5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="font-mono text-sm">
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center text-textMuted">Loading intercepts...</td></tr>
              ) : filteredAnalyses.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-textMuted">No intercepts match the criteria.</td></tr>
              ) : (
                filteredAnalyses.map((a) => (
                  <tr 
                    key={a.id} 
                    onClick={() => setSelectedAnalysis(a)}
                    className="border-b border-white/5 hover:bg-surfaceLight/30 cursor-pointer transition-colors"
                  >
                    <td className="p-4">
                      <div className="text-gray-300">{new Date(a.date || Date.now()).toLocaleString()}</div>
                      <div className="text-[10px] text-textMuted mt-1">ID: {a.sha256_hash.substring(0, 12)}...</div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-[10px] tracking-widest uppercase border ${
                        a.risk_level === 'Critical' ? 'bg-danger/10 text-danger border-danger/30' :
                        a.risk_level === 'High' ? 'bg-warning/10 text-warning border-warning/30' :
                        a.risk_level === 'Medium' ? 'bg-primary/10 text-primary border-primary/30' :
                        'bg-success/10 text-success border-success/30'
                      }`}>
                        {a.risk_level}
                      </span>
                    </td>
                    <td className="p-4 text-gray-300 truncate max-w-[200px]">{a.sender || 'Unknown'}</td>
                    <td className="p-4 text-gray-300 truncate max-w-[300px]">{a.subject || 'No Subject'}</td>
                    <td className="p-4 text-right">
                      <span className={
                          a.risk_level === 'Critical' ? 'text-danger' : 
                          a.risk_level === 'High' ? 'text-warning' : 'text-success'
                      }>
                        {a.risk_level === 'Critical' ? 'QUARANTINED' : a.risk_level === 'High' ? 'HOLD' : 'PASS'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Deep Analysis Details */}
      {selectedAnalysis && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex justify-end">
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
  );
};

export default Intercepts;
