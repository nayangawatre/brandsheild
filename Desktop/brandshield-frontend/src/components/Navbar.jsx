import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiShieldCheck, HiBell, HiArrowRightOnRectangle } from 'react-icons/hi2';
import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      api.get('/alerts/unread-count')
        .then((res) => setUnreadCount(res.data.count))
        .catch(() => {});
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-40 bg-slate-950/75 backdrop-blur-xl border-b border-slate-800/80 px-6 py-3.5 flex items-center justify-between shadow-lg shadow-black/20">
      {/* Brand Logo & Name */}
      <Link to="/dashboard" className="flex items-center gap-2.5 group">
        <div className="w-9 h-9 rounded-lg bg-[#0f1a3d] border border-slate-700/80 flex items-center justify-center group-hover:border-cyan-500/60 transition-colors">
          <HiShieldCheck className="text-cyan-400 text-xl" />
        </div>
        <div className="flex flex-col">
          <span className="text-base font-semibold tracking-tight text-white leading-none">
            Brand<span className="text-cyan-400">Shield</span>
          </span>
          <span className="text-[10px] tracking-wide text-slate-400 mt-0.5">
            Defense Console
          </span>
        </div>
      </Link>

      {/* Right Controls */}
      <div className="flex items-center gap-5">
        {/* Alerts Bell with Ping indicator */}
        <Link
          to="/alerts"
          className="relative p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent hover:border-slate-700/60 transition-all duration-200"
          title="Security Alerts"
        >
          <HiBell className="text-xl" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4.5 w-4.5 bg-red-500 text-white text-[10px] font-bold items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            </span>
          )}
        </Link>

        {/* User Profile Pill */}
        <div className="flex items-center gap-2.5 bg-slate-900/80 border border-slate-800 rounded-full py-1.5 pl-3 pr-3.5 shadow-xs">
          <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-[11px] font-bold text-white shadow-xs">
            {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
          </div>
          <span className="text-xs font-medium text-slate-200 max-w-[120px] truncate">
            {user?.fullName || 'User'}
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-950/80 text-blue-300 border border-blue-800/60 uppercase tracking-wider">
            {user?.role || 'USER'}
          </span>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all duration-200 cursor-pointer"
          title="Sign Out"
        >
          <HiArrowRightOnRectangle className="text-xl" />
        </button>
      </div>
    </nav>
  );
}
