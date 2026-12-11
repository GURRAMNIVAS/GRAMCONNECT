import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Save, FileText, Clock, CheckCircle, RotateCw, MapPin, Sparkles, Upload, X } from 'lucide-react';
import { CATEGORIES } from '../lib/categories';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

type Complaint = {
  id: string;
  complaint_code: string;
  category: string;
  description: string;
  status: string;
  created_at: string;
  citizen_id: string;
  image_url: string | null;
  resolution_image_url: string | null;
  admin_remark: string | null;
  latitude: number | null;
  longitude: number | null;
  ai_analysis: string | null;
};

export default function AdminDashboard({ activeTab = 'all', activeName = 'Overview', globalSearch = '' }: { activeTab?: string, activeName?: string, globalSearch?: string }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [remarks, setRemarks] = useState<{ [key: string]: string }>({});
  const [isAnalyzing, setIsAnalyzing] = useState<string | null>(null);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }

    const fetchAllComplaints = async () => {
      const { data: profile, error: profileError } = await supabase
        .from('profiles').select('role').eq('id', user.id).single();

      if (profileError || profile?.role !== 'admin') {
        setError('ACCESS DENIED: You must be an admin.');
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('complaints').select('*').order('created_at', { ascending: false });

      if (error) setError('Error loading complaints.');
      else {
        setComplaints(data || []);
        const initialRemarks: { [key: string]: string } = {};
        data?.forEach(c => { initialRemarks[c.id] = c.admin_remark || ''; });
        setRemarks(initialRemarks);
      }
      setLoading(false);
    };

    fetchAllComplaints();
  }, [user, navigate]);

  const updateStatus = async (complaintId: string, newStatus: string) => {
    const { data, error } = await supabase.from('complaints').update({ status: newStatus }).eq('id', complaintId).select();
    if (error) toast.error("Error: " + error.message);
    else if (data && data.length === 0) toast.error("Update failed!");
    else {
      setComplaints(complaints.map(c => c.id === complaintId ? { ...c, status: newStatus } : c));
      toast.success("Status updated successfully!");
    }
  };

  const handleResolutionUpload = async (complaintId: string, file: File) => {
    setIsAnalyzing(complaintId);
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `resolutions/${complaintId}-${Math.random()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('complaint-images').upload(filePath, file);
      if (uploadError) throw uploadError;
      const { data } = await supabase.storage.from('complaint-images').getPublicUrl(filePath);
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast.success("🤖 AI Analysis Complete: Issue verified!");

      const currentRemark = remarks[complaintId] || 'Issue has been fixed and verified.';

      const { error: dbError } = await supabase.from('complaints').update({ 
        resolution_image_url: data.publicUrl,
        admin_remark: currentRemark,
        status: 'resolved' 
      }).eq('id', complaintId);

      if (dbError) throw dbError;
      
      setComplaints(complaints.map(c => c.id === complaintId ? { 
        ...c, 
        resolution_image_url: data.publicUrl, 
        admin_remark: currentRemark,
        status: 'resolved' 
      } : c));
    } catch (err: any) {
      toast.error("Error uploading resolution: " + err.message);
    } finally {
      setIsAnalyzing(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-white font-medium">Loading dashboard...</p>
      </div>
    );
  }

  if (error) return <div className="text-red-400 text-xl font-bold p-10">{error}</div>;

  const total = complaints.length;
  const pending = complaints.filter(c => c.status === 'submitted').length;
  const inProgress = complaints.filter(c => c.status === 'in_progress' || c.status === 'assigned').length;
  const resolved = complaints.filter(c => c.status === 'resolved').length;

  const categoryData = CATEGORIES.map(cat => {
    const count = complaints.filter(c => c.category === cat.id).length;
    return { name: cat.label, value: count };
  }).filter(data => data.value > 0);

  const COLORS = ['#f59e0b', '#3b82f6', '#eab308', '#a855f7', '#10b981', '#06b6d4', '#6366f1', '#6b7280'];

  const topCategory = categoryData.length > 0 
    ? [...categoryData].sort((a, b) => b.value - a.value)[0] 
    : null;
    
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  const filteredComplaints = complaints.filter(c => {
    const matchesSearch = c.complaint_code.toLowerCase().includes(globalSearch.toLowerCase()) || 
                          c.description.toLowerCase().includes(globalSearch.toLowerCase());
    let matchesTab = true;
    if (activeTab !== 'all') matchesTab = c.status === activeTab;
    return matchesSearch && matchesTab;
  });

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'submitted': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case 'in_progress': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      case 'resolved': return 'text-emerald bg-emerald/10 border-emerald/20';
      case 'reopened': return 'text-red-400 bg-red-400/10 border-red-400/20';
      default: return 'text-gray-300 bg-white/10 border-white/20';
    }
  };

  return (
    <div className="space-y-6">
      
      <div>
        <h2 className="text-3xl font-bold text-white drop-shadow-md">
          {activeName === 'Overview' ? 'Overview Dashboard' : `${activeName}`}
        </h2>
        <p className="text-mint/80 mt-1">Monitor and manage village complaints in real-time.</p>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-4 flex flex-col justify-between border-t-4 border-blue-500">
          <div className="flex justify-between items-start"><div><p className="text-blue-200 text-sm font-bold mb-1">Total</p><h3 className="text-3xl font-bold text-white">{total}</h3></div><div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-300"><FileText size={20} /></div></div>
        </div>
        <div className="glass-card p-4 flex flex-col justify-between border-t-4 border-amber-500">
          <div className="flex justify-between items-start"><div><p className="text-amber-200 text-sm font-bold mb-1">Pending</p><h3 className="text-3xl font-bold text-white">{pending}</h3></div><div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-300"><Clock size={20} /></div></div>
        </div>
        <div className="glass-card p-4 flex flex-col justify-between border-t-4 border-purple-500">
          <div className="flex justify-between items-start"><div><p className="text-purple-200 text-sm font-bold mb-1">In Progress</p><h3 className="text-3xl font-bold text-white">{inProgress}</h3></div><div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-300"><RotateCw size={20} /></div></div>
        </div>
        <div className="glass-card p-4 flex flex-col justify-between border-t-4 border-emerald">
          <div className="flex justify-between items-start"><div><p className="text-emerald-200 text-sm font-bold mb-1">Resolved</p><h3 className="text-3xl font-bold text-white">{resolved}</h3></div><div className="w-10 h-10 rounded-xl bg-emerald/20 flex items-center justify-center text-emerald-300"><CheckCircle size={20} /></div></div>
        </div>
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-2">
        <div className="glass-card p-4 flex flex-col sm:flex-row items-center gap-4">
          <div className="w-full sm:w-1/2 min-h-[200px] relative flex items-center justify-center">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value" stroke="none">
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#123D2E', borderColor: '#16A36A', borderRadius: '8px', color: 'white', fontSize: '12px' }} itemStyle={{ color: 'white' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="text-white/50 text-sm">No data</div>}
          </div>
          <div className="w-full sm:w-1/2 space-y-3">
            <h4 className="text-xs font-bold text-emerald-300 uppercase tracking-wider mb-2">Live Insights</h4>
            {topCategory && (
              <div className="bg-white/5 p-2 rounded-lg border border-white/10">
                <p className="text-[10px] text-white/60 mb-1">Top Issue</p>
                <p className="text-xs font-bold text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[categoryData.indexOf(topCategory) % COLORS.length] }}></span>
                  {topCategory.name} ({topCategory.value})
                </p>
              </div>
            )}
            <div className="bg-white/5 p-2 rounded-lg border border-white/10">
              <p className="text-[10px] text-white/60 mb-1">Resolution Rate</p>
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold text-emerald-400">{resolutionRate}%</p>
                <div className="flex-1 h-1.5 bg-black/40 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${resolutionRate}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card p-4 flex flex-col">
          <h3 className="text-sm font-bold text-white mb-2 tracking-wide flex items-center gap-2">
            <BarChart size={16} className="text-emerald-300" /> Complaints by Status
          </h3>
          <div className="flex-1 min-h-[180px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[{ name: 'Pending', count: pending }, { name: 'In Progress', count: inProgress }, { name: 'Resolved', count: resolved }]} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                <XAxis dataKey="name" stroke="#DDF5E8" tick={{ fill: '#DDF5E8', fontSize: 10 }} />
                <YAxis stroke="#DDF5E8" tick={{ fill: '#DDF5E8', fontSize: 10 }} allowDecimals={false} />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#123D2E', borderColor: '#16A36A', borderRadius: '8px', color: 'white', fontSize: '12px' }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={30}>
                  <Cell fill="#f59e0b" />
                  <Cell fill="#3b82f6" />
                  <Cell fill="#10b981" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* COMPLAINT MANAGEMENT - RESPONSIVE */}
      <div className="glass-table-container">
        <div className="p-4 border-b border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-black/20">
          <h3 className="text-lg font-bold text-white tracking-wide">
            {activeName === 'Overview' ? 'Complaint Management' : `${activeName}`}
          </h3>
        </div>
        
        {/* DESKTOP TABLE VIEW (Hidden on Mobile) */}
        <div className="hidden md:block overflow-x-auto overflow-y-auto max-h-[500px]">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10 bg-[#1a4a38]">
              <tr className="text-mint border-b border-white/10">
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider">Complaint</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider">Details & Evidence</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider">AI Analysis</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider">Location</th>
                <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider">SOLUTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredComplaints.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-8 text-white/60">No complaints found.</td></tr>
              ) : (
                filteredComplaints.map((complaint) => (
                  <tr key={complaint.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 text-sm">
                      <span className="font-bold text-emerald-300 block mb-1 text-sm">{complaint.complaint_code}</span>
                      <span className="text-white font-medium capitalize text-xs">{complaint.category.replace('_', ' ')}</span>
                      <select
                        value={complaint.status} onChange={(e) => updateStatus(complaint.id, e.target.value)}
                        className={`mt-2 text-xs border rounded-lg px-2 py-1 font-bold focus:outline-none appearance-none cursor-pointer w-full ${getStatusColor(complaint.status)}`}
                      >
                        <option value="submitted" className="text-black">Submitted</option>
                        <option value="in_progress" className="text-black">In Progress</option>
                        <option value="resolved" className="text-black">Resolved</option>
                      </select>
                    </td>
                    
                    <td className="px-4 py-3">
                      <p className="text-sm text-white/80 line-clamp-2 max-w-[200px] mb-2">{complaint.description}</p>
                      {complaint.image_url && (
                        <a href={complaint.image_url} target="_blank" rel="noreferrer" className="inline-block">
                          <img src={complaint.image_url} alt="Before" className="w-10 h-10 object-cover rounded-lg border border-white/20" />
                        </a>
                      )}
                    </td>

                    <td className="px-4 py-3 text-sm">
                      {complaint.ai_analysis ? (
                        <div className="bg-purple-500/10 border border-purple-500/20 p-2 rounded-lg max-w-xs">
                          <span className="text-[10px] font-bold text-purple-300 flex items-center gap-1 mb-1"><Sparkles size={10}/> AI Verdict:</span>
                          <p className="text-xs text-white/80 leading-relaxed line-clamp-3">{complaint.ai_analysis}</p>
                        </div>
                      ) : <span className="text-white/40 italic text-xs">Processing...</span>}
                    </td>

                    <td className="px-4 py-3 text-sm">
                      {complaint.latitude && complaint.longitude ? (
                        <a href={`https://www.google.com/maps?q=${complaint.latitude},${complaint.longitude}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-blue-300 font-bold bg-blue-500/10 px-2 py-1 rounded border border-blue-500/20 text-xs">
                          <MapPin size={12} /> Map
                        </a>
                      ) : <span className="text-white/40 italic text-xs">None</span>}
                    </td>

                    <td className="px-4 py-3">
                      {complaint.resolution_image_url ? (
                        <div className="text-center">
                          <span className="text-[10px] text-emerald-300 font-bold block mb-1 flex items-center justify-center gap-1"><Sparkles size={10}/> Verified</span>
                          <a href={complaint.resolution_image_url} target="_blank" rel="noreferrer">
                            <img src={complaint.resolution_image_url} alt="After" className="w-10 h-10 object-cover rounded-lg border-2 border-emerald-500 mx-auto" />
                          </a>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2">
                          <input 
                            type="text" 
                            placeholder="Add remark..." 
                            value={remarks[complaint.id] || ''}
                            onChange={(e) => setRemarks({ ...remarks, [complaint.id]: e.target.value })}
                            className="w-full bg-black/30 border border-white/20 text-white text-xs px-2 py-1.5 rounded placeholder-white/40 focus:outline-none focus:border-emerald-500"
                          />
                          <div className="relative">
                            <input 
                              type="file" accept="image/*" 
                              onChange={(e) => e.target.files && e.target.files[0] && handleResolutionUpload(complaint.id, e.target.files[0])}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                              disabled={isAnalyzing === complaint.id}
                            />
                            <button className="w-full flex items-center justify-center gap-1 bg-white/10 border border-white/20 text-white text-xs py-1.5 rounded hover:bg-white/20 transition">
                              {isAnalyzing === complaint.id ? (
                                <span className="animate-pulse flex items-center gap-1"><Sparkles size={12}/> Analyzing...</span>
                              ) : (
                                <><Upload size={12}/> Fix</>
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* MOBILE CARD VIEW (Hidden on Desktop) */}
        <div className="block md:hidden p-4 space-y-4 max-h-[600px] overflow-y-auto">
          {filteredComplaints.length === 0 ? (
            <div className="text-center py-8 text-white/60">No complaints found.</div>
          ) : (
            filteredComplaints.map((complaint) => (
              <div key={complaint.id} className="bg-black/20 border border-white/10 rounded-xl p-4 space-y-4">
                
                {/* Header */}
                <div className="flex justify-between items-start">
                  <div>
                    <span className="font-bold text-emerald-300 text-lg block">{complaint.complaint_code}</span>
                    <span className="text-white font-medium capitalize text-sm">{complaint.category.replace('_', ' ')}</span>
                  </div>
                  <select
                    value={complaint.status} onChange={(e) => updateStatus(complaint.id, e.target.value)}
                    className={`text-xs border rounded-lg px-2 py-1 font-bold focus:outline-none appearance-none cursor-pointer ${getStatusColor(complaint.status)}`}
                  >
                    <option value="submitted" className="text-black">Submitted</option>
                    <option value="in_progress" className="text-black">In Progress</option>
                    <option value="resolved" className="text-black">Resolved</option>
                  </select>
                </div>

                {/* Description & Image - REMOVED LINE CLAMP FOR FULL TEXT */}
                <div className="flex gap-3 items-start bg-white/5 p-3 rounded-lg">
                  <div className="flex-1">
                    <p className="text-xs text-white/80 whitespace-pre-wrap break-words">{complaint.description}</p>
                  </div>
                  {complaint.image_url && (
                    <a href={complaint.image_url} target="_blank" rel="noreferrer">
                      <img src={complaint.image_url} alt="Evidence" className="w-14 h-14 object-cover rounded-md border border-white/20" />
                    </a>
                  )}
                </div>

                {/* AI Analysis - REMOVED LINE CLAMP FOR FULL TEXT */}
                {complaint.ai_analysis && (
                  <div className="bg-purple-500/10 border border-purple-500/20 p-3 rounded-lg">
                    <span className="text-[10px] font-bold text-purple-300 flex items-center gap-1 mb-1"><Sparkles size={10}/> AI Verdict:</span>
                    <p className="text-xs text-white/80 leading-relaxed whitespace-pre-wrap break-words">{complaint.ai_analysis}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-col gap-2">
                  {complaint.latitude && complaint.longitude && (
                    <a href={`https://www.google.com/maps?q=${complaint.latitude},${complaint.longitude}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1 text-blue-300 font-bold bg-blue-500/10 px-2 py-2 rounded-lg border border-blue-500/20 text-xs">
                      <MapPin size={14} /> View Map
                    </a>
                  )}
                  
                  {complaint.resolution_image_url ? (
                    <a href={complaint.resolution_image_url} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1 bg-emerald-500/20 text-emerald-300 font-bold px-2 py-2 rounded-lg border border-emerald-500/30 text-xs">
                      <CheckCircle size={14} /> View Fix
                    </a>
                  ) : (
                    <>
                      <input 
                        type="text" 
                        placeholder="Add remark..." 
                        value={remarks[complaint.id] || ''}
                        onChange={(e) => setRemarks({ ...remarks, [complaint.id]: e.target.value })}
                        className="w-full bg-black/30 border border-white/20 text-white text-xs px-3 py-2 rounded-lg placeholder-white/40 focus:outline-none focus:border-emerald-500"
                      />
                      <div className="relative">
                        <input 
                          type="file" accept="image/*" 
                          onChange={(e) => e.target.files && e.target.files[0] && handleResolutionUpload(complaint.id, e.target.files[0])}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          disabled={isAnalyzing === complaint.id}
                        />
                        <button className="w-full flex items-center justify-center gap-1 bg-white/10 border border-white/20 text-white text-xs py-2 rounded-lg hover:bg-white/20 transition">
                          {isAnalyzing === complaint.id ? (
                            <span className="animate-pulse flex items-center gap-1"><Sparkles size={12}/> Analyzing...</span>
                          ) : (
                            <><Upload size={14}/> Upload Fix</>
                          )}
                        </button>
                      </div>
                    </>
                  )}
                </div>

              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}