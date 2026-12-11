import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { motion } from "framer-motion";
import { LockKeyhole, Eye, EyeOff, CheckCircle } from "lucide-react";
import toast from 'react-hot-toast';

export default function UpdatePassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) return toast.error("Passwords do not match.");
    if (password.length < 6) return toast.error("Password must be at least 6 characters.");

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Password updated successfully! Please login.");
      setTimeout(() => navigate('/login'), 2000);
    }
    setLoading(false);
  };

  return (
    <main className="hero">
      <div className="animated-cloud cloud-1"></div>
      
      <motion.section 
        className="login-card" 
        initial={{ opacity: 0, y: 30, scale: 0.95 }} 
        animate={{ opacity: 1, y: 0, scale: 1 }} 
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        <div className="card-top">
          <div className="card-icon">
            <CheckCircle size={30} />
          </div>
          <h1 className="brand-title">New Password</h1>
          <p className="brand-subtitle">Create a strong new password.</p>
        </div>

        <form onSubmit={handleUpdatePassword} className="space-y-4 mt-6">
          <div>
            <label className="field-label">New Password</label>
            <div className="input-wrap">
              <LockKeyhole size={17} />
              <input 
                type={showPassword ? "text" : "password"} 
                required 
                placeholder="Enter new password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
              />
              <button type="button" className="show-password" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <div>
            <label className="field-label">Confirm New Password</label>
            <div className="input-wrap">
              <LockKeyhole size={17} />
              <input 
                type={showPassword ? "text" : "password"} 
                required 
                placeholder="Confirm new password" 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)} 
              />
            </div>
          </div>

          <motion.button 
            className="primary-button mt-4" 
            type="submit" 
            disabled={loading} 
            whileHover={{ scale: 1.025, y: -2 }} 
            whileTap={{ scale: 0.975 }}
          >
            <span>{loading ? 'Updating...' : 'Update Password'}</span>
          </motion.button>
        </form>
      </motion.section>
    </main>
  );
}