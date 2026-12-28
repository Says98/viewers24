import React, { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { PublicNavbar } from '../components/website/PublicNavbar';
import { Footer } from '../components/website/Footer';
import { RegistrationModal, shouldAutoOpenRegistration } from '../components/website/RegistrationModal';
import { useToast } from '../context/ToastContext';
import {
  markInterestAfterRegistration,
  persistRegistrationFromSubmission
} from '../utils/eventInterest';
import {
  clearRegisteredUser,
  getRegisteredUser
} from '../utils/userRegistrationStorage';

export const PublicLayout = () => {
  const toast = useToast();
  const { pathname } = useLocation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pendingInterestEvent, setPendingInterestEvent] = useState(null);
  const [registeredUser, setRegisteredUser] = useState(() => getRegisteredUser());

  const openRegistration = useCallback((event = null) => {
    setPendingInterestEvent(event);
    setIsModalOpen(true);
  }, []);

  const closeRegistration = useCallback(() => {
    setIsModalOpen(false);
    setPendingInterestEvent(null);
  }, []);

  const handleClearRegistration = useCallback(() => {
    clearRegisteredUser();
    setRegisteredUser(null);
    toast.success('Registration cleared from this browser.');
  }, [toast]);

  useEffect(() => {
    if (pathname !== '/') return undefined;
    // Already registered users should never see the auto-prompt
    if (registeredUser || getRegisteredUser()) return undefined;
    if (!shouldAutoOpenRegistration()) return undefined;

    const timer = setTimeout(() => {
      // Re-check in case registration completed during the delay
      if (getRegisteredUser()) return;
      setIsModalOpen(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, [pathname, registeredUser]);

  const handleRegistrationSuccess = async (submissionData, meta = {}) => {
    const savedUser = persistRegistrationFromSubmission(submissionData);

    if (!savedUser) {
      toast.error('Registration saved, but local session could not be stored. Please register again next time.');
      closeRegistration();
      return;
    }

    setRegisteredUser(savedUser);

    if (meta.restored) {
      toast.success(`Welcome back, ${savedUser.name || 'viewer'}! Session restored on this browser.`);
    } else if (meta.alreadyRegistered) {
      toast.success(`Welcome back, ${savedUser.name || 'viewer'}! You were already registered.`);
    } else {
      toast.success(`Welcome, ${savedUser.name || 'to Viewers24'}! You are now registered.`);
    }

    if (pendingInterestEvent) {
      try {
        const interestResponse = await markInterestAfterRegistration(
          pendingInterestEvent.id,
          submissionData
        );

        if (interestResponse.alreadyInterested) {
          toast.success(`You are already interested in "${pendingInterestEvent.title}".`);
        } else {
          toast.success(`Your interest in "${pendingInterestEvent.title}" has been recorded!`);
        }
      } catch (error) {
        toast.error(error.message || 'Registered successfully, but could not mark event interest.');
      }
    }

    closeRegistration();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fdfbf7] text-slate-900 selection:bg-gold-500 selection:text-white">
      <PublicNavbar
        onRegisterClick={() => openRegistration()}
        registeredUser={registeredUser}
        onClearRegistration={handleClearRegistration}
      />

      <Outlet
        context={{
          registeredUser,
          openRegistration,
          onClearRegistration: handleClearRegistration
        }}
      />

      <Footer />

      <RegistrationModal
        isOpen={isModalOpen}
        onClose={closeRegistration}
        onSuccess={handleRegistrationSuccess}
        pendingEventTitle={pendingInterestEvent?.title}
      />
    </div>
  );
};
