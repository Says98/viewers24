import { markEventInterestApi } from '../api/eventApi';
import {
  clearRegisteredUser,
  getRegisteredUser,
  saveRegisteredUser
} from './userRegistrationStorage';

export const persistRegistrationFromSubmission = (submissionData) => {
  if (!submissionData) return null;

  return saveRegisteredUser({
    submissionId: submissionData.id,
    whatsappNumber: submissionData.whatsapp_number,
    name: submissionData.name
  });
};

export const markInterestForStoredUser = async (eventId) => {
  const user = getRegisteredUser();
  if (!user) {
    const error = new Error('Registration required');
    error.code = 'REGISTRATION_REQUIRED';
    throw error;
  }

  try {
    const response = await markEventInterestApi(eventId, user.whatsappNumber);
    return response;
  } catch (error) {
    if (error.status === 403) {
      clearRegisteredUser();
      const registrationError = new Error(error.message || 'Please register to show interest.');
      registrationError.code = 'REGISTRATION_REQUIRED';
      throw registrationError;
    }
    throw error;
  }
};

export const markInterestAfterRegistration = async (eventId, submissionData) => {
  const savedUser = persistRegistrationFromSubmission(submissionData);
  if (!savedUser) {
    throw new Error('Failed to save registration locally. Please try again.');
  }

  return markEventInterestApi(eventId, savedUser.whatsappNumber);
};