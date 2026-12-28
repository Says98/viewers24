import React from 'react';
import { ArrowRight, CalendarDays, UserPlus } from 'lucide-react';

export const HeroBanner = ({ onRegisterClick }) => (
  <section id="home" className="relative overflow-hidden pt-public-nav pb-16 sm:pb-24">
    <div className="absolute inset-0 -z-10">
      <div className="absolute top-0 right-0 h-72 w-72 rounded-full bg-gold-500/10 blur-3xl" />
      <div className="absolute bottom-0 left-0 h-80 w-80 rounded-full bg-amber-300/20 blur-3xl" />
    </div>

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
        <div className="space-y-6 animate-slide-up">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight">
            <span className="block text-shiny">Never Miss Your</span>
            <span className="block text-shiny-gold">Favourite Show Again</span>
          </h1>

          <div className="space-y-3 max-w-xl">
            <p className="text-sm sm:text-base font-extrabold uppercase tracking-wide text-gold-700">
              Theatre | Art (Dance, Music) | Drama | Culture | Literature
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Viewers, who are interested in watching Marathi Drama, Orchestra, Singing Show,
              Cultural Programs, Fashion Show, Podcast, Flash Mob, Karaoke Show, Standup Comedy,
              Kavi Sammelan etc. We have a platform for knowing up-coming events in nearby theatres.
              The best way to get updates and confirming your chair in advance. The platform is
              associated with number of art directors, event organisers and theatre for latest
              program in your city. Henceforth, you will not miss your favourite program anymore.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onRegisterClick}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold-btn px-6 py-3.5 text-sm font-bold text-white shadow-lg"
            >
              <UserPlus className="h-4 w-4" />
              Register Free
            </button>
            <a
              href="#events"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              <CalendarDays className="h-4 w-4 text-gold-600" />
              View Upcoming Events
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 max-w-lg">
            {[
              { label: 'Theatre & Drama', value: '50+' },
              { label: 'Cities Covered', value: '15+' },
              { label: 'Event Genres', value: '12+' }
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-slate-200 bg-white/80 px-3 py-3 text-center">
                <p className="text-lg font-extrabold text-gold-700">{stat.value}</p>
                <p className="text-[10px] sm:text-xs font-semibold text-slate-500 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative animate-fade-in">
          <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-gold-500/30 shadow-2xl">
            <div className="absolute -top-3 -right-3 rounded-full bg-gold-btn px-4 py-1.5 text-xs font-extrabold text-white shadow-lg">
              Live Updates
            </div>
            <div className="space-y-4">
              <h3 className="text-xl font-extrabold text-slate-900">Why join Viewers24?</h3>
              <ul className="space-y-3">
                {[
                  'Get notified about upcoming events in your city',
                  'Reserve your interest before shows sell out',
                  'Discover Marathi drama, orchestra, comedy & more',
                  'Connect with organisers and art directors'
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-slate-600">
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-gold-500 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={onRegisterClick}
                className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white hover:bg-slate-800 transition-colors"
              >
                Join the Community
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);
