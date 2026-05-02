import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, getDoc, collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { motion } from 'motion/react';
import { ShieldAlert, ShieldCheck, User, Calendar, FileText, ExternalLink, ChevronLeft, MapPin, Activity, Droplets } from 'lucide-react';

interface PatientProfile {
  name: string;
  age: string;
  gender: string;
  bloodGroup: string;
  address: string;
  sharingEnabled: boolean;
}

interface MedicalRecord {
  id: string;
  fileName: string;
  fileURL: string;
  type: 'prescription' | 'report';
  createdAt: any;
}

export default function DoctorPatientView() {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<PatientProfile | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchData() {
      if (!id) return;
      setLoading(true);
      setError('');

      try {
        const patientDoc = await getDoc(doc(db, 'users', id));
        if (!patientDoc.exists()) {
          setError('Patient not found');
          setLoading(false);
          return;
        }

        const patientData = patientDoc.data() as PatientProfile;
        setPatient(patientData);

        if (patientData.sharingEnabled) {
          const q = query(
            collection(db, 'records'),
            where('patientId', '==', id),
            orderBy('createdAt', 'desc')
          );
          const recordsSnap = await getDocs(q);
          const recordsList = recordsSnap.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as MedicalRecord[];
          setRecords(recordsList);
        }
      } catch (err) {
        console.error(err);
        setError('Error fetching patient data');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-sm text-gray-500 font-medium">Fetching secure records...</p>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="text-center py-12 px-6">
        <div className="bg-red-50 p-4 rounded-3xl inline-block mb-4 text-red-600 border border-red-100">
           <ShieldAlert size={40} />
        </div>
        <h2 className="text-xl font-bold text-gray-900">{error || 'Access Denied'}</h2>
        <p className="text-gray-500 text-sm mt-1 mb-8">We couldn't retrieve information for this Patient ID.</p>
        <Link to="/doctor/dashboard" className="bg-blue-600 px-6 py-3 rounded-xl text-white font-bold shadow-lg shadow-blue-100">
           Back to Dashboard
        </Link>
      </div>
    );
  }

  if (!patient.sharingEnabled) {
    return (
      <div className="text-center py-12 px-6">
        <div className="bg-yellow-50 p-4 rounded-3xl inline-block mb-4 text-yellow-600 border border-yellow-100">
           <ShieldAlert size={40} />
        </div>
        <h2 className="text-xl font-bold text-gray-900">Access Restricted</h2>
        <p className="text-gray-500 text-sm mt-1 mb-8">This patient has disabled medical record sharing.</p>
        <Link to="/doctor/dashboard" className="bg-blue-600 px-6 py-3 rounded-xl text-white font-bold shadow-lg shadow-blue-100">
           Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center gap-4 mb-2">
        <Link to="/doctor/dashboard" className="p-2 bg-white rounded-full shadow-sm border border-gray-100 text-gray-500 hover:text-blue-600 transition-colors">
          <ChevronLeft size={20} />
        </Link>
        <h1 className="text-xl font-bold text-gray-900">Patient Profile</h1>
      </div>

      {/* Patient Profile Card */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100"
      >
        <div className="flex items-center gap-4 mb-6">
          <div className="h-16 w-16 bg-blue-50 rounded-2xl flex items-center justify-center border-2 border-white shadow-sm">
            <User className="h-8 w-8 text-blue-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{patient.name}</h2>
            <div className="flex items-center gap-2 mt-1">
               <ShieldCheck size={14} className="text-green-500" />
               <span className="text-[10px] font-black uppercase text-green-600">Verified Shared Data</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-red-50 p-3 rounded-2xl border border-red-100 text-center">
            <Droplets size={16} className="text-red-600 mx-auto mb-1" />
            <p className="text-[10px] uppercase font-black text-red-700">{patient.bloodGroup}</p>
          </div>
          <div className="bg-blue-50 p-3 rounded-2xl border border-blue-100 text-center">
            <Activity size={16} className="text-blue-600 mx-auto mb-1" />
            <p className="text-[10px] uppercase font-black text-blue-700">{patient.age} yrs</p>
          </div>
          <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100 text-center">
            <User size={16} className="text-gray-600 mx-auto mb-1" />
            <p className="text-[10px] uppercase font-black text-gray-700">{patient.gender}</p>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-gray-50">
           <div className="flex items-start gap-3">
             <MapPin size={16} className="text-gray-400 mt-0.5" />
             <p className="text-sm text-gray-600 leading-relaxed">{patient.address}</p>
           </div>
        </div>
      </motion.div>

      {/* Medical Timeline */}
      <div className="space-y-4">
        <h3 className="font-bold text-gray-900 flex items-center gap-2 px-2">
          <Activity size={18} className="text-blue-600" />
          Medical History
        </h3>
        
        {records.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 border border-gray-100 text-center shadow-sm">
            <p className="text-sm text-gray-400 font-medium">No medical records uploaded by patient.</p>
          </div>
        ) : (
          records.map((record, index) => (
            <motion.div
              key={record.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 flex items-center justify-between group grayscale hover:grayscale-0 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${record.type === 'prescription' ? 'bg-purple-50 text-purple-600' : 'bg-emerald-50 text-emerald-600'}`}>
                  <FileText size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${record.type === 'prescription' ? 'bg-purple-100 text-purple-700' : 'bg-emerald-100 text-emerald-700'}`}>
                      {record.type}
                    </span>
                    <span className="text-[10px] text-gray-400 flex items-center gap-1">
                      <Calendar size={10} />
                      {record.createdAt?.toDate ? record.createdAt.toDate().toLocaleDateString() : 'Recent'}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 mt-1 truncate max-w-[150px]">{record.fileName}</h3>
                </div>
              </div>

              <a 
                href={record.fileURL}
                target="_blank"
                rel="noreferrer"
                className="bg-blue-600 p-3 rounded-2xl text-white shadow-lg shadow-blue-100 active:scale-95 transition-all"
              >
                <ExternalLink size={18} />
              </a>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
