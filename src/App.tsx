import React from 'react';
import { AppProvider, useAppStore } from './store';
import Auth from './components/Auth';
import DashboardLayout from './components/DashboardLayout';
import UserDashboard from './components/UserDashboard';
import AdminPanel from './components/AdminPanel';
import { ServerCrash } from 'lucide-react';

function AppContent() {
  const { currentUser, maintenanceMode } = useAppStore();

  if (maintenanceMode && currentUser?.role === 'user') {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-zinc-900 border border-red-500/30 p-8 rounded-xl text-center space-y-6 shadow-[0_0_50px_rgba(239,68,68,0.15)] relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-red-500/50 animate-pulse"></div>
          
          <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-2 border border-red-500/30">
            <ServerCrash className="w-10 h-10 text-red-500" />
          </div>
          
          <h1 className="text-3xl font-black text-white uppercase tracking-tighter">
            System <span className="text-red-500">Offline</span>
          </h1>
          
          <div className="bg-black/50 rounded-lg p-4 font-mono text-sm border border-zinc-800">
            <p className="text-zinc-400 mb-2">STATUS: <span className="text-red-400 font-bold">MAINTENANCE_ACTIVE</span></p>
            <p className="text-zinc-300">The Kill Zone servers are currently undergoing mandatory maintenance and protocol updates. Access is restricted.</p>
          </div>
          
          <p className="text-xs text-zinc-600 font-mono uppercase tracking-widest mt-8">
            Check back later
          </p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Auth />;
  }

  return (
    <DashboardLayout>
      {currentUser.role === 'admin' ? <AdminPanel /> : <UserDashboard />}
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

