import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { QRCodeSVG } from 'qrcode.react';
import { motion, AnimatePresence } from 'motion/react';
import { User, ShieldCheck, ShieldAlert, Share2, Upload, Clock, Phone, MapPin, Droplets } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PatientDashboard() {
  const { profile } = useAuth();
  const [sharing, setSharing] = useState(profile?.sharingEnabled ?? true);
  const [showQR, setShowQR] = useState(false);
  const [copied, setCopied] = useState(false);

  const toggleSharing = async () => {
    if (!profile) return;
    const newVal = !sharing;
    setSharing(newVal);
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        sharingEnabled: newVal
      });
    } catch (err) {
      console.error(err);
      setSharing(!newVal); // Revert on error
    }
  };

  if (!profile) return null;

  return (
    <div className="space-y-6 pb-24">
      {/* Profile Card */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col items-center text-center relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-2 bg-blue-600" />
        <div className="h-20 w-20 bg-blue-50 rounded-2xl flex items-center justify-center mb-4 border-2 border-white shadow-md">
          <User className="h-10 w-10 text-blue-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">{profile.name}</h1>
        <p className="text-gray-500 text-sm">{profile.email}</p>
        
        <div className="grid grid-cols-3 gap-4 mt-6 w-full max-w-xs">
          <div className="bg-gray-50 p-3 rounded-2xl">
            <p className="text-[10px] uppercase font-bold text-gray-400">Blood</p>
            <p className="text-sm font-bold text-red-600">{profile.bloodGroup}</p>
          </div>
          <div className="bg-gray-50 p-3 rounded-2xl">
            <p className="text-[10px] uppercase font-bold text-gray-400">Age</p>
            <p className="text-sm font-bold text-blue-600">{profile.age}</p>
          </div>
          <div className="bg-gray-50 p-3 rounded-2xl">
            <p className="text-[10px] uppercase font-bold text-gray-400">Gender</p>
            <p className="text-sm font-bold text-gray-700">{profile.gender}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center">
           <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-2">My Unique Patient ID</p>
           <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
             <code className="text-xs font-mono text-blue-600">{profile.uid}</code>
             <button 
               onClick={() => {
                 navigator.clipboard.writeText(profile.uid);
                 setCopied(true);
                 setTimeout(() => setCopied(false), 2000);
               }}
               className="text-gray-400 hover:text-blue-600 transition-colors"
             >
               {copied ? <span className="text-[10px] text-green-500 font-bold uppercase">Copied!</span> : <Share2 size={14} />}
             </button>
           </div>
        </div>
      </motion.div>

      {/* Main Actions */}
      <div className="grid grid-cols-2 gap-4">
        <Link 
          to="/patient/upload"
          className="bg-blue-600 p-6 rounded-3xl flex flex-col items-center gap-3 text-white shadow-lg shadow-blue-200 active:scale-95 transition-transform"
        >
          <div className="bg-blue-500 p-2 rounded-xl">
            <Upload size={24} />
          </div>
          <span className="font-bold text-sm">Upload Record</span>
        </Link>
        <Link 
          to="/patient/timeline"
          className="bg-white p-6 rounded-3xl flex flex-col items-center gap-3 text-gray-700 shadow-sm border border-gray-100 active:scale-95 transition-transform"
        >
          <div className="bg-gray-50 p-2 rounded-xl text-blue-600">
            <Clock size={24} />
          </div>
          <span className="font-bold text-sm">View Timeline</span>
        </Link>
      </div>

      {/* Sharing Control */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${sharing ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
              <Share2 size={20} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Privacy Control</h3>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Data Sharing is {sharing ? 'ON' : 'OFF'}</p>
            </div>
          </div>
          <button
            onClick={toggleSharing}
            className={`relative w-12 h-6 rounded-full transition-colors focus:outline-none ${sharing ? 'bg-blue-600' : 'bg-gray-300'}`}
          >
            <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${sharing ? 'translate-x-6' : ''}`} />
          </button>
        </div>

        <button
          onClick={() => setShowQR(!showQR)}
          className="w-full flex items-center justify-center gap-3 py-4 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 text-gray-600 font-bold active:bg-gray-100 transition-colors"
        >
          {showQR ? 'Hide Health QR' : 'Show Health QR'}
        </button>

        <AnimatePresence>
          {showQR && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="flex flex-col items-center justify-center p-6 mt-4">
                <div className="bg-white p-4 rounded-3xl shadow-xl border border-gray-100">
                  <QRCodeSVG 
                    value={`${window.location.origin}/doctor/patient/${profile.uid}`}
                    size={200}
                    level="H"
                    includeMargin={true}
                  />
                </div>
                <p className="mt-4 text-xs text-gray-400 text-center max-w-[200px]">
                  Doctors can scan this QR to view your medical timeline when sharing is enabled.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Details List */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-4">
        <h3 className="font-bold text-gray-900 mb-2">Location & Contact</h3>
        <div className="flex items-start gap-4">
          <div className="p-2 bg-gray-50 rounded-lg text-blue-600">
            <MapPin size={18} />
          </div>
          <div>
            <p className="text-[10px] text-gray-400 font-bold uppercase">Home Address</p>
            <p className="text-sm text-gray-700">{profile.address}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
