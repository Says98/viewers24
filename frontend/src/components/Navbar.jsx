import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, UserPlus, LogOut } from 'lucide-react';
import logoImg from '../assets/logo/logo.webp';

export const Navbar = ({ mode = 'public' }) => {
  const { isAuthenticated, adminUser, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-gold-500/30 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group py-2">
          <img
            src={logoImg}
            alt="Viewers24 Logo"
            className="h-10 sm:h-12 md:h-14 lg:h-16 w-auto max-w-[220px] object-contain transition-transform group-hover:scale-105"
          />
        </Link>

        <div className="flex items-center gap-3">
          {isAdminRoute && (
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                to="/"
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors"
              >
                <UserPlus className="w-3.5 h-3.5 text-gold-600" />
                <span>Form View</span>
              </Link>

              {isAuthenticated && (
                <>
                  <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-gold-500/30 text-xs font-semibold text-amber-900">
                    <ShieldCheck className="w-4 h-4 text-gold-600" />
                    <span>Admin: <strong>{adminUser?.username || 'admin'}</strong></span>
                  </div>

                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-all"
                    title="Log out of Admin session"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
