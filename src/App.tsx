import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ReportProblem from './pages/ReportProblem';
import MyComplaints from './pages/MyComplaints';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/AdminLayout';
import { useAuth } from './context/AuthContext';
import { supabase } from './lib/supabase';
import { ShieldAlert } from 'lucide-react';

// --- NEW IMPORTS FOR PASSWORD RESET ---
import ForgotPassword from './pages/ForgotPassword';
import UpdatePassword from './pages/UpdatePassword';

// --- Custom Route Guard for Admins ---
function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      return;
    }

    const checkAdmin = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();
      
      setIsAdmin(data?.role === 'admin');
    };

    checkAdmin();
  }, [user]);

  if (authLoading || isAdmin === null) {
    return (
      <div className="min-h-screen bg-[#0a1f16] flex flex-col items-center justify-center text-white">
        <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-lg font-medium tracking-widest uppercase">Verifying access...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="admin-layout flex items-center justify-center min-h-screen relative overflow-hidden">
        <div className="absolute inset-0 bg-red-900/20 mix-blend-multiply"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-500/10 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="glass-card p-10 md:p-14 text-center max-w-xl mx-4 z-50 border border-white/10 shadow-2xl relative">
          <div className="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/30 shadow-[0_0_40px_rgba(239,68,68,0.3)]">
            <ShieldAlert size={48} className="text-red-500 animate-pulse" />
          </div>
          <h1 className="text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-700 drop-shadow-sm mb-4 tracking-tighter">
            ACCESS DENIED
          </h1>
          <p className="text-lg md:text-xl text-white font-medium mb-6">
            You do not have the required permissions to view this page.
          </p>
          <div className="bg-white/5 text-gray-300 p-4 rounded-xl text-sm border border-white/10 mb-8 backdrop-blur-sm">
            Only authorized <strong className="text-white">GramConnect Administrators</strong> can access this dashboard. If you believe this is a mistake, please contact your local Panchayat office.
          </div>
          <button 
            onClick={() => window.location.href = '/'}
            className="bg-white text-forest font-bold py-3 px-8 rounded-xl hover:bg-gray-200 transition-all duration-300 shadow-xl hover:-translate-y-1"
          >
            Return to Homepage
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

function App() {
  return (
    <BrowserRouter>
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: '#123D2E',
            color: '#fff',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            backdropFilter: 'blur(10px)',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      
      <Routes>
        {/* PUBLIC ROUTES */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* NEW PASSWORD RESET ROUTES */}
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/update-password" element={<UpdatePassword />} />

        {/* CITIZEN ROUTES */}
        <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/report" element={<ProtectedRoute><ReportProblem /></ProtectedRoute>} />
        <Route path="/my-complaints" element={<ProtectedRoute><MyComplaints /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

        {/* ADMIN ROUTES */}
        <Route path="/admin" element={
          <AdminRoute>
            <AdminLayout>
              <AdminDashboard />
            </AdminLayout>
          </AdminRoute>
        } />
        
        <Route path="*" element={<div className="p-10 text-center text-xl">Page Not Found</div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;