import React, { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, User } from "firebase/auth";
import { auth } from "../lib/firebase";
import { Shield, Lock, Fingerprint } from "lucide-react";
import { motion } from "motion/react";

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           className="text-[#FF4E00] font-mono text-sm tracking-widest"
        >
          INITIALIZING SECURE PROTOCOLS...
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center p-6 text-white font-sans">
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="max-w-md w-full bg-[#151619] border border-[#2A2B2F] rounded-2xl p-8 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#FF4E00] to-transparent opacity-50" />
          
          <div className="flex justify-center mb-8">
            <div className="w-16 h-16 bg-[#2A2B2F] rounded-full flex items-center justify-center border border-[#3A3B3F]">
              <Shield className="w-8 h-8 text-[#FF4E00]" />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-center mb-2 tracking-tight">OmniComm Secure</h1>
          <p className="text-[#8E9299] text-center text-sm mb-8">
            Unified Communication Hub | Tier-1 Encryption
          </p>

          <div className="space-y-4">
            <button
              onClick={handleLogin}
              className="w-full bg-white text-black font-semibold py-3 px-4 rounded-xl hover:bg-[#E4E3E0] transition-colors flex items-center justify-center gap-3"
            >
              <GoogleAuthProvider.PROVIDER_ID className="w-5 h-5" />
              Authorize Access
            </button>
            <div className="flex items-center gap-2 justify-center text-[10px] text-[#5A5A40] uppercase tracking-[0.2em] mt-6">
              <Lock className="w-3 h-3" />
              Owner Authentication Required
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-[#2A2B2F] flex justify-between items-center opacity-40">
            <div className="text-[10px] uppercase tracking-tighter">Status: Protected</div>
            <Fingerprint className="w-4 h-4" />
          </div>
        </motion.div>
      </div>
    );
  }

  return <>{children}</>;
}
