import React from 'react';

export const SkeletonBlock = ({ className = '' }) => (
  <div className={`skeleton ${className}`} aria-hidden="true" />
);

export const EventCardSkeleton = ({ showAction = true }) => (
  <article className="glass-card rounded-2xl overflow-hidden flex flex-col h-full">
    <div className="relative aspect-[4/3] overflow-hidden">
      <SkeletonBlock className="absolute inset-0 rounded-none" />
      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 space-y-2">
        <SkeletonBlock className="h-3 w-28 rounded-full !bg-white/35" />
        <SkeletonBlock className="h-5 w-[85%] max-w-[220px] rounded-lg !bg-white/45" />
        <SkeletonBlock className="h-4 w-[55%] max-w-[140px] rounded-lg !bg-white/35" />
      </div>
    </div>
    {showAction && (
      <div className="p-4 pt-3 mt-auto">
        <SkeletonBlock className="h-11 w-full rounded-xl" />
      </div>
    )}
  </article>
);

export const EventGridSkeleton = ({
  count = 6,
  showAction = true,
  className = ''
}) => (
  <div
    className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6 ${className}`}
    role="status"
    aria-live="polite"
    aria-label="Loading events"
  >
    {Array.from({ length: count }).map((_, index) => (
      <EventCardSkeleton key={index} showAction={showAction} />
    ))}
    <span className="sr-only">Loading events…</span>
  </div>
);

export const SectionHeaderSkeleton = ({ align = 'left' }) => (
  <div
    className={`mb-10 sm:mb-12 space-y-3 ${align === 'center' ? 'mx-auto text-center max-w-2xl' : 'max-w-2xl'}`}
    aria-hidden="true"
  >
    <SkeletonBlock className={`h-7 w-36 rounded-full ${align === 'center' ? 'mx-auto' : ''}`} />
    <SkeletonBlock className={`h-9 sm:h-10 w-72 max-w-full rounded-xl ${align === 'center' ? 'mx-auto' : ''}`} />
    <SkeletonBlock className={`h-4 w-full max-w-md rounded-lg ${align === 'center' ? 'mx-auto' : ''}`} />
    <SkeletonBlock className={`h-4 w-[80%] max-w-sm rounded-lg ${align === 'center' ? 'mx-auto' : ''}`} />
  </div>
);

export const EventDetailSkeleton = () => (
  <main className="flex-1 pb-16 sm:pb-20 animate-fade-in" role="status" aria-label="Loading event details">
    <div className="relative h-[42vh] sm:h-[50vh] min-h-[280px] overflow-hidden">
      <SkeletonBlock className="absolute inset-0 rounded-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#fdfbf7] via-transparent to-transparent" />
      <div className="absolute inset-x-0 top-public-nav">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <SkeletonBlock className="h-10 w-32 rounded-full" />
        </div>
      </div>
    </div>

    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20 relative z-10">
      <article className="glass-panel rounded-3xl overflow-hidden border border-gold-500/20 shadow-xl">
        <div className="p-6 sm:p-8 lg:p-10 space-y-6">
          <div className="flex flex-wrap gap-2">
            <SkeletonBlock className="h-7 w-24 rounded-full" />
            <SkeletonBlock className="h-7 w-20 rounded-full" />
          </div>

          <div className="space-y-3">
            <SkeletonBlock className="h-9 sm:h-11 w-[85%] max-w-xl rounded-xl" />
            <SkeletonBlock className="h-9 sm:h-11 w-[60%] max-w-md rounded-xl" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <SkeletonBlock className="h-12 rounded-xl" />
            <SkeletonBlock className="h-12 rounded-xl" />
            <SkeletonBlock className="h-12 rounded-xl sm:col-span-2" />
          </div>

          <div className="space-y-3 pt-2">
            <SkeletonBlock className="h-6 w-40 rounded-lg" />
            <SkeletonBlock className="h-4 w-full rounded-lg" />
            <SkeletonBlock className="h-4 w-full rounded-lg" />
            <SkeletonBlock className="h-4 w-[88%] rounded-lg" />
            <SkeletonBlock className="h-4 w-[70%] rounded-lg" />
          </div>

          <div className="space-y-4 pt-2">
            <SkeletonBlock className="h-6 w-28 rounded-lg" />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[1, 2, 3].map((item) => (
                <div key={item} className="rounded-2xl border border-slate-100 overflow-hidden">
                  <SkeletonBlock className="aspect-square rounded-none" />
                  <div className="p-3">
                    <SkeletonBlock className="h-4 w-[75%] mx-auto rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <SkeletonBlock className="h-12 w-full max-w-md rounded-xl" />
        </div>
      </article>
    </div>
    <span className="sr-only">Loading event details…</span>
  </main>
);

export const ContactSectionSkeleton = () => (
  <section className="pb-16 sm:pb-20" role="status" aria-label="Loading contact section">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="rounded-2xl border border-slate-200 bg-white p-4 flex gap-4">
              <SkeletonBlock className="h-11 w-11 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2">
                <SkeletonBlock className="h-3 w-20 rounded-full" />
                <SkeletonBlock className="h-4 w-40 rounded-lg" />
                <SkeletonBlock className="h-4 w-32 rounded-lg" />
              </div>
            </div>
          ))}
        </div>

        <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-4">
          <SkeletonBlock className="h-7 w-40 rounded-lg" />
          <SkeletonBlock className="h-4 w-full rounded-lg" />
          <SkeletonBlock className="h-4 w-[85%] rounded-lg" />
          <SkeletonBlock className="h-12 w-full rounded-xl mt-4" />
          <SkeletonBlock className="h-12 w-full rounded-xl" />
        </div>
      </div>
    </div>
    <span className="sr-only">Loading contact details…</span>
  </section>
);
