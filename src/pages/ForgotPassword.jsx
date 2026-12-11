import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { motion } from "framer-motion";
import { ArrowLeft, Mail, KeyRound } from "lucide-react";
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleResetRequest = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Supabase sends the reset link to the email
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      // This is where the user will be redirected after clicking the email link
      redirectTo: `${window.location.origin}/update-password`,
    });

    if (error) {
      toast.error(error.message);
    } else {
      setIsSent(true);
      toast.success("Reset link sent! Check your email.");
    }
    setLoading(false);
  };

  return (
    <main className="hero">
      <div className="animated-cloud cloud-1"></div>
      <div className="bird bird-1">⌁</div>

      <motion.section 
        className="login-card" 
        initial={{ opacity: 0, y: 30, scale: 0.95 }} 
        animate={{ opacity: 1, y: 0, scale: 1 }} 
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        <div className="card-top">
          <div className="card-icon">
            <KeyRound size={30} />
          </div>
          <h1 className="brand-title">Reset Password</h1>
          <p className="brand-subtitle">We will send a secure link to your email.</p>
        </div>

        {!isSent ? (
          <form onSubmit={handleResetRequest} className="space-y-4 mt-6">
            <div>
              <label className="field-label">Email Address</label>
              <div className="input-wrap">
                <Mail size={17} />
                <input 
                  type="email" 
                  required 
                  placeholder="Enter your registered email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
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
              <span>{loading ? 'Sending...' : 'Send Reset Link'}</span>
            </motion.button>
          </form>
        ) : (
          <div className="text-center mt-6">
            <p className="text-emerald-700 mb-4">
              A password reset link has been sent to <strong>{email}</strong>. Please check your inbox and click the link.
            </p>
          </div>
        )}
        
        <Link to="/login" className="secondary-button mt-4 flex items-center justify-center gap-2">
          <ArrowLeft size={16} /> Back to Login
        </Link>
      </motion.section>
    </main>
  );
}