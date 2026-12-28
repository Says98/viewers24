const STORAGE_KEY = 'viewers24_registered_user';

export const normalizeWhatsappNumber = (value) => {
  if (value == null) return '';
  return String(value).trim().replace(/\s+/g, '');
};

const isValidStoredUser = (data) => (
  data &&
  typeof data === 'object' &&
  Number.isInteger(Number(data.submissionId)) &&
  Number(data.submissionId) > 0 &&
  normalizeWhatsappNumber(data.whatsappNumber).length >= 10
);

export const saveRegisteredUser = ({ submissionId, whatsappNumber, name }) => {
  const normalizedWhatsapp = normalizeWhatsappNumber(whatsappNumber);
  const id = Number(submissionId);

  if (!normalizedWhatsapp || !Number.isInteger(id) || id <= 0) {
    return null;
  }

  const payload = {
    submissionId: id,
    whatsappNumber: normalizedWhatsapp,
    name: name ? String(name).trim() : '',
    registeredAt: new Date().toISOString()
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return payload;
  } catch {
    return null;
  }
};

export const getRegisteredUser = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!isValidStoredUser(parsed)) {
      clearRegisteredUser();
      return null;
    }

    return {
      submissionId: Number(parsed.submissionId),
      whatsappNumber: normalizeWhatsappNumber(parsed.whatsappNumber),
      name: parsed.name ? String(parsed.name).trim() : '',
      registeredAt: parsed.registeredAt || null
    };
  } catch {
    clearRegisteredUser();
    return null;
  }
};

export const clearRegisteredUser = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
};

export const isUserRegistered = () => Boolean(getRegisteredUser());
