import { EVENTS_API_URL } from './config';

const getAuthHeaders = () => {
  const token = localStorage.getItem('admin_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const handleResponse = async (response) => {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(data?.message || 'Something went wrong on the server');
    error.status = response.status;
    error.errors = data?.errors || null;
    throw error;
  }

  return data;
};

export const fetchEventMetaApi = async () => {
  const response = await fetch(`${EVENTS_API_URL}/meta`);
  return handleResponse(response);
};

export const fetchEventsApi = async (filters = {}, { admin = false } = {}) => {
  const queryParams = new URLSearchParams();

  if (filters.page) queryParams.append('page', filters.page);
  if (filters.limit) queryParams.append('limit', filters.limit);
  if (filters.city) queryParams.append('city', filters.city);
  if (filters.genre) queryParams.append('genre', filters.genre);
  if (filters.search) queryParams.append('search', filters.search);
  if (filters.status) queryParams.append('status', filters.status);
  if (filters.upcoming !== undefined && filters.upcoming !== '' && !filters.status) {
    queryParams.append('upcoming', filters.upcoming);
  }

  const baseUrl = admin ? `${EVENTS_API_URL}/admin/list` : EVENTS_API_URL;
  const url = queryParams.toString() ? `${baseUrl}?${queryParams.toString()}` : baseUrl;

  const response = await fetch(url, {
    headers: {
      ...getAuthHeaders()
    }
  });

  return handleResponse(response);
};

export const fetchEventByIdApi = async (slugOrId) => {
  const response = await fetch(`${EVENTS_API_URL}/${encodeURIComponent(slugOrId)}`, {
    headers: {
      ...getAuthHeaders()
    }
  });

  return handleResponse(response);
};

export const createEventApi = async (formData) => {
  const response = await fetch(EVENTS_API_URL, {
    method: 'POST',
    headers: {
      ...getAuthHeaders()
    },
    body: formData
  });

  return handleResponse(response);
};

export const createArchiveEventApi = async (formData) => {
  const response = await fetch(`${EVENTS_API_URL}/archives`, {
    method: 'POST',
    headers: {
      ...getAuthHeaders()
    },
    body: formData
  });

  return handleResponse(response);
};

export const updateEventApi = async (id, formData) => {
  const response = await fetch(`${EVENTS_API_URL}/${id}`, {
    method: 'PUT',
    headers: {
      ...getAuthHeaders()
    },
    body: formData
  });

  return handleResponse(response);
};

export const updateArchiveEventApi = async (id, formData) => {
  const response = await fetch(`${EVENTS_API_URL}/archives/${id}`, {
    method: 'PUT',
    headers: {
      ...getAuthHeaders()
    },
    body: formData
  });

  return handleResponse(response);
};

export const deleteEventApi = async (id) => {
  const response = await fetch(`${EVENTS_API_URL}/${id}`, {
    method: 'DELETE',
    headers: {
      ...getAuthHeaders()
    }
  });

  return handleResponse(response);
};

export const fetchEventInterestedUsersApi = async (id, filters = {}) => {
  const queryParams = new URLSearchParams();

  if (filters.page) queryParams.append('page', filters.page);
  if (filters.limit) queryParams.append('limit', filters.limit);
  if (filters.search) queryParams.append('search', filters.search);

  const url = queryParams.toString()
    ? `${EVENTS_API_URL}/${id}/interested?${queryParams.toString()}`
    : `${EVENTS_API_URL}/${id}/interested`;

  const response = await fetch(url, {
    headers: {
      ...getAuthHeaders()
    }
  });

  return handleResponse(response);
};

export const markEventInterestApi = async (eventId, whatsappNumber) => {
  const response = await fetch(`${EVENTS_API_URL}/${eventId}/interested`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ whatsapp_number: whatsappNumber })
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(data?.message || 'Failed to mark interest');
    error.status = response.status;
    error.redirectToRegister = data?.redirectToRegister === true;
    throw error;
  }

  return data;
};

export const checkEventInterestApi = async (eventId, whatsappNumber) => {
  const query = new URLSearchParams({ whatsapp_number: whatsappNumber });
  const response = await fetch(`${EVENTS_API_URL}/${eventId}/interested/check?${query.toString()}`);
  return handleResponse(response);
};
