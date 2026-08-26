import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Lock, Eye, Cloud, Crosshair, ArrowRight, Globe, AlertTriangle } from 'lucide-react';

const Login = () => {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      const formData = new URLSearchParams();
      formData.append('username', username);
      formData.append('password', password);
      
      // Assume api is imported from '../api'
      const { default: api } = await import('../api');
      
      const res = await api.post('/token', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });
      localStorage.setItem('token', res.data.access_token);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Authentication failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#040811] text-gray-200 font-sans selection:bg-primary/30 relative overflow-x-hidden">
      
      {/* Navbar */}
      <nav className="absolute top-0 w-full px-8 py-6 flex justify-between items-center z-50">
         <div className="flex items-center">
            <Shield className="w-6 h-6 text-primary mr-2" />
            <span className="text-lg font-bold tracking-wider text-white">SENTINEL AI</span>
         </div>
         
         <div className="hidden md:flex space-x-8 text-sm font-medium text-textMuted">
            <a href="#" className="text-white border-b border-primary pb-1">Platform</a>
            <a href="#" className="hover:text-white transition-colors">Solutions</a>
            <a href="#" className="hover:text-white transition-colors">Intelligence</a>
            <a href="#" className="hover:text-white transition-colors">Pricing</a>
         </div>

         <div className="flex items-center space-x-6">
            <button 
               onClick={() => setIsLoginModalOpen(true)}
               className="text-sm font-medium text-textMuted hover:text-white transition-colors"
            >
               Login
            </button>
            <button className="px-5 py-2 bg-primary/20 hover:bg-primary text-primary hover:text-surfaceLight border border-primary text-sm font-medium transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)] hover:shadow-[0_0_25px_rgba(0,240,255,0.6)]">
               REQUEST DEMO
            </button>
         </div>
      </nav>

      <main className="pt-32 pb-20 px-8 max-w-7xl mx-auto">
         {/* Hero Section */}
         <div className="grid md:grid-cols-2 gap-12 items-center mb-32">
            <div>
               <div className="inline-flex items-center px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-[10px] font-mono tracking-widest uppercase mb-6 shadow-primaryGlow">
                  <Shield className="w-3 h-3 mr-2" />
                  SYSTEM STATUS : ACTIVE
               </div>
               
               <h1 className="text-5xl md:text-6xl font-bold text-white leading-tight tracking-tight mb-6">
                  The Future of <br/>
                  <span className="text-primary">Email Security</span> <br/>
                  is Autonomous.
               </h1>
               
               <p className="text-textMuted text-lg max-w-md mb-8 leading-relaxed">
                  Deploy AI-driven interceptors that neutralize zero-day phishing, malware, and BEC attacks before they reach the inbox. Secure your enterprise with mathematical precision.
               </p>
               
               <div className="flex space-x-4">
                  <button onClick={() => alert('Accessing Enterprise Secure Gateway...')} className="px-6 py-3 bg-primary text-surfaceLight font-semibold text-sm flex items-center hover:bg-white transition-colors">
                     SECURE YOUR ENTERPRISE <ArrowRight className="w-4 h-4 ml-2" />
                  </button>
                  <button onClick={() => alert('Redirecting to Architecture Documentation...')} className="px-6 py-3 border border-white/20 text-white font-semibold text-sm hover:bg-white/5 transition-colors">
                     READ ARCHITECTURE DOCS
                  </button>
               </div>
            </div>
            
            <div className="relative">
               {/* Decorative Graphic representing "Global Email Threat Intelligence" */}
               <div className="aspect-square bg-surface border border-white/5 p-4 relative overflow-hidden flex flex-col justify-end group">
                  <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-30 mix-blend-screen group-hover:scale-105 transition-transform duration-1000"></div>
                  <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent"></div>
                  
                  {/* Floating UI Elements */}
                  <div className="absolute top-6 right-6 bg-surfaceLight/80 backdrop-blur border border-primary/30 p-3 rounded">
                     <div className="text-[9px] font-mono text-primary flex items-center mb-1">
                        <span className="w-1.5 h-1.5 bg-primary rounded-full mr-1 animate-pulse"></span>
                        SCANNING TRAFFIC
                     </div>
                     <div className="text-[10px] font-mono text-white">THROUGHPUT: 3.4 TB/s</div>
                     <div className="text-[10px] font-mono text-white">ANOMALIES: 0.003%</div>
                  </div>

                  <div className="relative z-10">
                     <h3 className="text-xl font-semibold text-white">Global Email Threat Intelligence</h3>
                     <p className="text-sm text-textMuted mt-1">Real-time visualization of secure email traffic and threat neutralization by Sentinel AI.</p>
                  </div>
               </div>
            </div>
         </div>

         {/* Stats Row */}
         <div className="grid grid-cols-3 gap-6 mb-32">
            <div className="glass-panel p-8 group">
               <Crosshair className="w-6 h-6 text-primary mb-4" />
               <div className="text-4xl font-bold text-white mb-1">99.9%</div>
               <div className="text-xs font-bold tracking-widest text-textMuted uppercase mb-3">DETECTION RATE</div>
               <p className="text-sm text-textMuted">Zero-day threat neutralization across all inbound vectors.</p>
            </div>
            <div className="glass-panel p-8 group">
               <Cloud className="w-6 h-6 text-primary mb-4" />
               <div className="text-4xl font-bold text-white mb-1">&lt;1ms</div>
               <div className="text-xs font-bold tracking-widest text-textMuted uppercase mb-3">ANALYSIS LATENCY</div>
               <p className="text-sm text-textMuted">Inline processing ensures zero disruption to mail flow.</p>
            </div>
            <div className="glass-panel p-8 group">
               <Eye className="w-6 h-6 text-primary mb-4" />
               <div className="text-4xl font-bold text-white mb-1">24/7</div>
               <div className="text-xs font-bold tracking-widest text-textMuted uppercase mb-3">FORENSIC MONITORING</div>
               <p className="text-sm text-textMuted">Continuous automated threat hunting and logging.</p>
            </div>
         </div>

         {/* Capabilities Section */}
         <div className="mb-32">
            <h2 className="text-2xl font-bold text-white mb-2">Institutional-Grade Capabilities</h2>
            <p className="text-textMuted max-w-2xl mb-12">Built for environments where failure is not an option. Our modular architecture provides comprehensive defense-in-depth.</p>
            
            <div className="grid md:grid-cols-3 gap-6">
               <div className="glass-panel p-8 flex flex-col justify-between">
                  <div>
                     <div className="w-10 h-10 bg-surfaceLight flex items-center justify-center border border-white/10 mb-6">
                        <Lock className="w-5 h-5 text-primary" />
                     </div>
                     <h3 className="text-lg font-semibold text-white mb-3">AI-Driven Interception</h3>
                     <p className="text-sm text-textMuted mb-8 leading-relaxed">
                        Proprietary neural networks analyze message intent, context, and semantic structure to block socially engineered attacks.
                     </p>
                  </div>
                  <div className="border border-white/5 p-3 bg-surfaceLight/30 text-xs font-mono">
                     <div className="flex justify-between text-textMuted mb-2">
                        <span>MODEL_CONFIDENCE</span>
                        <span className="text-success">99.8%</span>
                     </div>
                     <div className="h-1 bg-surface w-full rounded-full overflow-hidden">
                        <div className="h-full bg-success w-[99.8%] shadow-[0_0_8px_#00ff9d]"></div>
                     </div>
                  </div>
               </div>

               <div className="glass-panel p-8 flex flex-col justify-between">
                  <div>
                     <div className="w-10 h-10 bg-surfaceLight flex items-center justify-center border border-white/10 mb-6">
                        <Globe className="w-5 h-5 text-primary" />
                     </div>
                     <h3 className="text-lg font-semibold text-white mb-3">Geo-Spatial Intelligence</h3>
                     <p className="text-sm text-textMuted mb-8 leading-relaxed">
                        Correlate inbound connections with global threat infrastructure databases in real-time to deny access from hostile regions.
                     </p>
                  </div>
                  <div className="border border-danger/20 p-3 bg-danger/5 text-xs font-mono text-danger text-center">
                     <AlertTriangle className="w-3 h-3 inline mr-2" />
                     BLOCK_IP: 198.51.100.x
                  </div>
               </div>

               <div className="glass-panel p-8 flex flex-col justify-between">
                  <div>
                     <div className="w-10 h-10 bg-surfaceLight flex items-center justify-center border border-white/10 mb-6">
                        <Shield className="w-5 h-5 text-primary" />
                     </div>
                     <h3 className="text-lg font-semibold text-white mb-3">Forensic Header Analysis</h3>
                     <p className="text-sm text-textMuted mb-8 leading-relaxed">
                        Deep inspection of SMTP headers, SPF/DKIM/DMARC alignment, and routing paths to detect sophisticated spoofing.
                     </p>
                  </div>
                  <div className="border border-white/5 p-3 bg-surfaceLight/30 text-[10px] font-mono text-textMuted">
                     <div>Authentication Results:</div>
                     <div>spf=pass (sender IP is...)</div>
                     <div>dkim=pass (signature...)</div>
                     <div>dmarc=fail (p=reject) -{'>'} <span className="text-danger">BLOCKED</span></div>
                  </div>
               </div>
            </div>
         </div>
         
         {/* Footer CTA */}
         <div className="text-center pb-20">
            <Shield className="w-12 h-12 text-white/20 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-white mb-4">Ready to harden your perimeter?</h2>
            <p className="text-textMuted mb-8 max-w-lg mx-auto">Join leading security teams who trust SENTINEL AI to protect their most critical communication channels.</p>
            <button className="px-8 py-3 bg-primary hover:bg-white text-surfaceLight font-semibold transition-colors shadow-primaryGlow">
               SECURE YOUR ENTERPRISE
            </button>
         </div>

      </main>

      {/* Login Modal Overlay */}
      {isLoginModalOpen && (
         <div className="fixed inset-0 bg-background/90 backdrop-blur-sm z-[100] flex items-center justify-center">
            <div className="glass-panel p-10 w-full max-w-md border border-primary/30 shadow-[0_0_50px_rgba(0,240,255,0.1)]">
               <div className="flex justify-between items-start mb-8">
                  <div>
                     <h2 className="text-2xl font-bold text-white neon-text uppercase tracking-widest">Portal Access</h2>
                     <p className="text-xs text-textMuted font-mono mt-2">SECURE_AUTH_REQ</p>
                  </div>
                  <button onClick={() => setIsLoginModalOpen(false)} className="text-textMuted hover:text-white">✕</button>
               </div>
               
               <form onSubmit={handleLogin} className="space-y-6">
                  {error && (
                     <div className="p-3 text-xs font-mono rounded bg-danger/10 border border-danger/30 text-danger text-center">
                        {error}
                     </div>
                  )}
                  <div>
                     <label className="block text-xs font-bold tracking-widest text-textMuted mb-2 uppercase">Operator ID</label>
                     <input 
                        type="text" 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full bg-[#0a101f] border border-white/10 rounded px-4 py-3 text-white focus:outline-none focus:border-primary focus:shadow-[0_0_10px_rgba(0,240,255,0.2)] font-mono transition-all"
                        required
                        placeholder="admin"
                     />
                  </div>
                  <div>
                     <label className="block text-xs font-bold tracking-widest text-textMuted mb-2 uppercase">Passcode</label>
                     <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-[#0a101f] border border-white/10 rounded px-4 py-3 text-white focus:outline-none focus:border-primary focus:shadow-[0_0_10px_rgba(0,240,255,0.2)] font-mono transition-all"
                        required
                        placeholder="••••••••"
                     />
                  </div>
                  <div className="flex flex-col space-y-3">
                     <button 
                        type="submit" 
                        className="w-full py-3 bg-primary text-surfaceLight font-bold tracking-widest uppercase transition-all shadow-primaryGlow hover:bg-white"
                     >
                        Authenticate
                     </button>
                     <button 
                        type="button" 
                        onClick={async () => {
                           try {
                              const { default: api } = await import('../api');
                              await api.post('/register', { username, password });
                              alert('Operator Registration Successful. You may now Authenticate.');
                           } catch (err: any) {
                              setError(err.response?.data?.detail || 'Registration failed');
                           }
                        }}
                        className="w-full py-3 border border-primary/50 text-primary font-bold tracking-widest uppercase transition-all hover:bg-primary/10"
                     >
                        Register New Operator
                     </button>
                  </div>
               </form>
            </div>
         </div>
      )}
    </div>
  );
};

export default Login;
