import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../Navbar';
import { AdminMenuBar } from './AdminMenuBar';

const pageTitles = {
  '/admin/submissions': {
    title: 'Submissions Dashboard',
    subtitle: 'View, search, filter, and export registered users.'
  },
  '/admin/whatsapp': {
    title: 'WhatsApp Evolution',
    subtitle: 'Manage instances, event message templates, and interested-user campaigns.'
  },
  '/admin/events': {
    title: 'Events CMS',
    subtitle: 'Create and manage upcoming events, artists, and pricing.'
  },
  '/admin/events/new': {
    title: 'Create New Event',
    subtitle: 'Publish a new upcoming event with artists and ticket details.'
  },
  '/admin/archives': {
    title: 'Archives CMS',
    subtitle: 'Add and manage past events shown on the public Archives page.'
  },
  '/admin/archives/new': {
    title: 'Add Archive Event',
    subtitle: 'Create a past event for the public Archives page.'
  }
};

const getPageMeta = (pathname) => {
  if (pathname.includes('/interested')) {
    return {
      title: 'Interested Users',
      subtitle: 'View people who marked interest in this event.'
    };
  }

  if (pathname.includes('/archives') && pathname.includes('/edit')) {
    return {
      title: 'Edit Archive Event',
      subtitle: 'Update archived event details, media, artists, and publishing status.'
    };
  }

  if (pathname.includes('/edit')) {
    return {
      title: 'Edit Event',
      subtitle: 'Update event details, media, artists, and publishing status.'
    };
  }

  return pageTitles[pathname] || {
    title: 'Admin Dashboard',
    subtitle: 'Manage your Viewers24 portal.'
  };
};

export const AdminLayout = () => {
  const { pathname } = useLocation();
  const { title, subtitle } = getPageMeta(pathname);

  return (
    <div className="min-h-screen flex flex-col bg-[#fdfbf7] text-slate-900 selection:bg-gold-500 selection:text-white">
      <Navbar mode="admin" />
      <AdminMenuBar />

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-8 pb-10">
        <div className="pb-6 border-b border-slate-200 mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{title}</h1>
          <p className="text-sm text-gold-700 font-semibold mt-1">{subtitle}</p>
        </div>

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
