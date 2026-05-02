import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Clock, FileText, ChevronRight, ExternalLink, Calendar, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

interface MedicalRecord {
  id: string;
  fileName: string;
  fileURL: string;
  type: 'prescription' | 'report';
  createdAt: any;
}

export default function PatientTimeline() {
  const { user } = useAuth();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'records'),
      where('patientId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const recordsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MedicalRecord[];
      setRecords(recordsData);
      setLoading(false);
    }, (error) => {
      console.error(error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  return (
    <div className="space-y-6 pb-24">
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-xl font-bold text-gray-900">Medical Timeline</h1>
        <Link to="/patient/upload" className="text-blue-600 text-sm font-bold bg-blue-50 px-3 py-1.5 rounded-full">
           + Add New
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : records.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-gray-100 flex flex-col items-center text-center shadow-sm">
          <div className="bg-gray-50 p-4 rounded-3xl mb-4">
             <Clock size={40} className="text-gray-300" />
          </div>
          <p className="font-bold text-gray-500">No records found</p>
          <p className="text-xs text-gray-400 mt-1">Start by uploading your first medical report or prescription.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {records.map((record, index) => (
            <motion.div
              key={record.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 flex items-center justify-between group"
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
                      {record.createdAt?.toDate ? record.createdAt.toDate().toLocaleDateString() : 'Just now'}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 mt-1 truncate max-w-[150px]">{record.fileName}</h3>
                </div>
              </div>

              <a 
                href={record.fileURL}
                target="_blank"
                rel="noreferrer"
                className="bg-gray-50 p-3 rounded-2xl text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm"
              >
                <ExternalLink size={18} />
              </a>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
