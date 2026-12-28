import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Users, CalendarDays, Archive, PlusCircle, MessageCircle } from 'lucide-react';

const navItems = [
  {
    to: '/admin/submissions',
    label: 'Submissions',
    description: 'Registrations & filters',
    icon: Users
  },
  {
    to: '/admin/whatsapp',
    label: 'WhatsApp',
    description: 'Evolution campaigns',
    icon: MessageCircle
  },
  {
    to: '/admin/events',
    label: 'Events CMS',
    description: 'Upcoming events',
    icon: CalendarDays,
    match: (pathname) => pathname.startsWith('/admin/events')
  },
  {
    to: '/admin/archives',
    label: 'Archives CMS',
    description: 'Past events archive',
    icon: Archive,
    match: (pathname) => pathname.startsWith('/admin/archives')
  }
];

const MenuLink = ({ to, label, description, icon: Icon, isActive }) => (
  <NavLink
    to={to}
    className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition-all border min-w-[180px] ${
      isActive
        ? 'bg-gradient-to-r from-amber-50 to-white border-gold-500/40 shadow-sm'
        : 'bg-white/80 border-transparent hover:border-slate-200 hover:bg-white'
    }`}
  >
    <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
      isActive ? 'bg-gold-btn text-white' : 'bg-slate-100 text-slate-600'
    }`}>
      <Icon className="h-4 w-4" />
    </span>
    <span>
      <span className="block text-sm font-bold text-slate-900">{label}</span>
      <span className="block text-[11px] text-slate-500 mt-0.5">{description}</span>
    </span>
  </NavLink>
);

export const AdminMenuBar = () => {
  const { pathname } = useLocation();

  return (
    <div className="border-b border-slate-200 bg-white/70 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 min-w-0">
            <div className="shrink-0 px-1">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Admin Menu</p>
              <p className="text-sm font-bold text-slate-900 mt-0.5">Manage your portal</p>
            </div>

            <nav className="flex flex-wrap items-stretch gap-2">
              {navItems.map((item) => {
                const isActive = item.match
                  ? item.match(pathname)
                  : pathname.startsWith(item.to);

                return (
                  <MenuLink
                    key={item.to}
                    to={item.to}
                    label={item.label}
                    description={item.description}
                    icon={item.icon}
                    isActive={isActive}
                  />
                );
              })}
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <NavLink
              to="/admin/events/new"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold-btn px-4 py-2.5 text-xs font-bold text-white shadow-md transition-transform active:scale-[0.98]"
            >
              <PlusCircle className="h-4 w-4" />
              Create Event
            </NavLink>
            <NavLink
              to="/admin/archives/new"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Archive className="h-4 w-4" />
              Add Archive Event
            </NavLink>
          </div>
        </div>
      </div>
    </div>
  );
};
