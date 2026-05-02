import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, User, QrCode, ClipboardList, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';

export default function DoctorDashboard() {
  const [patientId, setPatientId] = useState('');
  const navigate = useNavigate();
  const { profile } = useAuth();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (patientId.trim()) {
      navigate(`/doctor/patient/${patientId.trim()}`);
    }
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Welcome Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex items-center justify-between overflow-hidden relative"
      >
        <div className="absolute top-0 left-0 w-1 bg-blue-600 h-full" />
        <div className="space-y-1">
          <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Welcome back</p>
          <h1 className="text-xl font-bold text-gray-900">Dr. {profile?.name}</h1>
          <p className="text-xs text-blue-600 font-medium">{profile?.degree}</p>
        </div>
        <div className="bg-blue-50 p-4 rounded-3xl border border-blue-100">
           <ShieldCheck size={32} className="text-blue-600" />
        </div>
      </motion.div>

      {/* Patient Lookup Card */}
      <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100 space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="bg-gray-50 p-4 rounded-3xl mb-4 border border-gray-100">
            <QrCode size={40} className="text-blue-600" />
          </div>
          <h2 className="text-lg font-bold text-gray-900">Patient Lookup</h2>
          <p className="text-sm text-gray-500 max-w-[200px] mt-1">Enter a Patient ID or scan their QR code to access their records.</p>
        </div>

        <form onSubmit={handleSearch} className="space-y-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              placeholder="Enter Patient ID"
              className="block w-full pl-12 pr-4 py-4 border border-gray-100 bg-gray-50 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <User size={18} />
            View Patient Records
          </button>
        </form>
      </div>

      {/* Tips Section */}
      <div className="bg-blue-50 rounded-3xl p-6 border border-blue-100">
        <h3 className="text-sm font-bold text-blue-900 flex items-center gap-2 mb-2">
          <ClipboardList size={16} />
          Quick Guide
        </h3>
        <ul className="text-xs text-blue-700 space-y-2">
          <li className="flex items-start gap-2">
             <div className="mt-1 h-1 w-1 rounded-full bg-blue-600 shrink-0" />
             Access is only possible if the patient has enabled "Sharing" in their dashboard.
          </li>
          <li className="flex items-start gap-2">
             <div className="mt-1 h-1 w-1 rounded-full bg-blue-600 shrink-0" />
             Scanned QR codes will automatically redirect you to this dashboard.
          </li>
        </ul>
      </div>
    </div>
  );
}
