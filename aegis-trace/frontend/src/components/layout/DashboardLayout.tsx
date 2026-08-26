import React, { useState, useRef } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Activity, Shield, Crosshair, Globe, Settings, HelpCircle, LogOut, Terminal, UploadCloud, X } from 'lucide-react';
import api from '../../api';

const DashboardLayout: React.FC = () => {
  const navigate = useNavigate();
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', e.target.files[0]);

    try {
      await api.post('/analyze', formData);
      setIsUploadModalOpen(false);
      // Depending on architecture, Dashboard might fetch via WS or we can trigger a refresh here.
      // Assuming Dashboard handles the ws event for NEW_ANALYSIS.
    } catch (err) {
      console.error(err);
      alert('Failed to analyze file');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
         fileInputRef.current.value = '';
      }
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: Activity },
    { name: 'Geo-Intelligence', path: '/geo', icon: Globe },
    { name: 'Forensics', path: '/forensics', icon: Crosshair },
    { name: 'Intercepts', path: '/intercepts', icon: Shield },
  ];

  return (
    <div className="flex h-screen bg-background text-gray-200 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-surface border-r border-white/5 flex flex-col justify-between shrink-0 shadow-2xl relative z-10">
        <div>
          {/* Logo */}
          <div className="h-20 flex items-center px-6 border-b border-white/5">
            <Shield className="w-8 h-8 text-primary mr-3" />
            <span className="text-xl font-bold tracking-wider text-white neon-text">SENTINEL AI</span>
          </div>

          {/* Analyst Profile */}
          <div className="px-6 py-6 flex items-center space-x-3">
            <div className="w-10 h-10 rounded-md bg-surfaceLight border border-primary/20 flex items-center justify-center overflow-hidden">
               <Terminal className="w-5 h-5 text-primary" />
            </div>
            <div>
              <div className="text-sm font-medium text-white">Analyst Console</div>
              <div className="text-xs text-textMuted font-mono">Terminal 01-A</div>
            </div>
          </div>

          <div className="px-4 mb-6">
             <button 
                onClick={() => setIsUploadModalOpen(true)}
                className="w-full py-2.5 px-4 bg-primary/10 hover:bg-primary/20 border border-primary/30 rounded text-primary text-sm font-medium transition-all shadow-primaryGlow flex items-center justify-center"
             >
                <span className="mr-2 text-lg leading-none">+</span> New Investigation
             </button>
          </div>

          {/* Navigation */}
          <nav className="px-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-primary/10 text-primary border-l-2 border-primary'
                        : 'text-textMuted hover:bg-surfaceLight hover:text-white border-l-2 border-transparent'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 mr-3" />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-white/5 space-y-1">
          <button onClick={() => alert('Settings Module: Administrative privileges required.')} className="flex w-full items-center px-3 py-2 rounded-md text-sm font-medium text-textMuted hover:bg-surfaceLight hover:text-white transition-colors">
            <Settings className="w-4 h-4 mr-3" />
            Settings
          </button>
          <button onClick={() => alert('Support Module: Connecting to secure channel...')} className="flex w-full items-center px-3 py-2 rounded-md text-sm font-medium text-textMuted hover:bg-surfaceLight hover:text-white transition-colors">
            <HelpCircle className="w-4 h-4 mr-3" />
            Support
          </button>
          <button
            onClick={handleLogout}
            className="flex w-full items-center px-3 py-2 rounded-md text-sm font-medium text-danger/80 hover:bg-danger/10 hover:text-danger transition-colors mt-2"
          >
            <LogOut className="w-4 h-4 mr-3" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#040811] relative">
         {/* Background Grid Pattern (Subtle) */}
         <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
         
         <div className="flex-1 overflow-auto relative z-10 p-8">
            <Outlet />
         </div>
      </main>

      {/* Upload Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 bg-background/90 backdrop-blur-sm z-[100] flex items-center justify-center">
           <div className="glass-panel p-8 rounded-xl w-full max-w-md border border-primary/30 shadow-[0_0_50px_rgba(0,240,255,0.1)] relative">
              <button 
                 onClick={() => setIsUploadModalOpen(false)} 
                 className="absolute top-4 right-4 text-textMuted hover:text-white"
              >
                 <X className="w-5 h-5" />
              </button>
              
              <div className="mb-6">
                 <h2 className="text-xl font-bold text-white neon-text uppercase tracking-widest">Ingest Target</h2>
                 <p className="text-xs text-textMuted font-mono mt-1">Provide .EML file for deep forensic analysis.</p>
              </div>

              <div className="relative border-2 border-dashed border-white/20 rounded-lg p-10 flex flex-col items-center justify-center hover:border-primary/50 transition-colors cursor-pointer bg-[#0a101f]">
                 <input 
                    type="file" 
                    accept=".eml"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    disabled={isUploading}
                 />
                 <UploadCloud className={`w-10 h-10 mb-3 ${isUploading ? 'text-primary animate-bounce' : 'text-gray-500'}`} />
                 <span className="font-mono text-sm tracking-widest text-white">
                    {isUploading ? 'ANALYZING...' : 'SELECT OR DROP FILE'}
                 </span>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default DashboardLayout;
