import React from 'react';

export const PageBanner = ({ badge, title, description, children }) => (
  <section className="relative overflow-hidden pt-public-nav pb-6 sm:pb-8">
    <div className="absolute inset-0 -z-10 stage-wash" aria-hidden="true" />
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {badge && (
        <div className="flex items-center gap-3 mb-2">
          <span className="brand-rule" aria-hidden="true" />
          <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-gold-700">
            {badge}
          </span>
        </div>
      )}
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
        {title}
      </h1>
      {description && (
        <p className="mt-2 text-sm sm:text-base text-slate-600 leading-snug max-w-2xl">
          {description}
        </p>
      )}
      {children}
    </div>
  </section>
);
