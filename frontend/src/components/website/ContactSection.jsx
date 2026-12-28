import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import {
  CONTACT_EMAIL,
  CONTACT_PHONES,
  INSTAGRAM_URL,
  OFFICE_ADDRESS,
  PRIMARY_WHATSAPP
} from '../../constants/site';
import { InstagramIcon, WhatsAppIcon } from '../icons/BrandIcons';

export const ContactSection = ({ onRegisterClick }) => (
  <section id="contact" className="pb-16 sm:pb-20">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
        <div className="space-y-4">
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-4 hover:border-gold-500/40 transition-colors"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-gold-700">
              <Mail className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Email</p>
              <p className="text-sm font-bold text-slate-900 mt-1">{CONTACT_EMAIL}</p>
            </div>
          </a>

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-gold-700 shrink-0">
                <Phone className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Phone / WhatsApp</p>
                <ul className="mt-2 space-y-2.5">
                  {CONTACT_PHONES.map((person) => (
                    <li key={person.tel}>
                      <a
                        href={`tel:+${person.tel}`}
                        className="block hover:text-gold-700 transition-colors"
                      >
                        <span className="block text-sm font-bold text-slate-900">{person.name}</span>
                        <span className="text-sm font-semibold text-slate-600">+91 {person.display}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-gold-700">
              <MapPin className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Address</p>
              <p className="text-sm font-bold text-slate-900 mt-1">
                {OFFICE_ADDRESS.line1}
                <br />
                {OFFICE_ADDRESS.line2}
                <br />
                {OFFICE_ADDRESS.line3}
              </p>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 sm:p-8">
          <h3 className="text-xl font-extrabold text-slate-900 mb-2">Quick Connect</h3>
          <p className="text-sm text-slate-600 mb-6">
            The fastest way to get event updates is to register on Viewers24.
            Join our community and never miss a show.
          </p>

          <div className="space-y-3">
            <button
              type="button"
              onClick={onRegisterClick}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gold-btn px-5 py-3.5 text-sm font-bold text-white shadow-md"
            >
              Register for Event Updates
            </button>
            <a
              href={`https://wa.me/${PRIMARY_WHATSAPP}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
              WhatsApp
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-pink-200 bg-pink-50 px-5 py-3.5 text-sm font-bold text-pink-800 hover:bg-pink-100 transition-colors"
            >
              <InstagramIcon className="h-4 w-4 text-[#E4405F]" />
              Instagram
            </a>
          </div>

          <p className="mt-6 text-xs text-slate-500 leading-relaxed">
            For event organisers and theatre partners looking to list programs on Viewers24,
            please reach out via email with your event details.
          </p>
        </div>
      </div>
    </div>
  </section>
);
