import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { db, storage } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { motion } from 'motion/react';
import { Upload, FileText, CheckCircle2, ChevronLeft, Loader2, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function PatientUpload() {
  const { user } = useAuth();
  const [type, setType] = useState<'prescription' | 'report'>('prescription');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.size > 10 * 1024 * 1024) {
         setError("File size exceeds 10MB limit.");
         return;
      }
      setFile(selectedFile);
      setError('');
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !user) return;

    setUploading(true);
    setError('');

    try {
      // 1. Upload to Storage
      const storageRef = ref(storage, `records/${user.uid}/${Date.now()}-${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const fileURL = await getDownloadURL(snapshot.ref);

      // 2. Save Metadata to Firestore
      await addDoc(collection(db, 'records'), {
        patientId: user.uid,
        fileName: file.name,
        fileURL: fileURL,
        type: type,
        createdAt: serverTimestamp(),
      });

      setSuccess(true);
      setTimeout(() => navigate('/patient/timeline'), 2000);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to upload record.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center gap-4 mb-2">
        <Link to="/patient/dashboard" className="p-2 bg-white rounded-full shadow-sm border border-gray-100 text-gray-500 hover:text-blue-600 transition-colors">
          <ChevronLeft size={20} />
        </Link>
        <h1 className="text-xl font-bold text-gray-900">Upload Record</h1>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100"
      >
        <form onSubmit={handleUpload} className="space-y-6">
          {/* Record Type Selection */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Record Type</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setType('prescription')}
                className={`flex items-center justify-center gap-2 py-4 rounded-2xl border-2 transition-all ${type === 'prescription' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-50 bg-gray-50 text-gray-500 hover:border-gray-100'}`}
              >
                <div className={`p-1.5 rounded-lg ${type === 'prescription' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400'}`}>
                  <FileText size={16} />
                </div>
                <span className="text-sm font-bold">Prescription</span>
              </button>
              <button
                type="button"
                onClick={() => setType('report')}
                className={`flex items-center justify-center gap-2 py-4 rounded-2xl border-2 transition-all ${type === 'report' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-50 bg-gray-50 text-gray-500 hover:border-gray-100'}`}
              >
                <div className={`p-1.5 rounded-lg ${type === 'report' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400'}`}>
                  <FileText size={16} />
                </div>
                <span className="text-sm font-bold">Lab Report</span>
              </button>
            </div>
          </div>

          {/* File Selection */}
          <div>
             <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">File Upload (PDF or Image)</label>
             <div 
               onClick={() => fileInputRef.current?.click()}
               className={`border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center gap-4 cursor-pointer transition-all ${file ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50 hover:bg-gray-100'}`}
             >
               <input 
                 type="file" 
                 ref={fileInputRef}
                 className="hidden" 
                 onChange={handleFileChange}
                 accept="image/*,application/pdf"
               />
               {file ? (
                 <div className="text-center">
                   <div className="bg-green-600 p-3 rounded-2xl inline-block mb-2 text-white">
                      <CheckCircle2 size={32} />
                   </div>
                   <p className="text-sm font-bold text-green-700 truncate max-w-[200px]">{file.name}</p>
                   <p className="text-[10px] text-green-600 mt-1 uppercase font-bold">Ready to upload</p>
                 </div>
               ) : (
                 <div className="text-center text-gray-400">
                   <div className="bg-white p-3 rounded-2xl inline-block mb-3 border border-gray-100">
                      <Upload size={32} className="text-blue-500" />
                   </div>
                   <p className="font-bold text-gray-500">Tap to select file</p>
                   <p className="text-xs">Max size: 10MB</p>
                 </div>
               )}
             </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 rounded-xl text-xs font-medium border border-red-100">
              <AlertCircle size={14} />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!file || uploading || success}
            className={`w-full py-4 rounded-2xl font-bold shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 ${success ? 'bg-green-600 text-white shadow-green-100' : 'bg-blue-600 text-white shadow-blue-100'}`}
          >
            {uploading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Uploading...</span>
              </>
            ) : success ? (
              <>
                <CheckCircle2 size={18} />
                <span>Uploaded Successfully!</span>
              </>
            ) : (
              <>
                <Upload size={18} />
                <span>Upload Now</span>
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
