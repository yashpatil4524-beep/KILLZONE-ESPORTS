import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppStore } from '../store';
import { Bell, LogOut, Crosshair, Home, ShieldAlert, FileText, Menu, X, CheckCircle2, Trash2, Users, Lock, AlertTriangle, UserPlus, XCircle, MessageSquare, Sun, Moon, Info } from 'lucide-react';
import { useSoundEffects } from '../hooks/useSoundEffects';
import EsportsBackground from './EsportsBackground';
import NotificationToast from './NotificationToast';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { currentUser, logout, activeTab, setActiveTab, theme, setTheme } = useAppStore();
  const { playSound } = useSoundEffects();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showDisconnectConfirm, setShowDisconnectConfirm] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const playHover = () => playSound('hover');
  const playClick = () => playSound('click');

  const handleLogout = () => {
    playSound('error');
    logout();
  };

  return (
    <div className="min-h-screen text-white flex overflow-hidden relative">
      <EsportsBackground />
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            key="sidebar-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 md:hidden z-40 backdrop-blur-sm"
          />
        )}
        {sidebarOpen && (
          <motion.div
            key="sidebar-panel"
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="w-64 glass-panel border-r border-kz-border flex-shrink-0 z-50 flex flex-col fixed inset-y-0 left-0 md:sticky md:top-0 h-screen"
          >
            <div className="p-6 border-b border-kz-border flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full overflow-hidden border border-kz-primary shadow-[0_0_10px_rgba(212,175,55,0.3)] bg-kz-dark">
                  <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.src = 'https://placehold.co/150x150/070B14/D4AF37.png?text=KZE'; }} />
                </div>
                <span className="font-black uppercase tracking-tighter text-xl text-white">Kill Zone <span className="text-kz-primary">Esports</span></span>
              </div>
              <button 
                className="md:hidden text-zinc-400 hover:text-white" 
                onMouseEnter={playHover}
                onClick={() => { playClick(); setSidebarOpen(false); }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 flex-1 flex flex-col space-y-4 min-h-0 overflow-hidden">
              <div className="mb-6">
                <p className="text-xs text-zinc-500 uppercase tracking-widest font-mono mb-2">Operative</p>
                <div className="flex items-center space-x-4 bg-[#ffffff05] p-3 rounded-lg border border-kz-border">
                  <div className="w-10 h-10 rounded-full border border-kz-primary/50 p-0.5 bg-gradient-to-tr from-kz-primary to-transparent">
                    <div className="w-full h-full rounded-full bg-[#1a1a1a] flex items-center justify-center overflow-hidden">
                      <div className="w-8 h-8 bg-zinc-800 rounded-full flex items-center justify-center font-black text-zinc-400">
                        {(currentUser?.ign || currentUser?.username || '').substring(0, 2)}
                      </div>
                    </div>
                  </div>
                  <div>
                    <p className="font-bold text-sm">{currentUser?.ign || currentUser?.username}</p>
                    <p className="text-xs text-kz-primary font-mono">Level {currentUser?.level}</p>
                  </div>
                </div>
              </div>

              <nav className="flex-1 space-y-2 overflow-y-auto pr-2 pb-4">
                <div 
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg cursor-pointer transition-all border ${
                    activeTab === 'dashboard' 
                      ? 'bg-kz-primary/10 border-kz-primary text-kz-primary font-bold' 
                      : 'hover:bg-zinc-900 border-transparent text-zinc-400 hover:text-white'
                  }`}
                  onMouseEnter={playHover}
                  onClick={() => {
                    playClick();
                    setActiveTab('dashboard');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <Home className="w-5 h-5" />
                  <span className="font-black uppercase tracking-tighter">Dashboard</span>
                </div>

                <div 
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg cursor-pointer transition-all border ${
                    activeTab === 'about' 
                      ? 'bg-kz-primary/10 border-kz-primary text-kz-primary font-bold' 
                      : 'hover:bg-zinc-900 border-transparent text-zinc-400 hover:text-white'
                  }`}
                  onMouseEnter={playHover}
                  onClick={() => {
                    playClick();
                    setActiveTab('about');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <Info className="w-5 h-5" />
                  <span className="font-black uppercase tracking-tighter">About</span>
                </div>
                
                {currentUser?.role === 'user' && (
                  <>
                    <div 
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg cursor-pointer transition-all border ${
                        activeTab === 'profile' 
                          ? 'bg-kz-primary/10 border-kz-primary text-kz-primary font-bold' 
                          : 'hover:bg-zinc-900 border-transparent text-zinc-400 hover:text-white'
                      }`}
                      onMouseEnter={playHover}
                      onClick={() => {
                        playClick();
                        setActiveTab('profile');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      <Crosshair className="w-5 h-5" />
                      <span className="font-black uppercase tracking-tighter">Operative Profile</span>
                    </div>

                    <div 
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg cursor-pointer transition-all border ${
                        activeTab === 'friends' 
                          ? 'bg-kz-primary/10 border-kz-primary text-kz-primary font-bold' 
                          : 'hover:bg-zinc-900 border-transparent text-zinc-400 hover:text-white'
                      }`}
                      onMouseEnter={playHover}
                      onClick={() => {
                        playClick();
                        setActiveTab('friends');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      <Users className="w-5 h-5" />
                      <span className="font-black uppercase tracking-tighter">Add Friends</span>
                    </div>

                    <div 
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg cursor-pointer transition-all border ${
                        activeTab === 'comms' 
                          ? 'bg-kz-primary/10 border-kz-primary text-kz-primary font-bold' 
                          : 'hover:bg-zinc-900 border-transparent text-zinc-400 hover:text-white'
                      }`}
                      onMouseEnter={playHover}
                      onClick={() => {
                        playClick();
                        setActiveTab('comms');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      <MessageSquare className="w-5 h-5" />
                      <span className="font-black uppercase tracking-tighter">Squad Comms</span>
                    </div>

                    <div 
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg cursor-pointer transition-all border ${
                        activeTab === 'notifications' 
                          ? 'bg-kz-primary/10 border-kz-primary text-kz-primary font-bold' 
                          : 'hover:bg-zinc-900 border-transparent text-zinc-400 hover:text-white'
                      }`}
                      onMouseEnter={playHover}
                      onClick={() => {
                        playClick();
                        setActiveTab('notifications');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      <Bell className="w-5 h-5" />
                      <span className="font-black uppercase tracking-tighter">Notifications</span>
                    </div>

                    <div 
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg cursor-pointer transition-all border ${
                        activeTab === 'alerts' 
                          ? 'bg-kz-primary/10 border-kz-primary text-kz-primary font-bold' 
                          : 'hover:bg-zinc-900 border-transparent text-zinc-400 hover:text-white'
                      }`}
                      onMouseEnter={playHover}
                      onClick={() => {
                        playClick();
                        setActiveTab('alerts');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      <AlertTriangle className="w-5 h-5" />
                      <span className="font-black uppercase tracking-tighter">Alerts</span>
                    </div>

                    <div 
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg cursor-pointer transition-all border ${
                        activeTab === 'anomaly' 
                          ? 'bg-kz-primary/10 border-kz-primary text-kz-primary font-bold' 
                          : 'hover:bg-zinc-900 border-transparent text-zinc-400 hover:text-white'
                      }`}
                      onMouseEnter={playHover}
                      onClick={() => {
                        playClick();
                        setActiveTab('anomaly');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      <ShieldAlert className="w-5 h-5" />
                      <span className="font-black uppercase tracking-tighter">Anomaly Reporting</span>
                    </div>

                    <div 
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg cursor-pointer transition-all border ${
                        activeTab === 'security' 
                          ? 'bg-kz-primary/10 border-kz-primary text-kz-primary font-bold' 
                          : 'hover:bg-zinc-900 border-transparent text-zinc-400 hover:text-white'
                      }`}
                      onMouseEnter={playHover}
                      onClick={() => {
                        playClick();
                        setActiveTab('security');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      <Lock className="w-5 h-5" />
                      <span className="font-black uppercase tracking-tighter">Account Security</span>
                    </div>

                    <div 
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg cursor-pointer transition-all border mt-8 ${
                        activeTab === 'danger' 
                          ? 'bg-red-950/20 border-red-500/50 text-red-500 font-bold' 
                          : 'hover:bg-red-950/10 border-transparent text-red-500/70 hover:text-red-500'
                      }`}
                      onMouseEnter={playHover}
                      onClick={() => {
                        playClick();
                        setActiveTab('danger');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      <Trash2 className="w-5 h-5" />
                      <span className="font-black uppercase tracking-tighter">Danger Zone</span>
                    </div>
                  </>
                )}
                {currentUser?.role === 'admin' && (
                  <>
                    <div 
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg cursor-pointer transition-all border ${
                        activeTab === 'comms_surveillance' 
                          ? 'bg-kz-primary/10 border-kz-primary text-kz-primary font-bold' 
                          : 'hover:bg-zinc-900 border-transparent text-zinc-400 hover:text-white'
                      }`}
                      onMouseEnter={playHover}
                      onClick={() => {
                        playClick();
                        setActiveTab('comms_surveillance');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      <MessageSquare className="w-5 h-5" />
                      <span className="font-black uppercase tracking-tighter">Comms Surveillance</span>
                    </div>

                    <div 
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg cursor-pointer transition-all border ${
                        activeTab === 'security' 
                          ? 'bg-kz-primary/10 border-kz-primary text-kz-primary font-bold' 
                          : 'hover:bg-zinc-900 border-transparent text-zinc-400 hover:text-white'
                      }`}
                      onMouseEnter={playHover}
                      onClick={() => {
                        playClick();
                        setActiveTab('security');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      <Lock className="w-5 h-5" />
                      <span className="font-black uppercase tracking-tighter">Admin Security</span>
                    </div>
                  </>
                )}
              </nav>
              
              <button 
                onClick={() => { playClick(); setShowDisconnectConfirm(true); }}
                onMouseEnter={playHover}
                className="flex items-center justify-center space-x-2 w-full p-3 bg-zinc-900 hover:bg-black/50 hover:text-kz-primary border border-zinc-800 rounded-lg transition-colors group text-zinc-400"
              >
                <LogOut className="w-4 h-4 group-hover:text-kz-primary transition-colors" />
                <span className="text-sm font-mono uppercase tracking-wider">Disconnect</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 glass-panel border-b border-kz-border flex items-center justify-between px-4 z-40 relative">
          <button 
            onClick={() => { playClick(); setSidebarOpen(!sidebarOpen); }}
            onMouseEnter={playHover}
            className="p-2 text-zinc-400 hover:text-white transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="flex items-center space-x-4 relative">
            <div className="flex flex-col items-end mr-2 md:mr-4">
              <div className="font-mono text-kz-primary font-bold tracking-widest text-sm md:text-lg neon-text">
                {currentTime.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </div>
              <div className="text-[8px] md:text-[10px] uppercase text-zinc-500 font-black tracking-widest">
                {currentTime.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              </div>
            </div>
            
            <button
              onClick={() => {
                playClick();
                setTheme(theme === 'dark' ? 'light' : 'dark');
              }}
              onMouseEnter={playHover}
              className="w-10 h-10 rounded-full border border-kz-border flex items-center justify-center bg-black/40 hover:bg-kz-primary/20 hover:text-kz-primary transition-colors text-zinc-400 shadow-[0_0_10px_rgba(0,0,0,0.5)]"
              title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Scrollable Main Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 relative">
          <div className="max-w-7xl mx-auto relative z-10">
            {children}
          </div>
        </main>
      </div>

      {/* Disconnect confirmation modal popup */}
      <AnimatePresence>
        {showDisconnectConfirm && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md" 
              onClick={() => setShowDisconnectConfirm(false)}
            />
            
            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -30 }}
              className="relative z-50 bg-zinc-950 border border-red-500/40 p-8 rounded-2xl max-w-md w-full text-center shadow-[0_0_50px_rgba(239,68,68,0.25)] border-t-4 border-t-red-500"
            >
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/30">
                <LogOut className="w-8 h-8 text-red-500" />
              </div>
              
              <h2 className="text-2xl font-black uppercase text-white mb-2 tracking-tight">Do you want to disconnect?</h2>
              
              {/* Reminder notification */}
              <div className="bg-red-950/20 border border-red-500/20 rounded-lg p-4 font-mono text-xs text-red-400 text-left space-y-2 mb-6">
                <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-red-300">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-red-400 animate-pulse" />
                  <span>REMINDER TRANSMISSION</span>
                </div>
                <p className="leading-relaxed text-zinc-300">
                  You are going to disconnect or log out of the website. Your active tactical deployment on the Killzone Esports platform will be securely suspended.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => { playClick(); setShowDisconnectConfirm(false); }}
                  onMouseEnter={playHover}
                  className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-3 rounded-lg uppercase text-xs tracking-widest transition-colors font-mono border border-zinc-800"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    playClick();
                    localStorage.setItem('kz_logged_out_success', 'true');
                    handleLogout();
                    setShowDisconnectConfirm(false);
                  }}
                  onMouseEnter={playHover}
                  className="flex-1 bg-red-600 hover:bg-red-500 text-white font-black py-3 rounded-lg uppercase text-xs tracking-widest transition-colors shadow-[0_0_15px_rgba(220,38,38,0.3)]"
                >
                  Disconnect
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <NotificationToast />
    </div>
  );
}
