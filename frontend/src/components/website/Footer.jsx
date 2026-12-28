import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import logoImg from '../../assets/logo/logo.webp';
import {
  CONTACT_EMAIL,
  CONTACT_PHONES,
  INSTAGRAM_URL,
  OFFICE_ADDRESS,
  PRIMARY_WHATSAPP
} from '../../constants/site';
import { InstagramIcon, WhatsAppIcon } from '../icons/BrandIcons';
import { scrollToTop } from '../ScrollToTop';

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-onyx-950 text-slate-300 overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/70 to-transparent" />
      <div className="absolute left-1/2 top-0 z-10 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-plum-500 shadow-[0_0_0_3px_#0a0c0f]" aria-hidden="true" />
      <div
        className="absolute -top-24 right-0 h-64 w-64 rounded-full bg-gold-500/10 blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-20 left-0 h-56 w-56 rounded-full bg-plum-500/[0.08] blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-2 space-y-5">
            <Link to="/" className="inline-block" onClick={scrollToTop}>
              <span className="inline-flex items-center rounded-2xl bg-white px-4 py-3 shadow-lg shadow-black/20 ring-1 ring-gold-500/20">
                <img
                  src={logoImg}
                  alt="Viewers24"
                  className="h-16 sm:h-20 md:h-24 w-auto object-contain"
                />
              </span>
            </Link>
            <p className="text-sm leading-relaxed max-w-md text-slate-400">
              Your gateway to theatre, music, drama, and cultural events across Mumbai
              and surrounding cities. Stay connected. Stay entertained.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-[0.16em] text-gold-400 mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-gold-400 transition-colors" onClick={scrollToTop}>Home</Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-gold-400 transition-colors" onClick={scrollToTop}>Explore Events</Link>
              </li>
              <li>
                <Link to="/archives" className="hover:text-gold-400 transition-colors" onClick={scrollToTop}>Past Events</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-gold-400 transition-colors" onClick={scrollToTop}>Contact Us</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-[0.16em] text-gold-400 mb-4">
              Connect
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-2 hover:text-gold-400 transition-colors">
                  <Mail className="h-4 w-4 shrink-0 text-gold-500" />
                  {CONTACT_EMAIL}
                </a>
              </li>
              {CONTACT_PHONES.map((person) => (
                <li key={person.tel}>
                  <a
                    href={`tel:+${person.tel}`}
                    className="inline-flex items-start gap-2 hover:text-gold-400 transition-colors"
                  >
                    <Phone className="h-4 w-4 shrink-0 mt-0.5 text-gold-500" />
                    <span>
                      <span className="block text-slate-300">{person.name}</span>
                      <span className="text-slate-400">+91 {person.display}</span>
                    </span>
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={`https://wa.me/${PRIMARY_WHATSAPP}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-gold-400 transition-colors"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0 text-[#25D366]" />
                  WhatsApp
                </a>
              </li>
              <li>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-gold-400 transition-colors"
                >
                  <InstagramIcon className="h-4 w-4 shrink-0 text-[#E4405F]" />
                  Instagram
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10">
          <div className="flex items-start gap-3 max-w-2xl">
            <MapPin className="h-5 w-5 text-gold-400 shrink-0 mt-0.5" />
            <address className="not-italic text-sm leading-relaxed text-slate-400">
              <span className="block font-semibold text-slate-200 mb-1">Visit Us</span>
              {OFFICE_ADDRESS.line1}
              <br />
              {OFFICE_ADDRESS.line2}
              <br />
              {OFFICE_ADDRESS.line3}
            </address>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {currentYear} Viewers24. All rights reserved.</p>
          <p className="text-center sm:text-right">
            Designed and developed by{' '}
            <a
              href="https://ideatore.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-slate-400 hover:text-gold-400 transition-colors"
            >
              Ideatore Interactive Solutions Pvt. Ltd.
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};
