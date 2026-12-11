import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, User, UserPlus, Phone, MapPin, ChevronDown } from "lucide-react";
import toast from 'react-hot-toast';

export default function Register() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [pincode, setPincode] = useState('');
  const [village, setVillage] = useState('');
  const [villageOptions, setVillageOptions] = useState([]);
  const [fetchingPin, setFetchingPin] = useState(false);
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  // Automatically fetch villages when a 6-digit pincode is entered
  useEffect(() => {
    if (pincode.length === 6) {
      const fetchVillages = async () => {
        setFetchingPin(true);
        try {
          const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
          const data = await response.json();
          
          if (data?.[0]?.Status === 'Success' && data[0].PostOffice?.length > 0) {
            // Check if it's in Andhra Pradesh
            const state = data[0].PostOffice[0].State;
            if (!state.toLowerCase().includes('andhra')) {
              toast.error("This pincode is not in Andhra Pradesh.");
              setVillageOptions([]);
              return;
            }

            // Extract unique village names from the API response
            const villages = data[0].PostOffice.map(po => po.Name);
            const uniqueVillages = [...new Set(villages)];
            
            setVillageOptions(uniqueVillages);
            toast.success("Villages found! Please select yours.");
          } else {
            toast.error("Invalid Pincode. No villages found.");
            setVillageOptions([]);
          }
        } catch (error) {
          toast.error("Failed to fetch villages. Check your connection.");
        } finally {
          setFetchingPin(false);
        }
      };
      
      const timer = setTimeout(fetchVillages, 400); // 400ms debounce
      return () => clearTimeout(timer);
    } else {
      setVillageOptions([]);
      setVillage('');
    }
  }, [pincode]);

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) return toast.error("Passwords do not match.");
    if (pincode.length !== 6) return toast.error("Pincode must be exactly 6 digits.");
    if (phone.length !== 10) return toast.error("Phone number must be exactly 10 digits.");
    if (!village) return toast.error("Please select your Village from the list.");

    setLoading(true);

    // Supabase Signup
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { 
          full_name: fullName,
          phone: phone,
          village: village, 
          pincode: pincode
        }
      }
    });
    
    if (authError) {
      toast.error(authError.message);
      setLoading(false);
      return;
    }

    toast.success("Registration successful! Redirecting to login...");
    setTimeout(() => navigate('/login'), 3000);
  };

  return (
    <main className="hero">
      <div className="animated-cloud cloud-1"></div>
      <div className="animated-cloud cloud-2"></div>
      <div className="bird bird-1">⌁</div>
      <div className="bird bird-2">⌁</div>

      <motion.section 
        className="login-card" 
        initial={{ opacity: 0, y: 30, scale: 0.95 }} 
        animate={{ opacity: 1, y: 0, scale: 1 }} 
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        <div className="card-top">
          <div className="card-icon">
            <UserPlus size={30} />
          </div>
          <h1 className="brand-title">Join Gram<span>Connect</span></h1>
          <p className="brand-subtitle">Your voice. Your village. Your future.</p>
        </div>
        
        <h2>Create an Account</h2>
        <p className="card-subtitle">It only takes a minute.</p>

        <form onSubmit={handleRegister} className="space-y-4">
          
          <div>
            <label className="field-label">Full Name</label>
            <div className="input-wrap">
              <User size={17} />
              <input type="text" required placeholder="Enter your full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="field-label">Email Address</label>
            <div className="input-wrap">
              <Mail size={17} />
              <input type="email" required placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="field-label">Phone Number</label>
            <div className="input-wrap">
              <Phone size={17} />
              <input 
                type="tel" inputMode="numeric" required maxLength={10} placeholder="10-digit mobile number" 
                value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} 
              />
            </div>
          </div>

          {/* PINCODE LEFT, VILLAGE RIGHT */}
          <div className="grid grid-cols-2 gap-3">
            
            {/* Left Side: Pincode */}
            <div>
              <label className="field-label">Pincode</label>
              <div className="input-wrap">
                <MapPin size={17} />
                <input 
                  type="text" inputMode="numeric" required maxLength={6} placeholder="6-digit pincode" 
                  value={pincode} onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))} 
                />
              </div>
            </div>

            {/* Right Side: Village Dropdown */}
            <div>
              <label className="field-label">Village</label>
              <div className="input-wrap relative">
                <MapPin size={17} />
                <select 
                  required 
                  disabled={villageOptions.length === 0}
                  value={village} 
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full bg-transparent outline-none text-gray-700 disabled:opacity-50 pr-6"
                  style={{ appearance: 'none', WebkitAppearance: 'none' }}
                >
                  <option value="" disabled>
                    {fetchingPin ? "Loading..." : villageOptions.length > 0 ? "Select Village" : "Enter Pincode"}
                  </option>
                  {villageOptions.map((v, index) => (
                    <option key={index} value={v}>{v}</option>
                  ))}
                </select>
                <ChevronDown size={17} className="absolute right-3 text-gray-400 pointer-events-none" />
              </div>
            </div>

          </div>

          <div>
            <label className="field-label">Password</label>
            <div className="input-wrap">
              <LockKeyhole size={17} />
              <input type={showPassword ? "text" : "password"} required placeholder="Create a password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" className="show-password" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <div>
            <label className="field-label">Confirm Password</label>
            <div className="input-wrap">
              <LockKeyhole size={17} />
              <input type={showPassword ? "text" : "password"} required placeholder="Confirm your password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            </div>
          </div>

          <motion.button 
            className="primary-button mt-2" 
            type="submit" 
            disabled={loading || fetchingPin || villageOptions.length === 0} 
            whileHover={{ scale: 1.025, y: -2 }} 
            whileTap={{ scale: 0.975 }}
          >
            <span>{loading ? 'Registering...' : 'Register'}</span>
            <span className="button-arrow"><ArrowRight size={18} /></span>
          </motion.button>
        </form>
        
        <Link to="/login" className="secondary-button">
          Already have an account? Sign in
        </Link>

        <div className="card-bottom"><span /> Secure community access <span /></div>
      </motion.section>
    </main>
  );
}