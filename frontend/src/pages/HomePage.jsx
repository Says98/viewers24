import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { ArrowRight, CalendarDays, CheckCircle2, Sparkles } from 'lucide-react';
import { UpcomingEvents } from '../components/website/UpcomingEvents';

const BENEFITS = [
  'City-wise alerts for upcoming shows',
  'One-tap “I’m Interested” on events',
  'Marathi drama, orchestra, comedy & more',
  'Direct line to organisers & art directors'
];

export const HomePage = () => {
  const { registeredUser, openRegistration } = useOutletContext();

  return (
    <main className="flex-1">
      <section className="relative overflow-hidden pt-public-nav pb-16 sm:pb-24">
        <div className="absolute inset-0 -z-10 stage-wash" aria-hidden="true" />
        <div
          className="absolute -z-10 top-24 right-[8%] h-40 w-40 rounded-full bg-gold-400/20 blur-3xl animate-float motion-reduce:animate-none"
          aria-hidden="true"
        />
        <div
          className="absolute -z-10 bottom-16 left-[6%] h-48 w-48 rounded-full bg-amber-200/30 blur-3xl animate-float-delayed motion-reduce:animate-none"
          aria-hidden="true"
        />
        <div
          className="absolute -z-10 top-[40%] right-[18%] h-28 w-28 rounded-full bg-plum-500/[0.07] blur-3xl motion-reduce:opacity-50"
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="space-y-7 animate-slide-up">
              <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-gold-700">
                <span className="brand-rule" aria-hidden="true" />
                Viewers24 · Theatre &amp; Culture
              </p>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] xl:text-6xl font-extrabold leading-[1.08] tracking-tight">
                <span className="block text-shiny">Never Miss Your</span>
                <span className="block text-shiny-gold mt-1">Favourite Show Again</span>
              </h1>

              <div className="space-y-3 max-w-xl">
                <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-slate-500">
                  Theatre
                  <span className="mx-2 inline-block h-1 w-1 rounded-full bg-plum-500 align-middle" aria-hidden="true" />
                  Dance
                  <span className="mx-2 inline-block h-1 w-1 rounded-full bg-plum-500 align-middle" aria-hidden="true" />
                  Music
                  <span className="mx-2 inline-block h-1 w-1 rounded-full bg-plum-500 align-middle" aria-hidden="true" />
                  Drama
                  <span className="mx-2 inline-block h-1 w-1 rounded-full bg-plum-500 align-middle" aria-hidden="true" />
                  Literature
                </p>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Discover upcoming Marathi drama, orchestra, comedy, and cultural programs near you —
                  reserve your interest early, and never miss the curtain call.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href="#upcoming-events"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gold-btn px-6 py-3.5 text-sm font-bold text-white"
                >
                  <CalendarDays className="h-4 w-4" />
                  Explore Events
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#past-events"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-gold-500/25 bg-white/70 px-6 py-3.5 text-sm font-bold text-slate-800 shadow-sm backdrop-blur-sm hover:bg-white hover:border-gold-500/40 transition-colors"
                >
                  Past Events
                </a>
              </div>

              <dl className="grid grid-cols-3 gap-3 pt-2 max-w-lg">
                {[
                  { label: 'Theatre & Drama', value: '50+' },
                  { label: 'Cities Covered', value: '15+' },
                  { label: 'Event Genres', value: '12+' }
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-gold-500/15 bg-white/70 px-3 py-3.5 text-center shadow-sm backdrop-blur-sm"
                  >
                    <dt className="sr-only">{stat.label}</dt>
                    <dd className="text-xl font-extrabold text-gold-700 tabular-nums">{stat.value}</dd>
                    <p className="text-[10px] sm:text-xs font-semibold text-slate-500 mt-1 leading-tight">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative animate-fade-in lg:pl-4">
              <div
                className="absolute -inset-3 rounded-[1.75rem] bg-gradient-to-br from-gold-400/25 via-transparent to-plum-500/[0.08] blur-sm"
                aria-hidden="true"
              />
              <div className="relative glass-panel rounded-[1.5rem] p-6 sm:p-8 overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-300 via-gold-500 to-plum-500/65" />

                <div className="flex items-center justify-between gap-3 mb-5">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    Why join Viewers24?
                  </h2>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/30 bg-amber-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-900 shrink-0">
                    <Sparkles className="h-3 w-3 text-gold-600" />
                    Live
                  </span>
                </div>

                <ul className="space-y-3.5">
                  {BENEFITS.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-slate-600 leading-snug">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 text-gold-600 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="mt-6 rounded-2xl border border-gold-500/20 bg-gradient-to-br from-amber-50/80 to-white px-4 py-3.5">
                  {registeredUser ? (
                    <p className="text-sm text-slate-600">
                      You&apos;re in as{' '}
                      <strong className="text-slate-900">{registeredUser.name || 'a viewer'}</strong>.
                      Tap <span className="text-gold-700 font-semibold">I&apos;m Interested</span> on any show.
                    </p>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      <p className="text-sm text-slate-600 flex-1">
                        Register once to unlock one-click interest on every event.
                      </p>
                      <button
                        type="button"
                        onClick={() => openRegistration()}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold-btn px-4 py-2.5 text-xs font-bold text-white shrink-0"
                      >
                        Register free
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <UpcomingEvents
        preview
        limit={6}
        showHeader
        status="upcoming"
        viewAllHref="/events"
        onRegisterClick={openRegistration}
        registeredUser={registeredUser}
      />

      <UpcomingEvents
        preview
        limit={6}
        showHeader
        status="past"
        viewAllHref="/archives"
        onRegisterClick={openRegistration}
        registeredUser={registeredUser}
      />
    </main>
  );
};
