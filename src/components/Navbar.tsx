import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../lib/firebase';
import { Home, Upload, Clock, LogOut, User, Activity } from 'lucide-react';

export default function Navbar() {
  const { profile } = useAuth();
  const location = useLocation();
  const isPatient = profile?.role === 'patient';

  const navItems = isPatient ? [
    { path: '/patient/dashboard', icon: Home, label: 'Dashboard' },
    { path: '/patient/upload', icon: Upload, label: 'Upload' },
    { path: '/patient/timeline', icon: Clock, label: 'Timeline' },
  ] : [
    { path: '/doctor/dashboard', icon: Home, label: 'Dashboard' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-3 flex justify-between items-center z-50 sm:top-0 sm:bottom-auto sm:border-t-0 sm:border-b">
      <div className="hidden sm:flex items-center gap-2 mr-8">
        <div className="bg-blue-600 p-1.5 rounded-lg">
          <Activity className="h-5 w-5 text-white" />
        </div>
        <span className="font-bold text-gray-900 tracking-tight">MedVault</span>
      </div>

      <div className="flex flex-1 justify-around sm:justify-start sm:gap-8">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-col sm:flex-row items-center gap-1 transition-colors ${location.pathname === item.path ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <item.icon size={20} />
            <span className="text-[10px] sm:text-sm font-medium">{item.label}</span>
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-2 border-l pl-4 border-gray-100">
           <User size={18} className="text-gray-400" />
           <span className="text-sm font-medium text-gray-700">{profile?.name}</span>
        </div>
        <button
          onClick={() => auth.signOut()}
          className="p-2 text-gray-400 hover:text-red-500 transition-colors"
          title="Sign Out"
        >
          <LogOut size={20} />
        </button>
      </div>
    </nav>
  );
}
