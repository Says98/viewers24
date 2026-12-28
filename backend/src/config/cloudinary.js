const cloudinary = require('cloudinary').v2;
const dotenv = require('dotenv');

dotenv.config();

const REQUIRED_ENV_VARS = [
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET'
];

const getMissingCloudinaryEnvVars = () => REQUIRED_ENV_VARS.filter((key) => !process.env[key]);

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

const assertCloudinaryConfigured = () => {
  const missing = getMissingCloudinaryEnvVars();
  if (missing.length > 0) {
    const error = new Error(`Cloudinary is not configured. Missing: ${missing.join(', ')}`);
    error.statusCode = 500;
    throw error;
  }
};

module.exports = {
  cloudinary,
  assertCloudinaryConfigured,
  getMissingCloudinaryEnvVars
};
