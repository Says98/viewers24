import React from 'react';
import { SubmissionForm } from '../components/SubmissionForm';

export const UserFormPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fdfbf7] text-slate-900 selection:bg-gold-500 selection:text-white px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="w-full my-auto">
        <SubmissionForm />
      </div>
    </div>
  );
};
