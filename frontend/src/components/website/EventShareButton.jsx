import React, { useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { shareEvent } from '../../utils/eventDisplay';

export const EventShareButton = ({
  event,
  className = '',
  size = 'md',
  variant = 'outline'
}) => {
  const toast = useToast();
  const [justCopied, setJustCopied] = useState(false);

  const sizeClasses = size === 'lg'
    ? 'px-5 py-3.5 text-sm'
    : size === 'icon'
      ? 'h-10 w-10 p-0'
      : 'px-4 py-2.5 text-xs sm:text-sm';

  const variantClasses = variant === 'overlay'
    ? 'bg-black/35 text-white ring-1 ring-white/25 backdrop-blur-md hover:bg-black/50'
    : variant === 'solid'
      ? 'border border-gold-500/25 bg-white text-slate-700 hover:border-gold-500/45 hover:bg-amber-50/60'
      : 'border border-gold-500/20 bg-white text-slate-700 hover:border-gold-500/40 hover:bg-amber-50/50';

  const handleShare = async (clickEvent) => {
    clickEvent.preventDefault();
    clickEvent.stopPropagation();

    try {
      const result = await shareEvent(event);

      if (result.method === 'cancelled') return;

      if (result.method === 'clipboard' || result.method === 'fallback') {
        setJustCopied(true);
        window.setTimeout(() => setJustCopied(false), 2000);
        toast.success('Event link copied to clipboard');
      }
    } catch {
      toast.error('Could not share this event. Please try again.');
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label={`Share ${event?.title || 'event'}`}
      title="Share event"
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-bold transition-colors ${sizeClasses} ${variantClasses} ${className}`}
    >
      {justCopied ? (
        <Check className="h-4 w-4 text-emerald-600" />
      ) : (
        <Share2 className="h-4 w-4" />
      )}
      {size !== 'icon' && (
        <span>{justCopied ? 'Copied' : 'Share'}</span>
      )}
    </button>
  );
};
