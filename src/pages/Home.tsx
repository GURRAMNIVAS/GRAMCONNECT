import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { FileText, Sprout, Megaphone, Bell, Menu, X, User, LogOut, ShieldAlert } from 'lucide-react';

export default function Home() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();

  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [activityIndex, setActivityIndex] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  useEffect(() => {
    const fetchRecent = async () => {
      const { data } = await supabase
        .from('complaints')
        .select('complaint_code, category, status, created_at')
        .order('created_at', { ascending: false })
        .limit(3);

      if (data && data.length > 0) {
        setRecentActivities(data);
      }
    };
    fetchRecent();
  }, []);

  useEffect(() => {
    if (recentActivities.length <= 1) return;
    
    const interval = setInterval(() => {
      setActivityIndex((prev) => (prev + 1) % recentActivities.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [recentActivities.length]);

  const currentActivity = recentActivities[activityIndex];

  return (
    <main className="bg-[#0a1f16] text-white font-sans">

      {/* HERO SECTION */}
      <section className="relative min-h-screen flex flex-col justify-center items-center px-4 overflow-hidden">

        {/* Background Image with Overlay */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: 'url("/images/village-hero.jpg")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
         <div className="absolute inset-0 bg-gradient-to-b from-[#0a1f16]/70 via-[#0a1f16]/40 to-[#0a1f16]"></div>
        </div>

        {/* Navigation Bar */}
        {/* FIXED: Added pt-10 for mobile spacing, reset to pt-6 on laptop */}
        <header className="absolute top-0 w-full z-50 px-6 pt-10 sm:pt-6 pb-6 flex justify-between items-center max-w-7xl mx-auto">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shrink-0">
              <Sprout size={24} className="text-white" />
            </div>
            
            {/* FIXED: Restored the logo text and hid the tagline on mobile */}
            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-wide leading-none">{t('app_name')}</span>
              <p className="hidden sm:block text-[10px] text-emerald-300 tracking-widest uppercase mt-1">
                {t('tagline')}
              </p>
            </div>
          </Link>

          {/* DESKTOP NAV */}
          <nav className="hidden md:flex items-center space-x-6">
            {user ? (
              <>
                <Link to="/admin" className="text-sm font-medium text-amber-400/90 hover:text-amber-300 transition">{t('nav_admin')}</Link>
                <Link to="/my-complaints" className="text-sm font-medium text-gray-300 hover:text-white transition">{t('nav_my_complaints')}</Link>
                <Link to="/profile" className="text-sm font-medium text-gray-300 hover:text-white transition">{t('nav_profile')}</Link>
                <LanguageSwitcher />
                <button onClick={handleLogout} className="text-sm font-medium text-red-400/80 hover:text-red-400 transition">{t('nav_logout')}</button>
              </>
            ) : (
              <Link to="/login" className="text-sm font-bold text-emerald-400 hover:text-emerald-300 transition">{t('nav_login')}</Link>
            )}
          </nav>

          {/* MOBILE HAMBURGER BUTTON */}
          <div className="md:hidden flex items-center gap-2">
            <LanguageSwitcher />
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="text-white p-2 bg-white/10 rounded-lg backdrop-blur-md"
            >
              <Menu size={24} />
            </button>
          </div>
        </header>

        {/* MOBILE SLIDING MENU */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileMenuOpen(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] md:hidden"
              />
              
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed top-0 right-0 h-full w-[75vw] max-w-sm bg-[#0a1f16] border-l border-emerald-500/20 z-[70] md:hidden flex flex-col shadow-2xl"
              >
                <div className="p-6 flex justify-between items-center border-b border-white/10">
                  <span className="text-lg font-bold text-white">Menu</span>
                  <button 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-2 bg-white/5 rounded-full text-gray-400 hover:text-white"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="flex flex-col gap-2 p-6 flex-1">
                  {user ? (
                    <>
                      <Link to="/admin" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 p-4 rounded-xl hover:bg-white/5 text-amber-400 font-medium transition">
                        <ShieldAlert size={20} /> {t('nav_admin')}
                      </Link>
                      <Link to="/my-complaints" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 p-4 rounded-xl hover:bg-white/5 text-gray-200 font-medium transition">
                        <FileText size={20} /> {t('nav_my_complaints')}
                      </Link>
                      <Link to="/profile" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 p-4 rounded-xl hover:bg-white/5 text-gray-200 font-medium transition">
                        <User size={20} /> {t('nav_profile')}
                      </Link>
                      
                      <div className="mt-auto pt-6 border-t border-white/10">
                        <button 
                          onClick={handleLogout} 
                          className="flex items-center justify-center w-full gap-3 p-4 rounded-xl bg-red-500/10 text-red-400 font-bold hover:bg-red-500/20 transition"
                        >
                          <LogOut size={20} /> {t('nav_logout')}
                        </button>
                      </div>
                    </>
                  ) : (
                    <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center justify-center gap-3 p-4 rounded-xl bg-emerald-500 text-[#0a1f16] font-bold transition">
                      {t('nav_login')}
                    </Link>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* FLOATING RECENT ACTIVITY NOTIFICATION */}
        <AnimatePresence mode="wait">
          {currentActivity && (
            <motion.div
              key={currentActivity.complaint_code}
              initial={{ opacity: 0, y: -20, rotateX: -10 }}
              animate={{ 
                opacity: 1, 
                y: reduceMotion ? 0 : [0, -10, 0], 
                rotateX: 0,
                rotateY: reduceMotion ? 0 : [-2, 2, -2] 
              }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{
                opacity: { duration: 0.6 },
                y: reduceMotion ? { duration: 0.6 } : { duration: 4, repeat: Infinity, ease: "easeInOut" },
                rotateY: reduceMotion ? { duration: 0.6 } : { duration: 5, repeat: Infinity, ease: "easeInOut" },
                rotateX: { duration: 0.6 }
              }}
              whileHover={{ scale: 1.05, rotateY: 0 }}
              className="absolute top-[38%] right-6 md:right-12 -translate-y-1/2 z-40 hidden md:block"
              style={{ transformPerspective: 1200 }}
            >
              <div className="relative bg-[#0a1f16]/90 backdrop-blur-2xl border border-emerald-500/40 rounded-3xl p-6 shadow-[0_0_40px_rgba(16,185,129,0.25)] w-80 group cursor-default">
                <div className="absolute inset-0 bg-emerald-500/10 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                
                <div className="relative flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                    <Bell size={20} className="text-emerald-400 animate-swing" />
                  </div>
                  <div>
                    <p className="text-[11px] font-black text-emerald-400 uppercase tracking-[0.2em]">Recent Activity</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_rgba(16,185,129,1)]"></div>
                      <span className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider">Live Updates</span>
                    </div>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentActivity.complaint_code}
                    initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
                    transition={{ duration: 0.4 }}
                    className="relative"
                  >
                    <p className="text-base text-white font-medium leading-relaxed">
                      New complaint <span className="text-emerald-400 font-black tracking-wide bg-emerald-400/10 px-2 py-0.5 rounded-md">{currentActivity.complaint_code}</span> received for <span className="capitalize text-emerald-100">{currentActivity.category.replace('_', ' ')}</span>.
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hero Content */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative z-10 text-center max-w-5xl mx-auto"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-8 backdrop-blur-sm"
          >
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
            <span className="text-sm font-semibold text-emerald-300 tracking-wide uppercase">Community-Powered Platform</span>
          </motion.div>

          <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-6 text-white drop-shadow-2xl leading-tight">
            {t('hero_title_1')} <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-200">
              {t('hero_title_2')}
            </span>
          </h1>

          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
            {t('hero_subtitle')}
          </p>

          {/* BUTTONS */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-6 w-full mt-10">
            <motion.div whileHover={{ scale: 1.05, y: -5 }} whileTap={{ scale: 0.95 }} className="relative w-full sm:w-auto">
              <div className="absolute inset-0 bg-emerald-400 blur-xl opacity-60 rounded-full animate-pulse"></div>
              <Link
                to="/report"
                className="relative flex items-center justify-center gap-3 px-10 py-4 rounded-full font-black text-xl transition-all duration-300 w-full"
                style={{ backgroundColor: '#10b981', color: '#0a1f16', boxShadow: '0 0 30px rgba(16, 185, 129, 0.6)' }}
              >
                <Megaphone size={24} />
                {t('btn_report')}
              </Link>
            </motion.div>

            <motion.div whileHover={{ scale: 1.05, y: -5 }} whileTap={{ scale: 0.95 }} className="w-full sm:w-auto">
              <Link
                to="/my-complaints"
                className="flex items-center justify-center gap-3 px-10 py-4 rounded-full font-bold text-xl transition-all duration-300 w-full bg-white/10 text-white backdrop-blur-md border border-white/20 hover:bg-white/20"
              >
                <FileText size={24} />
                {t('btn_my_complaints')}
              </Link>
            </motion.div>
          </div>

          {/* Mobile Live Activity (Below buttons) */}
          {currentActivity && (
            <div className="md:hidden mt-12 inline-flex items-center gap-3 px-5 py-4 rounded-2xl bg-[#0a1f16]/90 border border-emerald-500/30 backdrop-blur-xl shadow-lg">
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <Bell size={14} className="text-emerald-400 animate-swing" />
              </div>
              <p className="text-xs text-white leading-relaxed">
                New complaint <span className="text-emerald-400 font-bold">{currentActivity.complaint_code}</span> received for <span className="capitalize">{currentActivity.category.replace('_', ' ')}</span>
              </p>
            </div>
          )}
        </motion.div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#06120e] py-12 px-6 border-t border-white/5">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
            <Sprout size={24} className="text-emerald-500" />
            <div>
              <span className="text-lg font-bold text-white">{t('app_name')}</span>
              <p className="text-xs text-gray-500">{t('tagline')}</p>
            </div>
          </div>

          <div className="flex gap-6 text-sm text-gray-400">
            <Link to="/" className="hover:text-white transition">{t('footer_home')}</Link>
            <Link to="/report" className="hover:text-white transition">{t('footer_report')}</Link>
            <Link to="/my-complaints" className="hover:text-white transition">{t('footer_complaints')}</Link>
          </div>

          <p className="text-xs text-gray-600">{t('footer_copyright')}</p>
        </div>
      </footer>
    </main>
  );
}