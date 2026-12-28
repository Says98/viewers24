import React, { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, UserPlus, X } from 'lucide-react';
import logoImg from '../../assets/logo/logo.webp';
import { scrollToTop } from '../ScrollToTop';

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/events', label: 'Explore Events' },
  { to: '/archives', label: 'Past Events' },
  { to: '/contact', label: 'Contact Us' }
];

const navLinkClass = ({ isActive }) =>
  `relative px-1 py-2 text-sm font-bold tracking-wide transition-colors duration-200 ${
    isActive
      ? 'text-gold-700 after:absolute after:bottom-0 after:left-1 after:right-1 after:h-[2px] after:rounded-full after:bg-gradient-to-r after:from-gold-400 after:via-gold-500 after:to-plum-500/80'
      : 'text-slate-600 hover:text-gold-700'
  }`;

const mobileNavLinkClass = ({ isActive }) =>
  `block rounded-2xl px-4 py-3 text-sm font-bold transition-colors ${
    isActive
      ? 'bg-gradient-to-r from-amber-50 via-white to-plum-50/60 text-gold-800 ring-1 ring-gold-500/25'
      : 'text-slate-700 hover:bg-amber-50/80'
  }`;

export const PublicNavbar = ({ onRegisterClick, registeredUser, onClearRegistration }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  const handleNavClick = () => {
    setIsMenuOpen(false);
    scrollToTop();
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/90 backdrop-blur-xl shadow-[0_8px_30px_-12px_rgba(145,113,28,0.25)] border-b border-gold-500/20'
          : 'bg-[#fdfbf7]/70 backdrop-blur-md border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 py-3 sm:py-4 lg:py-5 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center">
          <Link to="/" className="flex shrink-0 items-center group justify-self-start" onClick={handleNavClick}>
            <img
              src={logoImg}
              alt="Viewers24"
              className="h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03] sm:h-16 md:h-20 lg:h-24 xl:h-28"
            />
          </Link>

          <nav className="hidden lg:flex items-center justify-center gap-8 xl:gap-10 justify-self-center">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={navLinkClass}
                onClick={scrollToTop}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3 shrink-0 justify-self-end">
            {registeredUser ? (
              <div className="flex items-center gap-2 rounded-2xl border border-emerald-200/80 bg-emerald-50/90 px-3.5 py-2 text-xs font-semibold text-emerald-900 shadow-sm backdrop-blur-sm">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Hi, {registeredUser.name?.split(' ')[0] || 'there'}</span>
                <button
                  type="button"
                  onClick={onClearRegistration}
                  className="font-bold text-emerald-700 hover:text-emerald-900 underline underline-offset-2"
                >
                  Not you?
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onRegisterClick}
                className="inline-flex items-center gap-2 rounded-2xl bg-gold-btn px-5 py-2.5 text-sm font-bold text-white"
              >
                <UserPlus className="h-4 w-4" />
                Register
              </button>
            )}
          </div>

          <button
            type="button"
            className="lg:hidden rounded-2xl border border-gold-500/20 bg-white/90 p-2.5 text-slate-700 shadow-sm backdrop-blur-sm"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="lg:hidden border-t border-gold-500/15 bg-white/95 backdrop-blur-xl animate-slide-down shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-4 space-y-2">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={handleNavClick}
                className={mobileNavLinkClass}
              >
                {link.label}
              </NavLink>
            ))}
            {registeredUser ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900 flex items-center justify-between gap-3">
                <span>Registered as {registeredUser.name || registeredUser.whatsappNumber}</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearRegistration();
                    handleNavClick();
                  }}
                  className="font-bold underline shrink-0"
                >
                  Not you?
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onRegisterClick();
                  handleNavClick();
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gold-btn px-4 py-3 text-sm font-bold text-white"
              >
                <UserPlus className="h-4 w-4" />
                Register Now
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
