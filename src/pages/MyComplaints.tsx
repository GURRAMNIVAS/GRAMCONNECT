import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { 
  FileText, ArrowLeft, Clock, CheckCircle, Plus, Search, 
  ArrowRight, RotateCw, HelpCircle, X, MapPin, Sparkles, MessageSquare, User 
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CATEGORIES } from '../lib/categories';
import { motion, AnimatePresence } from 'framer-motion';

type Complaint = {
  id: string;
  complaint_code: string;
  category: string;
  description: string;
  status: string;
  created_at: string;
  admin_remark: string | null;
  image_url: string | null;
  resolution_image_url: string | null;
  latitude: number | null;
  longitude: number | null;
  ai_analysis: string | null;
};

export default function MyComplaints() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  useEffect(() => {
    if (!user) return;
    const fetchComplaints = async () => {
      const { data, error } = await supabase
        .from('complaints')
        .select('*')
        .eq('citizen_id', user.id)
        .order('created_at', { ascending: false });
        
      if (error) console.error(error);
      else setComplaints(data || []);
      setLoading(false);
    };
    fetchComplaints();
  }, [user]);

  if (!user) return <div className="my-complaints-bg text-white text-center pt-20 text-xl font-bold">Please log in.</div>;

  // --- SKELETON LOADING UI ---
  if (loading) return (
    <div className="my-complaints-bg">
      <div className="max-w-5xl mx-auto animate-pulse">
        <div className="mb-8">
          <div className="skeleton skeleton-text w-32 mb-4"></div>
          <div className="skeleton skeleton-title w-64 h-10 mb-2"></div>
          <div className="skeleton skeleton-text w-96"></div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-24 rounded-xl"></div>
          ))}
        </div>
        <div className="skeleton h-14 rounded-xl mb-6"></div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-32 rounded-xl"></div>
          ))}
        </div>
      </div>
    </div>
  );

  const total = complaints.length;
  const inProgress = complaints.filter(c => c.status === 'in_progress' || c.status === 'assigned').length;
  const resolved = complaints.filter(c => c.status === 'resolved').length;
  const underReview = complaints.filter(c => c.status === 'under_review' || c.status === 'submitted').length;

  const filteredComplaints = complaints.filter(c => {
    const matchesSearch = c.complaint_code.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'submitted': return { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500', label: t('status_submitted') };
      case 'under_review': return { bg: 'bg-amber-100', text: 'text-amber-700', dot: 'bg-amber-500', label: t('status_under_review') };
      case 'assigned': return { bg: 'bg-purple-100', text: 'text-purple-700', dot: 'bg-purple-500', label: t('status_assigned') };
      case 'in_progress': return { bg: 'bg-orange-100', text: 'text-orange-700', dot: 'bg-orange-500', label: t('status_in_progress') };
      case 'resolved': return { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500', label: t('status_resolved') };
      case 'reopened': return { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500', label: t('status_reopened') };
      default: return { bg: 'bg-gray-100', text: 'text-gray-700', dot: 'bg-gray-500', label: status.replace('_', ' ') };
    }
  };

  return (
    <div className="my-complaints-bg relative">
      <div className="max-w-5xl mx-auto">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <Link to="/" className="text-white hover:text-green-200 flex items-center gap-1 text-sm mb-3 transition font-medium drop-shadow-md">
              <ArrowLeft size={16} /> Back to Home
            </Link>
            <h1 className="text-4xl font-extrabold text-white drop-shadow-lg flex items-center gap-3 tracking-tight">
              <FileText className="text-green-300" /> {t('my_complaints_title')}
            </h1>
            <p className="text-green-50 mt-1 text-sm font-medium drop-shadow-sm">{t('my_complaints_subtitle')}</p>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <Link to="/profile" className="bg-white/10 hover:bg-white/20 border border-white/30 text-white px-5 py-3 rounded-xl shadow-lg transition font-bold flex items-center gap-2">
              <User size={18} /> Profile
            </Link>
            <Link to="/report" className="bg-[#166534] hover:bg-[#14532d] text-white px-6 py-3 rounded-xl shadow-lg transition font-bold flex items-center gap-2">
              <Plus size={18} /> {t('btn_report_new')}
            </Link>
          </div>
        </div>

        {/* STATS CARDS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="stat-card">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600"><FileText size={24} /></div>
            <div><p className="text-2xl font-bold text-gray-800">{total}</p><p className="text-xs text-gray-500 font-medium">{t('stat_total')}</p></div>
          </div>
          <div className="stat-card">
            <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-orange-500"><RotateCw size={24} /></div>
            <div><p className="text-2xl font-bold text-gray-800">{inProgress}</p><p className="text-xs text-gray-500 font-medium">{t('stat_progress')}</p></div>
          </div>
          <div className="stat-card">
            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600"><CheckCircle size={24} /></div>
            <div><p className="text-2xl font-bold text-gray-800">{resolved}</p><p className="text-xs text-gray-500 font-medium">{t('stat_resolved')}</p></div>
          </div>
          <div className="stat-card">
            <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center text-purple-600"><Clock size={24} /></div>
            <div><p className="text-2xl font-bold text-gray-800">{underReview}</p><p className="text-xs text-gray-500 font-medium">{t('stat_review')}</p></div>
          </div>
        </div>

        {/* FILTER BAR */}
        <div className="filter-bar">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" placeholder={t('search_placeholder')} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer font-medium">
            <option value="all">{t('filter_all')}</option>
            <option value="submitted">{t('status_submitted')}</option>
            <option value="in_progress">{t('status_in_progress')}</option>
            <option value="resolved">{t('status_resolved')}</option>
          </select>
        </div>

        {/* COMPLAINTS LIST - FIXED FOR MOBILE */}
        <div className="space-y-4">
          {filteredComplaints.length === 0 ? (
            <div className="empty-state">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"><CheckCircle size={32} className="text-green-600" /></div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">{t('empty_title')}</h3>
              <p className="text-gray-500 mb-6">{t('empty_subtitle')}</p>
              <Link to="/report" className="bg-[#166534] text-white px-6 py-2 rounded-lg font-bold text-sm hover:bg-[#14532d] transition">{t('nav_report')}</Link>
            </div>
          ) : (
            filteredComplaints.map((complaint) => {
              const statusStyle = getStatusBadge(complaint.status);
              return (
                <div key={complaint.id} className="data-card flex flex-col md:flex-row gap-4 md:items-center">
                  
                  {/* TOP SECTION (Image + Details) */}
                  <div className="flex gap-4 w-full md:w-auto flex-1">
                    {complaint.image_url ? (
                      <img src={complaint.image_url} alt="Evidence" className="w-20 h-20 md:w-24 md:h-24 object-cover rounded-xl border border-gray-200 flex-shrink-0" />
                    ) : (
                      <div className="w-20 h-20 md:w-24 md:h-24 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0 border border-gray-200"><FileText size={28} className="text-gray-400" /></div>
                    )}

                    <div className="flex-grow">
                      <h4 className="text-lg font-bold text-[#166534]">{complaint.complaint_code}</h4>
                      
                      <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-1">
                        {(() => {
                          const cat = CATEGORIES.find(c => c.id === complaint.category);
                          if (cat) { const Icon = cat.icon; return <Icon size={16} className={cat.color} />; }
                          return <HelpCircle size={16} className="text-gray-400" />;
                        })()}
                        <span className="capitalize">{CATEGORIES.find(c => c.id === complaint.category)?.label || complaint.category.replace('_', ' ')}</span>
                      </div>
                      
                      <p className="text-gray-600 text-sm mb-2 line-clamp-2 md:line-clamp-1">{complaint.description}</p>
                      <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                        <Clock size={14} /> {t('reported_on')} {new Date(complaint.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                    </div>
                  </div>

                  {/* BOTTOM SECTION (Status + Button) */}
                  <div className="flex flex-row md:flex-col justify-between md:justify-center items-center gap-3 w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0 border-gray-100 mt-2 md:mt-0">
                    <span className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 ${statusStyle.bg} ${statusStyle.text}`}>
                      <span className={`w-2 h-2 rounded-full ${statusStyle.dot}`}></span>
                      {statusStyle.label}
                    </span>

                    <button onClick={() => setSelectedComplaint(complaint)} className="px-4 py-2 border border-green-600 text-green-700 font-bold text-sm rounded-lg hover:bg-green-50 transition flex items-center justify-center gap-2 w-auto md:w-full">
                      {t('btn_view_details')} <ArrowRight size={16} />
                    </button>
                  </div>

                </div>
              );
            })
          )}
        </div>
      </div>

      {/* LIGHT GLASS MODAL */}
      <AnimatePresence>
        {selectedComplaint && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-md"
            onClick={() => setSelectedComplaint(null)}
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} 
              onClick={(e) => e.stopPropagation()} 
              className="bg-offwhite border border-white/50 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
            >
              <div className="flex justify-between items-center p-6 border-b border-gray-200 bg-white/50 backdrop-blur-sm">
                <div>
                  <h3 className="text-2xl font-bold text-darktext">{selectedComplaint.complaint_code}</h3>
                  <p className="text-gray-600 text-sm capitalize flex items-center gap-1 mt-1">{CATEGORIES.find(c => c.id === selectedComplaint.category)?.label}</p>
                </div>
                <button onClick={() => setSelectedComplaint(null)} className="p-2 bg-gray-200 hover:bg-gray-300 rounded-full text-gray-700 transition"><X size={20} /></button>
              </div>

              <div className="p-6 overflow-y-auto space-y-6 bg-white">
                <div>
                  <h4 className="text-sm font-bold text-emerald-700 mb-2 uppercase tracking-wider">Description</h4>
                  <p className="text-gray-800 bg-gray-50 p-4 rounded-xl border border-gray-200 leading-relaxed">{selectedComplaint.description}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    {selectedComplaint.image_url && (
                      <div>
                        <h4 className="text-sm font-bold text-emerald-700 mb-2 uppercase tracking-wider">Original Evidence</h4>
                        <a href={selectedComplaint.image_url} target="_blank" rel="noreferrer">
                          <img src={selectedComplaint.image_url} alt="Before" className="w-full h-48 object-cover rounded-xl border border-gray-200 shadow-sm hover:opacity-90 transition" />
                        </a>
                      </div>
                    )}
                    {selectedComplaint.resolution_image_url && (
                      <div>
                        <h4 className="text-sm font-bold text-emerald-700 mb-2 uppercase tracking-wider flex items-center gap-1"><Sparkles size={14}/> Resolution Image</h4>
                        <a href={selectedComplaint.resolution_image_url} target="_blank" rel="noreferrer">
                          <img src={selectedComplaint.resolution_image_url} alt="After" className="w-full h-48 object-cover rounded-xl border-2 border-emerald-500 shadow-sm hover:opacity-90 transition" />
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h4 className="text-sm font-bold text-emerald-700 mb-3 uppercase tracking-wider">Complaint Progress</h4>
                      <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 relative">
                        <div className="absolute left-[31px] top-6 bottom-6 w-0.5 bg-gray-300"></div>
                        <div className="flex gap-4 relative z-10 mb-4">
                          <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center flex-shrink-0"><CheckCircle size={16} /></div>
                          <div>
                            <p className="text-sm font-bold text-gray-800">Complaint Submitted</p>
                            <p className="text-xs text-gray-500">{new Date(selectedComplaint.created_at).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="flex gap-4 relative z-10 mb-4">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${['under_review', 'assigned', 'in_progress', 'resolved'].includes(selectedComplaint.status) ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-400'}`}><Clock size={16} /></div>
                          <div>
                            <p className="text-sm font-bold text-gray-800">Under Review</p>
                            <p className="text-xs text-gray-500">Admin is checking the issue</p>
                          </div>
                        </div>
                        <div className="flex gap-4 relative z-10">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${selectedComplaint.status === 'resolved' ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-400'}`}><CheckCircle size={16} /></div>
                          <div>
                            <p className="text-sm font-bold text-gray-800">Resolved</p>
                            <p className="text-xs text-gray-500">Issue has been fixed</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-emerald-700 mb-2 uppercase tracking-wider flex items-center gap-1"><MessageSquare size={14}/> Official Remark</h4>
                      {selectedComplaint.admin_remark ? (
                        <p className="text-blue-900 bg-blue-50 p-4 rounded-xl border-l-4 border-blue-500 font-medium">{selectedComplaint.admin_remark}</p>
                      ) : (
                        <p className="text-gray-500 bg-gray-50 p-4 rounded-xl border border-gray-200 italic text-sm">No admin remarks yet. Your complaint is being processed.</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
                  {selectedComplaint.latitude && selectedComplaint.longitude && (
                    <div>
                      <h4 className="text-sm font-bold text-emerald-700 mb-2 uppercase tracking-wider">Location</h4>
                      <a href={`https://www.google.com/maps?q=${selectedComplaint.latitude},${selectedComplaint.longitude}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-blue-700 bg-blue-50 p-4 rounded-xl border border-blue-200 hover:bg-blue-100 transition font-medium w-full">
                        <MapPin size={18} /> View on Google Maps
                      </a>
                    </div>
                  )}
                  {selectedComplaint.ai_analysis && (
                    <div>
                      <h4 className="text-sm font-bold text-emerald-700 mb-2 uppercase tracking-wider flex items-center gap-1"><Sparkles size={14}/> AI Analysis</h4>
                      <p className="text-sm text-purple-800 bg-purple-50 p-4 rounded-xl border border-purple-200 leading-relaxed">{selectedComplaint.ai_analysis}</p>
                    </div>
                  )}
                </div>

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}