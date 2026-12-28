import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { ToastContainer } from './components/ToastContainer';
import { ScrollToTop } from './components/ScrollToTop';
import { HomePage } from './pages/HomePage';
import { EventsPage } from './pages/EventsPage';
import { ArchivesPage } from './pages/ArchivesPage';
import { ContactPage } from './pages/ContactPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { PublicLayout } from './layouts/PublicLayout';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminSubmissionsPage } from './pages/admin/AdminSubmissionsPage';
import { AdminEventsPage } from './pages/admin/AdminEventsPage';
import { AdminEventFormPage } from './pages/admin/AdminEventFormPage';
import { AdminEventInterestedPage } from './pages/admin/AdminEventInterestedPage';
import { AdminWhatsAppPage } from './pages/admin/AdminWhatsAppPage';

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/archives" element={<ArchivesPage />} />
              <Route path="/events/:id" element={<EventDetailPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Route>
            <Route path="/admin/login" element={<AdminLoginPage />} />

            <Route
              path="/admin"
              element={(
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              )}
            >
              <Route index element={<Navigate to="submissions" replace />} />
              <Route path="submissions" element={<AdminSubmissionsPage />} />
              <Route path="whatsapp" element={<AdminWhatsAppPage />} />
              <Route path="events" element={<AdminEventsPage cms="events" />} />
              <Route path="events/:id/interested" element={<AdminEventInterestedPage />} />
              <Route path="events/new" element={<AdminEventFormPage cms="events" />} />
              <Route path="events/:id/edit" element={<AdminEventFormPage cms="events" />} />
              <Route path="archives" element={<AdminEventsPage cms="archives" />} />
              <Route path="archives/:id/interested" element={<AdminEventInterestedPage />} />
              <Route path="archives/new" element={<AdminEventFormPage cms="archives" />} />
              <Route path="archives/:id/edit" element={<AdminEventFormPage cms="archives" />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          <ToastContainer />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
