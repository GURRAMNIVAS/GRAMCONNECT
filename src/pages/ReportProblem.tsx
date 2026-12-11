import { useState, useRef, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, UploadCloud, MapPin, CheckCircle, Mic, MicOff, ChevronDown, HelpCircle, Loader2, CheckCircle2, Copy, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CATEGORIES } from '../lib/categories';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

// --- CONFETTI COMPONENT ---
const Confetti = () => {
  const colors = ['#10b981', '#34d399', '#fbbf24', '#f59e0b', '#059669'];
  const pieces = Array.from({ length: 50 });
  
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {pieces.map((_, i) => {
        const color = colors[Math.floor(Math.random() * colors.length)];
        const left = Math.random() * 100;
        const delay = Math.random() * 2;
        const duration = 3 + Math.random() * 2;
        const size = 6 + Math.random() * 8;
        
        return (
          <motion.div
            key={i}
            initial={{ top: -20, left: `${left}%`, rotate: 0 }}
            animate={{ 
              top: '110%', 
              rotate: 360 + Math.random() * 360,
              x: Math.random() > 0.5 ? 50 : -50
            }}
            transition={{ duration, delay, ease: 'linear', repeat: Infinity }}
            className="absolute rounded-sm"
            style={{ width: size, height: size, backgroundColor: color }}
          />
        );
      })}
    </div>
  );
};

export default function ReportProblem() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [category, setCategory] = useState('roads');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  
  // Voice States (Using Groq API)
  const [isListening, setIsListening] = useState(false);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  
  // Success Screen States
  const [successData, setSuccessData] = useState<{ code: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const redirectTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (successData) {
      const interval = setInterval(() => {
        setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      
      redirectTimerRef.current = setTimeout(() => {
        navigate('/my-complaints');
      }, 3500);

      return () => {
        clearInterval(interval);
        if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
      };
    }
  }, [successData, navigate]);

  const handleCopyId = () => {
    if (successData) {
      navigator.clipboard.writeText(successData.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // --- 1. START RECORDING (HIGH QUALITY) ---
  const startRecording = async () => {
    try {
      setDescription(''); // Clear old text
      
      // FORCE HIGH QUALITY AUDIO
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 48000
        } 
      });
      
      let mimeType = 'audio/webm';
      if (MediaRecorder.isTypeSupported('audio/mp4')) mimeType = 'audio/mp4';
      else if (MediaRecorder.isTypeSupported('audio/webm')) mimeType = 'audio/webm';
      else if (MediaRecorder.isTypeSupported('audio/ogg')) mimeType = 'audio/ogg';

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        await processVoiceToText(audioBlob, mimeType);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsListening(true);
    } catch (err) {
      toast.error("Please allow microphone access to use voice input.");
    }
  };

  // --- 2. STOP RECORDING ---
  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsListening(false);
      setIsProcessingVoice(true);
    }
  };

  // --- 3. PROCESS VOICE WITH GROQ (STRICT + PROMPT) ---
  const processVoiceToText = async (audioBlob: Blob, mimeType: string) => {
    try {
      const groqKey = import.meta.env.VITE_GROQ_API_KEY;
      
      const ext = mimeType.includes('mp4') ? 'mp4' : mimeType.includes('ogg') ? 'ogg' : 'webm';
      const audioFile = new File([audioBlob], `voice.${ext}`, { type: mimeType });

      const formData = new FormData();
      formData.append('file', audioFile);
      formData.append('model', 'whisper-large-v3');
      formData.append('language', 'te'); 
      formData.append('response_format', 'json');
      
      // Force the AI to be strict and not loop
      formData.append('temperature', '0'); 
      // Give it village context
      formData.append('prompt', 'The user is reporting a village problem in Andhra Pradesh, such as roads, water, electricity, or sanitation.');

      const transcribeRes = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${groqKey}` },
        body: formData,
      });

      if (!transcribeRes.ok) throw new Error("Transcription failed");
      const transcribeData = await transcribeRes.json();
      const rawText = transcribeData.text;

      if (!rawText) throw new Error("No speech detected");

      setDescription(rawText);

    } catch (err) {
      console.error("Voice processing error:", err);
      toast.error("Could not process voice. Please try again.");
    } finally {
      setIsProcessingVoice(false);
    }
  };

  const toggleListening = () => {
    if (isListening) stopRecording();
    else startRecording();
  };

  const getLocation = () => {
    if (!navigator.geolocation) return toast.error("Geolocation not supported.");
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setIsLocating(false);
      },
      (err) => { toast.error("Unable to get location."); setIsLocating(false); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const convertToBase64 = (file: File) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = error => reject(error);
  });

  const compressImage = (file: File): Promise<File> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (e) => {
        const img = new Image();
        img.src = e.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800; 
          const scale = MAX_WIDTH / img.width;
          canvas.width = MAX_WIDTH;
          canvas.height = img.height * scale;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
          canvas.toBlob((blob) => {
            if (blob) resolve(new File([blob], file.name, { type: 'image/jpeg' }));
          }, 'image/jpeg', 0.6);
        };
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return setError('You must be logged in.');
    if (successData) return;
    
    setIsSubmitting(true);
    setError('');

    try {
      let imageUrl = null;
      let aiAnalysisResult = "No image provided for analysis.";

      if (image) {
        const fileExt = image.name.split('.').pop();
        const filePath = `${user.id}/${Math.random()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('complaint-images').upload(filePath, image);
        if (uploadError) throw uploadError;
        const { data } = await supabase.storage.from('complaint-images').getPublicUrl(filePath);
        imageUrl = data.publicUrl;

        try {
          const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
          const compressedImage = await compressImage(image);
          const base64Image = await convertToBase64(compressedImage);
          
          const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey 
            },
            body: JSON.stringify({
              contents: [{
                parts: [
                  { text: `Analyze this image and description: "${description}". Does the image match the description? Is this a real village problem? Provide a 2-sentence analysis for the admin.` },
                  { inline_data: { mime_type: "image/jpeg", data: base64Image } }
                ]
              }]
            })
          });
          
          const aiData = await response.json();
          
          if (aiData.candidates && aiData.candidates[0].content) {
            aiAnalysisResult = aiData.candidates[0].content.parts[0].text;
          } else {
            aiAnalysisResult = "API Error: " + (aiData.error?.message || "Unknown error");
          }
        } catch (aiErr: any) {
          aiAnalysisResult = "Network Error. Please check the console.";
        }
      } 
      
      const complaintCode = 'GC-' + Math.floor(1000 + Math.random() * 9000);
      const { error: dbError } = await supabase.from('complaints').insert({
        complaint_code: complaintCode,
        citizen_id: user.id,
        category,
        description,
        image_url: imageUrl,
        latitude: location?.lat || null,
        longitude: location?.lng || null,
        ai_analysis: aiAnalysisResult,
      });

      if (dbError) throw dbError;
      
      setSuccessData({ code: complaintCode });
      
    } catch (err: any) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- SUCCESS SCREEN ---
  if (successData) {
    return (
      <div className="report-problem-bg relative">
        <Confetti />
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }} 
          animate={{ opacity: 1, scale: 1 }} 
          className="relative z-10 w-full max-w-md bg-[#123D2E]/95 backdrop-blur-xl border border-white/20 rounded-3xl p-8 text-center shadow-[0_0_100px_rgba(16,185,129,0.3)]"
        >
          <motion.div 
            initial={{ scale: 0 }} 
            animate={{ scale: 1 }} 
            transition={{ type: "spring", stiffness: 200, damping: 10, delay: 0.2 }}
            className="w-28 h-28 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.6)]"
          >
            <CheckCircle2 size={64} className="text-emerald-400" />
          </motion.div>

          <motion.h2 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-3xl font-bold text-white mb-2"
          >
            Complaint Submitted!
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-emerald-100/80 mb-6"
          >
            Thank you for helping improve our village.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-black/30 border border-white/10 rounded-2xl p-4 mb-8 relative group"
          >
            <p className="text-xs text-emerald-200/60 uppercase tracking-widest mb-1">Your Tracking ID</p>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-mono font-bold text-white tracking-wider">{successData.code}</span>
              <button 
                onClick={handleCopyId}
                className={`p-2 rounded-lg transition-all ${copied ? 'bg-emerald-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
              >
                {copied ? <Check size={20} /> : <Copy size={20} />}
              </button>
            </div>
            {copied && <p className="text-xs text-emerald-400 text-right mt-1 font-medium">Copied!</p>}
          </motion.div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex flex-col items-center justify-center"
          >
            <div className="relative w-16 h-16 mb-2">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                <motion.circle 
                  cx="50" cy="50" r="45" 
                  fill="none" 
                  stroke="#10b981" 
                  strokeWidth="8" 
                  strokeLinecap="round"
                  strokeDasharray="283"
                  initial={{ strokeDashoffset: 0 }}
                  animate={{ strokeDashoffset: 283 }}
                  transition={{ duration: 3.5, ease: "linear" }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-bold text-white">{countdown}</span>
              </div>
            </div>
            <p className="text-xs text-white/50 animate-pulse">Redirecting to your complaints...</p>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // --- MAIN FORM ---
  return (
    <div className="report-problem-bg">
      <div className="report-form-card p-8 md:p-10">
        
        <Link to="/" className="text-green-300 hover:text-white flex items-center gap-1 text-sm mb-6 transition font-medium">
          <ArrowLeft size={16} /> Back to Home
        </Link>
        
        <h1 className="text-3xl font-bold text-white mb-2">Report a Problem</h1>
        <p className="text-white/60 mb-8 text-sm">Help us improve our village. Please provide accurate details.</p>
        
        {error && <div className="bg-red-500/20 text-red-200 p-4 rounded-lg mb-6 border border-red-500/50">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="relative z-50" ref={dropdownRef}>
            <label className="block text-sm font-bold text-white mb-2">Category</label>
            <button
              type="button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-full bg-black/30 border border-white/20 text-white rounded-xl px-4 py-3 flex justify-between items-center focus:outline-none hover:bg-black/40 transition"
            >
              <div className="flex items-center gap-3">
                {(() => {
                  const cat = CATEGORIES.find(c => c.id === category);
                  if (cat) {
                    const Icon = cat.icon;
                    return <Icon size={18} className={cat.color} />;
                  }
                  return <HelpCircle size={18} />;
                })()}
                <span>{CATEGORIES.find(c => c.id === category)?.label}</span>
              </div>
              <ChevronDown size={18} className={`text-white/50 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {isDropdownOpen && (
              <div className="absolute top-full left-0 w-full mt-2 bg-[#1a4a38] border border-white/20 rounded-xl shadow-2xl overflow-hidden">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCategory(cat.id);
                        setIsDropdownOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-white/10 transition text-left ${
                        category === cat.id ? 'bg-emerald-500/20 text-emerald-300' : 'text-white'
                      }`}
                    >
                      <Icon size={18} className={cat.color} />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-bold text-white">Description</label>
              
              <button 
                type="button" 
                onClick={toggleListening} 
                disabled={isProcessingVoice}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  isListening ? 'bg-red-500 text-white animate-pulse' : 
                  isProcessingVoice ? 'bg-gray-600 text-white cursor-wait' : 
                  'bg-green-500 text-white hover:bg-green-400'
                }`}
              >
                {isListening ? <MicOff size={14} /> : isProcessingVoice ? <Loader2 size={14} className="animate-spin" /> : <Mic size={14} />} 
                {isListening ? 'Stop & Process' : isProcessingVoice ? 'Analyzing Voice...' : '🎤 Speak'}
              </button>
            </div>
            <textarea 
              required 
              rows={5} 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              placeholder="Describe the issue clearly... (You can speak using the button above)" 
              className="w-full bg-black/30 border border-white/20 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500" 
            />
            {isProcessingVoice && <p className="text-xs text-green-300 mt-2 animate-pulse">AI is listening and formatting your description...</p>}
          </div>

          <div>
            <label className="block text-sm font-bold text-white mb-2">Location (Optional)</label>
            <button type="button" onClick={getLocation} className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition ${location ? 'bg-green-500/20 text-green-300 border border-green-500/50' : 'bg-white/10 text-white border border-white/20 hover:bg-white/20'}`}>
              {location ? <CheckCircle size={18} /> : <MapPin size={18} />}
              {isLocating ? 'Locating...' : location ? 'Location Captured' : 'Capture GPS Location'}
            </button>
          </div>

          <div>
            <label className="block text-sm font-bold text-white mb-2">Upload Photo (Optional)</label>
            <div className="border-2 border-dashed border-white/30 rounded-xl p-6 flex flex-col items-center justify-center text-white/70 hover:bg-white/10 transition relative">
              <UploadCloud size={32} className="mb-2 text-green-400" />
              <span className="text-sm font-medium">{image ? image.name : "Click to upload photo"}</span>
              <input type="file" accept="image/*" onChange={(e) => e.target.files && setImage(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" />
            </div>
          </div>

          <button type="submit" disabled={isSubmitting || isProcessingVoice} className="w-full bg-green-500 text-white py-4 rounded-xl font-bold hover:bg-green-400 transition disabled:bg-green-800 shadow-lg">
            {isSubmitting ? 'Uploading & Analyzing...' : 'Submit Complaint'}
          </button>
        </form>
      </div>
    </div>
  );
}