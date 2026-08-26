import React from 'react';
import { AlertCircle, ShieldAlert, Fingerprint, Network, Link, AlertTriangle, MapPin, Search } from 'lucide-react';

const AnalysisReport = ({ data }: { data: any }) => {
  return (
    <div className="glass-panel rounded-lg overflow-hidden h-full flex flex-col border border-white/5 bg-[#0a0a0a]">
      {/* Header */}
      <div className="p-5 border-b border-white/5 bg-[#111]">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-lg font-bold tracking-widest neon-text uppercase">Forensic Report</h2>
            <div className="text-[10px] text-gray-500 font-mono mt-1">ID: {data.sha256_hash.substring(0, 16)}...</div>
          </div>
          <div className={`px-3 py-1 rounded text-xs font-bold tracking-widest uppercase flex items-center ${
            data.risk_level === 'Critical' ? 'bg-danger/20 text-danger border border-danger/30' : 
            data.risk_level === 'High' ? 'bg-warning/20 text-warning border border-warning/30' : 
            data.risk_level === 'Medium' ? 'bg-primary/20 text-primary border border-primary/30' : 
            'bg-success/20 text-success border border-success/30'
          }`}>
            {data.risk_level === 'Critical' && <AlertTriangle className="w-3 h-3 mr-2" />}
            SCORE: {data.risk_score}
          </div>
        </div>
        
        {/* Threat Indicators Row */}
        <div className="grid grid-cols-4 gap-2">
          <MiniIndicator title="PHISHING" active={data.is_phishing} />
          <MiniIndicator title="BEC" active={data.is_bec} />
          <MiniIndicator title="FRAUD" active={data.financial_fraud} />
          <MiniIndicator title="IMPERSONATE" active={data.exec_impersonation} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5 hide-scrollbar">
        
        {/* Origin Intelligence */}
        <section>
          <SectionTitle icon={<MapPin />} title="ORIGIN INTELLIGENCE" />
          {data.ip_geolocations && data.ip_geolocations.length > 0 ? (
            <div className="space-y-3">
              {data.ip_geolocations.map((geo: any, i: number) => (
                <div key={i} className="bg-[#111] border border-white/5 rounded p-3">
                  <div className="flex justify-between items-center mb-2 pb-2 border-b border-white/5">
                    <span className="font-mono text-xs text-primary">{geo.ip}</span>
                    <span className="text-[10px] bg-[#1a1a1a] px-2 py-0.5 rounded text-gray-400 font-mono">AS/ISP</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                    <div><span className="text-gray-500">LOC:</span> {geo.city}, {geo.country}</div>
                    <div><span className="text-gray-500">COORD:</span> {geo.lat}, {geo.lon}</div>
                    <div className="col-span-2 truncate"><span className="text-gray-500">ISP:</span> {geo.isp || 'UNKNOWN'}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-[10px] font-mono text-gray-600 bg-[#111] p-3 rounded text-center border border-white/5">
              NO GEOLOCATION DATA RECOVERED
            </div>
          )}
        </section>

        {/* Transmission Metadata */}
        <section>
          <SectionTitle icon={<Fingerprint />} title="TRANSMISSION METADATA" />
          <div className="bg-[#111] rounded p-4 border border-white/5 text-[10px] font-mono space-y-2">
            <MetaRow label="FROM" value={data.sender} />
            <MetaRow label="TO" value={data.recipient} />
            <MetaRow label="SUBJ" value={data.subject} />
            <MetaRow label="TIME" value={data.date} />
            <div className="pt-2 mt-2 border-t border-white/5 text-gray-400 break-all">
              <span className="text-primary">SHA256:</span> {data.sha256_hash}
            </div>
          </div>
        </section>

        {/* Auth Results */}
        <section>
          <SectionTitle icon={<ShieldAlert />} title="AUTH INTEGRITY" />
          <div className="grid grid-cols-3 gap-2">
            <AuthBadge label="SPF" result={data.spf_result} />
            <AuthBadge label="DKIM" result={data.dkim_result} />
            <AuthBadge label="DMARC" result={data.dmarc_result} />
          </div>
          {data.lookalike_domains && data.lookalike_domains.length > 0 && (
            <div className="mt-2 p-2 bg-danger/10 border border-danger/20 rounded text-[10px] font-mono">
              <span className="text-danger font-bold mr-2">SPOOF DETECTED:</span>
              <span className="text-gray-300">{data.lookalike_domains.join(', ')}</span>
            </div>
          )}
        </section>

        {/* Network Graph */}
        <section>
          <SectionTitle icon={<Network />} title="NETWORK ARTIFACTS" />
          <div className="bg-[#111] rounded p-3 border border-white/5">
            <div className="text-[9px] font-bold tracking-widest text-gray-500 mb-2 uppercase">Extracted URLs</div>
            <div className="max-h-24 overflow-y-auto space-y-1">
              {data.extracted_urls?.map((url: string, i: number) => (
                <div key={i} className={`text-[10px] font-mono p-1.5 rounded truncate ${data.suspicious_urls?.includes(url) ? 'bg-danger/20 text-danger' : 'bg-[#1a1a1a] text-gray-400'}`}>
                  {url}
                </div>
              ))}
              {(!data.extracted_urls || data.extracted_urls.length === 0) && (
                <div className="text-[10px] text-gray-600 font-mono">None detected</div>
              )}
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};

const SectionTitle = ({ icon, title }: any) => (
  <div className="flex items-center text-[10px] font-bold tracking-[0.2em] text-gray-400 mb-3 border-b border-white/5 pb-1">
    {React.cloneElement(icon, { className: "w-3 h-3 mr-2 text-primary" })}
    {title}
  </div>
);

const MetaRow = ({ label, value }: any) => (
  <div className="flex">
    <span className="w-12 text-gray-500 shrink-0">{label}:</span>
    <span className="text-gray-300 truncate" title={value}>{value || 'N/A'}</span>
  </div>
);

const MiniIndicator = ({ title, active }: { title: string, active: boolean }) => (
  <div className={`py-1.5 px-1 rounded text-center border text-[9px] font-bold tracking-wider ${
    active ? 'bg-danger/20 border-danger/50 text-danger shadow-[0_0_10px_rgba(239,68,68,0.2)]' : 'bg-[#151515] border-white/5 text-gray-600'
  }`}>
    {title}
  </div>
);

const AuthBadge = ({ label, result }: { label: string, result: string }) => {
  const isPass = result === 'pass';
  const isFail = result === 'fail' || result === 'softfail';
  
  return (
    <div className={`p-2 rounded text-center border text-[10px] font-mono ${
      isPass ? 'bg-success/10 border-success/30 text-success' : 
      isFail ? 'bg-danger/10 border-danger/30 text-danger' : 
      'bg-[#1a1a1a] border-white/5 text-gray-500'
    }`}>
      <div className="font-bold tracking-widest uppercase mb-1 text-[8px] text-gray-500">{label}</div>
      {result || 'NONE'}
    </div>
  );
};

export default AnalysisReport;
