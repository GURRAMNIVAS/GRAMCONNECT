import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { ArrowLeft, User, Phone, MapPin, Map, Hash, Save, CheckCircle, Mail } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Profile() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [profile, setProfile] = useState({
    full_name: '',
    phone: '',
    village: '',
    mandal: '',
    pincode: ''
  });

  useEffect(() => {
    if (!user) return;
    
    const fetchProfile = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
        
      if (!error && data) {
        setProfile({
          full_name: data.full_name || user.user_metadata?.full_name || 'Citizen',
          phone: data.phone || '',
          village: data.village || 'Not set',
          mandal: data.mandal || 'Not set',
          pincode: data.pincode || 'Not set'
        });
      }
      setLoading(false);
    };
    
    fetchProfile();
  }, [user]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSuccess(false);

    const { error } = await supabase
      .from('profiles')
      .update({
        phone: profile.phone,
      })
      .eq('id', user.id);

    if (!error) {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } else {
      alert("Error updating profile: " + error.message);
    }
    setSaving(false);
  };

  if (!user) return <div className="report-problem-bg text-white text-center pt-20 text-xl font-bold">Please log in.</div>;
  if (loading) return <div className="report-problem-bg text-white text-center pt-20 text-xl font-bold">Loading profile...</div>;

  return (
    <div className="report-problem-bg">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="report-form-card p-8 md:p-10 max-w-lg"
      >
        <Link to="/" className="text-green-300 hover:text-white flex items-center gap-1 text-sm mb-6 transition font-medium">
          <ArrowLeft size={16} /> Back to Home
        </Link>
        
        <h1 className="text-3xl font-bold text-white mb-2">My Profile</h1>
        <p className="text-white/60 mb-8 text-sm">View your details and update your contact info.</p>

        {success && (
          <div className="bg-emerald-500/20 text-emerald-300 p-4 rounded-xl mb-6 border border-emerald-500/50 flex items-center gap-2">
            <CheckCircle size={18} /> Profile updated successfully!
          </div>
        )}

        <form onSubmit={handleUpdate} className="space-y-5">
          
          <div>
            <label className="block text-sm font-bold text-white mb-2">Email Address</label>
            <div className="relative">
              <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
              <input 
                type="text" disabled value={user.email} 
                className="w-full bg-black/20 border border-white/10 text-white/70 rounded-xl pl-10 pr-4 py-3 cursor-not-allowed" 
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-white mb-2">Full Name</label>
            <div className="relative">
              <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
              <input 
                type="text" disabled value={profile.full_name} 
                className="w-full bg-black/20 border border-white/10 text-white/70 rounded-xl pl-10 pr-4 py-3 cursor-not-allowed" 
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-white mb-2">Phone Number (Editable)</label>
            <div className="relative">
              <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-green-400" />
              <input 
                type="tel" 
                value={profile.phone} 
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                placeholder="Enter 10-digit number"
                className="w-full bg-black/30 border border-white/20 text-white rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500" 
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-white mb-2">Village</label>
              <div className="relative">
                <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
                <input 
                  type="text" disabled value={profile.village} 
                  className="w-full bg-black/20 border border-white/10 text-white/70 rounded-xl pl-10 pr-4 py-3 cursor-not-allowed" 
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-white mb-2">Mandal</label>
              <div className="relative">
                <Map size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
                <input 
                  type="text" disabled value={profile.mandal} 
                  className="w-full bg-black/20 border border-white/10 text-white/70 rounded-xl pl-10 pr-4 py-3 cursor-not-allowed" 
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-white mb-2">Pincode</label>
            <div className="relative">
              <Hash size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
              <input 
                type="text" disabled value={profile.pincode} 
                className="w-full bg-black/20 border border-white/10 text-white/70 rounded-xl pl-10 pr-4 py-3 cursor-not-allowed" 
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={saving} 
            className="w-full bg-green-500 text-white py-4 rounded-xl font-bold hover:bg-green-400 transition disabled:bg-green-800 flex items-center justify-center gap-2 mt-4"
          >
            <Save size={20} /> {saving ? 'Saving...' : 'Update Profile'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}