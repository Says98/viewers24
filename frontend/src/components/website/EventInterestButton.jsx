import React from 'react';
import { Check, Heart, Loader2, Sparkles } from 'lucide-react';

export const EventInterestButton = ({
  isInterested,
  isSubmitting,
  onClick,
  className = '',
  size = 'md'
}) => {
  const sizeClasses = size === 'lg'
    ? 'px-6 py-3.5 text-sm'
    : 'px-4 py-2.5 text-xs sm:text-sm';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isSubmitting || isInterested}
      className={`group/btn relative w-full overflow-hidden rounded-xl font-bold shadow-md transition-all disabled:cursor-not-allowed ${sizeClasses} ${
        isInterested
          ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'bg-gold-btn text-white hover:shadow-lg hover:brightness-105 disabled:opacity-80'
      } ${className}`}
    >
      {!isInterested && !isSubmitting && (
        <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover/btn:translate-x-full" />
      )}
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : isInterested ? (
          <>
            <Check className="h-4 w-4" />
            Interested
          </>
        ) : (
          <>
            <Heart className="h-4 w-4 transition-transform group-hover/btn:scale-110" />
            I&apos;m Interested
            <Sparkles className="h-3.5 w-3.5 opacity-80" />
          </>
        )}
      </span>
    </button>
  );
};
