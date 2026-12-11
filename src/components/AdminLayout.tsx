import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { 
  Sprout, LayoutDashboard, FileText, Clock, UserCheck, 
  LogOut, Bell, Search, Menu, CheckCircle, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [activeName, setActiveName] = useState('Overview');
  const [globalSearch, setGlobalSearch] = useState(''); // NEW: Global Search State
  const [isNotifOpen, setIsNotifOpen] = useState(false); // NEW: Notification Dropdown State
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const menuItems = [
    { name: 'Overview', icon: LayoutDashboard, filter: 'all' },
    { name: 'All Complaints', icon: FileText, filter: 'all' },
    { name: 'Pending', icon: Clock, filter: 'submitted' },
    { name: 'Under Review', icon: AlertCircle, filter: 'under_review' },
    { name: 'Assigned', icon: UserCheck, filter: 'assigned' },
    { name: 'Resolved', icon: CheckCircle, filter: 'resolved' },
  ];

  return (
    <div className="admin-layout">
      
      {/* MOBILE OVERLAY */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`
        fixed lg:static top-0 left-0 h-screen w-72 z-50 flex-shrink-0 flex flex-col
        glass-panel shadow-2xl
        transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-8 flex items-center gap-3 border-b border-white/10">
          <div className="bg-emerald p-2 rounded-xl text-white shadow-lg shadow-emerald/30">
            <Sprout size={28} />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white">GramConnect</span>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
          <p className="px-4 text-xs font-bold text-mint/50 uppercase tracking-wider mb-4">Menu</p>
          
          {menuItems.map((item) => {
            const isActive = activeName === item.name;

            return (
              <button
                key={item.name}
                onClick={() => {
                  setActiveName(item.name);
                  setActiveTab(item.filter);
                  setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-300 ${
                  isActive
                    ? 'bg-emerald-500/20 text-white border border-emerald-500/50 shadow-[inset_0_0_15px_rgba(16,185,129,0.2)] font-semibold translate-x-1' 
                    : 'text-mint/60 hover:bg-white/5 hover:text-white font-medium hover:translate-x-1'
                }`}
              >
                <item.icon size={22} className={isActive ? 'text-emerald-300' : 'text-mint/50'} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>

        <div className="p-6 border-t border-white/10 space-y-2">
          <button onClick={handleLogout} className="w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-all font-medium">
            <LogOut size={22} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden w-full">
        
        {/* TOP HEADER */}
        <header className="glass-panel px-6 py-4 flex items-center justify-between z-30 border-b border-white/10 shadow-lg">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 text-white hover:bg-white/10 rounded-lg">
              <Menu size={24} />
            </button>
            <div>
              <h1 className="text-xl font-bold text-white tracking-wide">Welcome back, Admin</h1>
              <p className="text-sm text-mint/70">
                {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* WORKING SEARCH BAR */}
            <div className="hidden md:flex items-center bg-black/20 border border-white/10 px-4 py-2.5 rounded-full">
              <Search size={18} className="text-mint/60" />
              <input 
                type="text" 
                placeholder="Search..." 
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                className="bg-transparent border-none outline-none ml-3 text-sm text-white placeholder-mint/50 w-48" 
              />
            </div>

            {/* WORKING NOTIFICATION BELL */}
            <div className="relative">
              <button 
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="relative p-2 text-mint hover:text-white transition-colors"
              >
                <Bell size={22} />
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#123D2E] animate-pulse"></span>
              </button>

              <AnimatePresence>
                {isNotifOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-4 w-80 bg-[#0a1f16] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50"
                  >
                    <div className="p-4 border-b border-white/10 bg-black/20">
                      <h4 className="text-sm font-bold text-white uppercase tracking-wider">Recent Alerts</h4>
                    </div>
                    <div className="p-2">
                      <div className="p-3 hover:bg-white/5 rounded-xl cursor-pointer transition">
                        <p className="text-xs text-amber-400 font-bold mb-1">New Complaint Submitted</p>
                        <p className="text-sm text-white">GC-8472 - Street Light Repair</p>
                        <p className="text-[10px] text-gray-500 mt-1">2 mins ago</p>
                      </div>
                      <div className="p-3 hover:bg-white/5 rounded-xl cursor-pointer transition">
                        <p className="text-xs text-red-400 font-bold mb-1">Complaint Reopened</p>
                        <p className="text-sm text-white">GC-7219 - Drainage Issue</p>
                        <p className="text-[10px] text-gray-500 mt-1">1 hour ago</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-3 border-l border-white/20 pl-6">
              <div className="w-10 h-10 bg-emerald rounded-full flex items-center justify-center text-white font-bold">AD</div>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Pass globalSearch to children */}
            {React.isValidElement(children) 
              ? React.cloneElement(children as React.ReactElement<any>, { activeTab, activeName, globalSearch }) 
              : children}
          </div>
        </div>
      </main>
    </div>
  );
}