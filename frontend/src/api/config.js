// Centralized API Configuration
const DEFAULT_BASE_URL = import.meta.env.DEV ? '' : 'https://iis.net.in/viewers-24';
const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL || DEFAULT_BASE_URL;

// Clean trailing slash from base URL
export const BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');

export const SUBMISSIONS_API_URL = `${BASE_URL}/api/submissions`;
export const ADMIN_AUTH_API_URL = `${BASE_URL}/api/admin`;
export const EVENTS_API_URL = `${BASE_URL}/api/events`;
