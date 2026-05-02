import React, { useState } from 'react';
import { auth, db } from '../lib/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { Activity, ShieldCheck, User as UserIcon, LogIn } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Login() {
  const [role, setRole] = useState<'patient' | 'doctor' | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleGoogleSignIn = async () => {
    if (!role) {
      setError('Please select your role first (Patient or Doctor)');
      return;
    }
    
    setError('');
    setLoading(true);

    try {
      const provider = new GoogleAuthProvider();
      const { user } = await signInWithPopup(auth, provider);
      
      // Check if user profile already exists
      const profileDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (!profileDoc.exists()) {
        // Create new profile with selected role
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          name: user.displayName || 'New User',
          email: user.email,
          role: role,
          onboarded: false,
          sharingEnabled: true,
          createdAt: new Date().toISOString(),
        });
      }
      
      navigate('/');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-xl border border-gray-100"
      >
        <div className="text-center">
          <div className="flex justify-center">
            <div className="bg-blue-600 p-3 rounded-xl shadow-lg shadow-blue-200">
              <Activity className="h-8 w-8 text-white" />
            </div>
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-gray-900 font-sans">
            MedVault
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Secure digital health records for everyone
          </p>
        </div>

        <div className="space-y-6">
          <div className="text-center">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Select your role to continue</p>
            <div className="flex gap-4">
              <button
                onClick={() => setRole('patient')}
                className={`flex-1 p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${role === 'patient' ? 'border-blue-600 bg-blue-50 shadow-sm' : 'border-gray-100 hover:border-gray-200 bg-gray-50'}`}
              >
                <UserIcon className={role === 'patient' ? 'text-blue-600' : 'text-gray-400'} size={28} />
                <span className={`text-xs font-bold ${role === 'patient' ? 'text-blue-700' : 'text-gray-500'}`}>PATIENT</span>
              </button>
              <button
                onClick={() => setRole('doctor')}
                className={`flex-1 p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${role === 'doctor' ? 'border-blue-600 bg-blue-50 shadow-sm' : 'border-gray-100 hover:border-gray-200 bg-gray-50'}`}
              >
                <ShieldCheck className={role === 'doctor' ? 'text-blue-600' : 'text-gray-400'} size={28} />
                <span className={`text-xs font-bold ${role === 'doctor' ? 'text-blue-700' : 'text-gray-500'}`}>DOCTOR</span>
              </button>
            </div>
          </div>

          <AnimatePresence>
            {role && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                {error && (
                  <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-lg text-xs border border-red-100 flex items-center gap-2">
                    {error}
                  </div>
                )}
                
                <button
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-3 py-4 border border-gray-200 rounded-xl font-bold text-gray-700 hover:bg-gray-50 transition-all active:scale-95 shadow-sm disabled:opacity-50"
                >
                  {loading ? (
                    <div className="h-5 w-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
                      Continue as {role.charAt(0).toUpperCase() + role.slice(1)}
                    </>
                  )}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {!role && (
            <div className="text-center p-6 bg-gray-50 rounded-xl border border-dashed border-gray-200">
               <p className="text-xs text-gray-400">Please select a role above to sign in</p>
            </div>
          )}
        </div>

        <div className="pt-4 text-center">
          <p className="text-[10px] text-gray-400 px-6 leading-relaxed">
            By continuing, you agree to our terms of service regarding medical data privacy and storage.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
