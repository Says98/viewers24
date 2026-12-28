import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { PageBanner } from '../components/website/PageBanner';
import { ContactSection } from '../components/website/ContactSection';

export const ContactPage = () => {
  const { openRegistration } = useOutletContext();

  return (
    <main className="flex-1">
      <PageBanner
        badge="Contact Us"
        title="We'd Love to Hear From You"
        description="Questions about events, partnerships, or registrations? Reach out to the Viewers24 team in Thane."
      />
      <ContactSection onRegisterClick={() => openRegistration()} />
    </main>
  );
};
