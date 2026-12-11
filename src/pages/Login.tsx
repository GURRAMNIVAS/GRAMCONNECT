import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserPlus,
  Sprout
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      toast.error(error.message);
      setLoading(false);
    } else {
      toast.success("Welcome back!");
      navigate('/');
    }
  };

  return (
    <main className="hero auth-village-bg">
      <div className="village-overlay"></div>
      <div className="animated-cloud cloud-1"></div>
      <div className="animated-cloud cloud-2"></div>
      <div className="bird bird-1">⌁</div>
      <div className="bird bird-2">⌁</div>

      <motion.section
        className="login-card"
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
      >
        <div className="card-top">
          <div className="card-icon">
            <Sprout size={30} />
          </div>
          <h1 className="brand-title">
            Gram<span>Connect</span>
          </h1>
          <p className="brand-subtitle">
            Stronger Villages. Brighter Future.
          </p>
        </div>

        <h2>Welcome to Your Village</h2>
        <p className="card-subtitle">
          Together, let's build a better tomorrow.
        </p>

        <form onSubmit={handleLogin}>
          <label className="field-label">Email Address</label>
          <div className="input-wrap">
            <Mail size={17} />
            <input
              type="email"
              required
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <label className="field-label">Password</label>
          <div className="input-wrap">
            <LockKeyhole size={17} />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="show-password"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          {/* FORGOT PASSWORD LINK */}
          <div className="flex justify-end mt-2 mb-4">
            <Link 
              to="/forgot-password" 
              className="text-sm text-emerald-600 hover:text-emerald-800 transition-colors"
            >
              Forgot Password?
            </Link>
          </div>

          <motion.button
            className="primary-button"
            type="submit"
            disabled={loading}
            whileHover={{ scale: 1.025, y: -2 }}
            whileTap={{ scale: 0.975 }}
          >
            <span>{loading ? 'Logging in...' : 'Login'}</span>
            <span className="button-arrow"><ArrowRight size={18} /></span>
          </motion.button>
        </form>

        <Link to="/register" className="secondary-button">
          <UserPlus size={18} />
          Create Account
        </Link>

        <div className="card-bottom">
          <span />
          Secure community access
          <span />
        </div>
      </motion.section>
    </main>
  );
}