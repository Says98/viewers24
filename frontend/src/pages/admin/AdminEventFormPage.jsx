import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import {
  createArchiveEventApi,
  createEventApi,
  fetchEventByIdApi,
  fetchEventMetaApi,
  updateArchiveEventApi,
  updateEventApi
} from '../../api/eventApi';
import { EventForm } from '../../components/events/EventForm';

export const AdminEventFormPage = ({ cms = 'events' }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const isEdit = Boolean(id);
  const isArchive = cms === 'archives' || location.pathname.includes('/archives');
  const variant = isArchive ? 'archives' : 'events';
  const listPath = isArchive ? '/admin/archives' : '/admin/events';

  const [meta, setMeta] = useState({ genres: [], cities: [] });
  const [initialData, setInitialData] = useState(null);
  const [isLoading, setIsLoading] = useState(isEdit);

  useEffect(() => {
    const loadMeta = async () => {
      try {
        const response = await fetchEventMetaApi();
        setMeta(response.data);
      } catch (error) {
        toast.error(error.message || 'Failed to load form options');
      }
    };

    loadMeta();
  }, [toast]);

  useEffect(() => {
    if (!isEdit) return;

    const loadEvent = async () => {
      setIsLoading(true);
      try {
        const response = await fetchEventByIdApi(id);
        setInitialData(response.data);
      } catch (error) {
        toast.error(error.message || 'Failed to load event');
        navigate(listPath);
      } finally {
        setIsLoading(false);
      }
    };

    loadEvent();
  }, [id, isEdit, navigate, toast, listPath]);

  const handleSubmit = async (formData) => {
    if (isEdit) {
      if (isArchive) {
        await updateArchiveEventApi(id, formData);
        toast.success('Archive event updated successfully');
      } else {
        await updateEventApi(id, formData);
        toast.success('Event updated successfully');
      }
    } else if (isArchive) {
      await createArchiveEventApi(formData);
      toast.success('Archive event created successfully');
    } else {
      await createEventApi(formData);
      toast.success('Event created successfully');
    }

    navigate(listPath);
  };

  if (isLoading) {
    return (
      <div className="glass-panel rounded-2xl p-10 text-center">
        <div className="mx-auto h-10 w-10 rounded-full border-4 border-gold-500/30 border-t-gold-500 animate-spin" />
        <p className="mt-4 text-sm font-semibold text-slate-500">Loading event details...</p>
      </div>
    );
  }

  return (
    <EventForm
      mode={isEdit ? 'edit' : 'create'}
      variant={variant}
      initialData={initialData}
      meta={meta}
      onSubmit={handleSubmit}
    />
  );
};
