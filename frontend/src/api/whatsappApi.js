import { BASE_URL } from './config';

const API_URL = `${BASE_URL}/api/whatsapp`;

const getAuthHeaders = () => {
  const token = localStorage.getItem('admin_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const request = async (path, options = {}) => {
  const isFormData = options.body instanceof FormData;
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(!isFormData && options.body ? { 'Content-Type': 'application/json' } : {}),
      ...getAuthHeaders(),
      ...options.headers
    }
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.message || 'WhatsApp request failed.');
    error.status = response.status;
    throw error;
  }
  return data;
};

export const fetchWhatsappInstances = () => request('/instances');
export const createWhatsappInstance = (instanceName) =>
  request('/instances', { method: 'POST', body: JSON.stringify({ instanceName }) });
export const refreshWhatsappQr = (id) =>
  request(`/instances/${id}/qr`, { method: 'POST' });
export const pollWhatsappStatus = (id) => request(`/instances/${id}/status`);
export const disconnectWhatsappInstance = (id) =>
  request(`/instances/${id}/disconnect`, { method: 'POST' });
export const deleteWhatsappInstance = (id) =>
  request(`/instances/${id}`, { method: 'DELETE' });
export const fetchWhatsappEvents = () => request('/events');
export const fetchWhatsappAudience = (eventId) => request(`/events/${eventId}/audience`);
export const fetchWhatsappTemplates = () => request('/templates');
export const saveWhatsappTemplate = (template, id) =>
  request(id ? `/templates/${id}` : '/templates', {
    method: id ? 'PUT' : 'POST',
    body: JSON.stringify(template)
  });
export const deleteWhatsappTemplate = (id) =>
  request(`/templates/${id}`, { method: 'DELETE' });
export const uploadWhatsappImage = (file) => {
  const formData = new FormData();
  formData.append('image', file);
  return request('/media', { method: 'POST', body: formData });
};
export const uploadWhatsappDocument = (file) => {
  const formData = new FormData();
  formData.append('document', file);
  return request('/documents', { method: 'POST', body: formData });
};
export const previewWhatsappRecipients = (file) => {
  const formData = new FormData();
  formData.append('contacts', file);
  return request('/recipients/preview', { method: 'POST', body: formData });
};
export const createWhatsappCampaign = (campaign) =>
  request('/campaigns', { method: 'POST', body: JSON.stringify(campaign) });
export const fetchWhatsappCampaigns = () => request('/campaigns');
export const fetchWhatsappCampaign = (id) => request(`/campaigns/${id}`);
