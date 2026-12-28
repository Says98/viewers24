import React, { useEffect, useState } from 'react';
import { Phone, X } from 'lucide-react';
import { SubmissionForm } from '../SubmissionForm';
import logoImg from '../../assets/logo/logo.webp';
import { lookupSubmissionApi } from '../../api/submissionApi';
import { isUserRegistered } from '../../utils/userRegistrationStorage';
import { useToast } from '../../context/ToastContext';

const SESSION_KEY = 'viewers24_registration_dismissed';

const MODE_REGISTER = 'register';
const MODE_RESTORE = 'restore';

export const RegistrationModal = ({ isOpen, onClose, onSuccess, pendingEventTitle }) => {
  const toast = useToast();
  const [mode, setMode] = useState(MODE_REGISTER);
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [lookupError, setLookupError] = useState('');
  const [isLookingUp, setIsLookingUp] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;

    setMode(MODE_REGISTER);
    setWhatsappNumber('');
    setLookupError('');
    setIsLookingUp(false);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleClose = () => {
    sessionStorage.setItem(SESSION_KEY, 'true');
    onClose();
  };

  const handleSuccess = (submissionData, meta = {}) => {
    sessionStorage.setItem(SESSION_KEY, 'true');
    if (onSuccess) onSuccess(submissionData, meta);
    onClose();
  };

  const handleRestore = async (event) => {
    event.preventDefault();
    const trimmed = whatsappNumber.trim();

    if (!trimmed) {
      setLookupError('WhatsApp number is required');
      return;
    }
    if (!/^\+?[0-9]{10,15}$/.test(trimmed)) {
      setLookupError('Valid number required (10-15 digits, optional +)');
      return;
    }

    setLookupError('');
    setIsLookingUp(true);

    try {
      const response = await lookupSubmissionApi(trimmed);
      handleSuccess(response.data, { restored: true });
    } catch (error) {
      if (error.status === 404) {
        setLookupError(error.message || 'No registration found for this number.');
        toast.info('No account found — you can register as a new viewer.');
      } else if (error.errors?.whatsapp_number) {
        setLookupError(error.errors.whatsapp_number);
      } else {
        setLookupError(error.message || 'Could not look up your registration. Please try again.');
        toast.error(error.message || 'Lookup failed. Please try again.');
      }
    } finally {
      setIsLookingUp(false);
    }
  };

  const isRestore = mode === MODE_RESTORE;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
        onClick={handleClose}
        aria-label="Close registration form"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="registration-modal-title"
        className="relative w-full sm:max-w-2xl max-h-[100dvh] sm:max-h-[90vh] bg-white sm:rounded-2xl shadow-2xl flex flex-col animate-slide-up overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-300 via-gold-500 to-plum-500/70 z-10" />

        <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-slate-200 shrink-0 bg-white">
          <div className="flex items-center gap-3 min-w-0">
            <img src={logoImg} alt="Viewers24" className="h-8 w-auto shrink-0" />
            <div className="min-w-0">
              <h2 id="registration-modal-title" className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                {isRestore ? 'Welcome back' : 'Join Viewers24'}
              </h2>
              <p className="text-xs text-slate-500 hidden sm:block">
                {isRestore
                  ? 'Enter your WhatsApp to restore this browser'
                  : 'Register to get event updates'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="shrink-0 rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5">
          {pendingEventTitle && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              {isRestore
                ? (
                  <>
                    Restore your account to mark interest in <strong>{pendingEventTitle}</strong>.
                  </>
                )
                : (
                  <>
                    Register once to mark your interest in <strong>{pendingEventTitle}</strong> and future events.
                  </>
                )}
            </div>
          )}

          <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode(MODE_REGISTER)}
              className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-bold transition-colors ${
                !isRestore
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              New viewer
            </button>
            <button
              type="button"
              onClick={() => setMode(MODE_RESTORE)}
              className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-bold transition-colors ${
                isRestore
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Already registered
            </button>
          </div>

          {isRestore ? (
            <form onSubmit={handleRestore} className="space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">
                Used Viewers24 on another phone or browser? Enter the same WhatsApp number
                you registered with to unlock one-click interest on this device.
              </p>

              <div>
                <label
                  htmlFor="restore_whatsapp_number"
                  className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500"
                >
                  <Phone className="h-3.5 w-3.5" />
                  WhatsApp number <span className="text-rose-500">*</span>
                </label>
                <input
                  id="restore_whatsapp_number"
                  type="tel"
                  autoComplete="tel"
                  placeholder="e.g. +91 98230 12345"
                  value={whatsappNumber}
                  onChange={(e) => {
                    setWhatsappNumber(e.target.value);
                    if (lookupError) setLookupError('');
                  }}
                  className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors focus:ring-2 focus:ring-gold-500/30 ${
                    lookupError
                      ? 'border-rose-300 bg-rose-50'
                      : 'border-slate-200 bg-white focus:border-gold-500'
                  }`}
                />
                {lookupError && (
                  <p className="mt-1.5 text-xs font-semibold text-rose-600">{lookupError}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLookingUp}
                className="w-full rounded-xl bg-gold-btn px-6 py-3.5 text-sm font-bold text-white shadow-lg disabled:opacity-60"
              >
                {isLookingUp ? 'Looking up…' : 'Continue with WhatsApp'}
              </button>

              <p className="text-center text-xs text-slate-500">
                Don&apos;t have an account yet?{' '}
                <button
                  type="button"
                  onClick={() => setMode(MODE_REGISTER)}
                  className="font-bold text-gold-700 hover:underline"
                >
                  Register as a new viewer
                </button>
              </p>
            </form>
          ) : (
            <SubmissionForm embedded onSuccess={handleSuccess} />
          )}
        </div>

        <div className="shrink-0 px-5 sm:px-6 py-3 border-t border-slate-100 bg-slate-50 text-center">
          <button
            type="button"
            onClick={handleClose}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
          >
            Maybe later — I&apos;ll browse events first
          </button>
        </div>
      </div>
    </div>
  );
};

/** Auto-open only for guests who have not dismissed the prompt this session. */
export const shouldAutoOpenRegistration = () => {
  if (isUserRegistered()) return false;
  return !sessionStorage.getItem(SESSION_KEY);
};

export const clearRegistrationDismissed = () => sessionStorage.removeItem(SESSION_KEY);
