import { SUBMISSIONS_API_URL } from './config';

/**
 * Get authorization header helper
 */
const getAuthHeaders = () => {
  const token = localStorage.getItem('admin_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

/**
 * Handle API responses with robust error handling
 */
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

/**
 * Submit user form (Public Route)
 * Upserts by WhatsApp — existing numbers return alreadyRegistered: true
 */
export const submitFormApi = async (formData) => {
  const response = await fetch(SUBMISSIONS_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(formData)
  });

  return handleResponse(response);
};

/**
 * Restore an existing registration by WhatsApp (Public Route)
 * Used when opening the site from a different browser/device.
 */
export const lookupSubmissionApi = async (whatsappNumber) => {
  const response = await fetch(`${SUBMISSIONS_API_URL}/lookup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ whatsapp_number: whatsappNumber })
  });

  return handleResponse(response);
};

/**
 * Fetch list of submissions with filters (Protected Admin Route)
 */
export const fetchSubmissionsApi = async (filters = {}) => {
  const queryParams = new URLSearchParams();

  if (filters.minAge !== undefined && filters.minAge !== '') {
    queryParams.append('minAge', filters.minAge);
  }
  if (filters.maxAge !== undefined && filters.maxAge !== '') {
    queryParams.append('maxAge', filters.maxAge);
  }
  if (filters.search) {
    queryParams.append('search', filters.search);
  }

  const interestValues = Array.isArray(filters.interests)
    ? filters.interests
    : filters.interest
      ? [filters.interest]
      : [];
  interestValues
    .map((item) => String(item).trim())
    .filter(Boolean)
    .forEach((item) => queryParams.append('interest', item));

  const referralValues = Array.isArray(filters.referralSources)
    ? filters.referralSources
    : filters.referral_source
      ? [filters.referral_source]
      : [];
  referralValues
    .map((item) => String(item).trim())
    .filter(Boolean)
    .forEach((item) => queryParams.append('referral_source', item));

  const whoAreYouValues = Array.isArray(filters.whoAreYou)
    ? filters.whoAreYou
    : filters.who_are_you
      ? [filters.who_are_you]
      : [];
  whoAreYouValues
    .map((item) => String(item).trim())
    .filter(Boolean)
    .forEach((item) => queryParams.append('who_are_you', item));

  if (filters.sortBy) {
    queryParams.append('sortBy', filters.sortBy);
  }
  if (filters.order) {
    queryParams.append('order', filters.order);
  }
  if (filters.page !== undefined && filters.page !== '') {
    queryParams.append('page', filters.page);
  }
  if (filters.limit !== undefined && filters.limit !== '') {
    queryParams.append('limit', filters.limit);
  }

  const url = queryParams.toString() ? `${SUBMISSIONS_API_URL}?${queryParams.toString()}` : SUBMISSIONS_API_URL;

  const response = await fetch(url, {
    headers: {
      ...getAuthHeaders()
    }
  });

  return handleResponse(response);
};

/**
 * Fetch aggregated statistics (Protected Admin Route)
 */
export const fetchStatsApi = async () => {
  const response = await fetch(`${SUBMISSIONS_API_URL}/stats`, {
    headers: {
      ...getAuthHeaders()
    }
  });

  return handleResponse(response);
};

/**
 * Delete a submission by ID (Protected Admin Route)
 */
export const deleteSubmissionApi = async (id) => {
  const response = await fetch(`${SUBMISSIONS_API_URL}/${id}`, {
    method: 'DELETE',
    headers: {
      ...getAuthHeaders()
    }
  });

  return handleResponse(response);
};
