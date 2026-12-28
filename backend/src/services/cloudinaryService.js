const { cloudinary, assertCloudinaryConfigured } = require('../config/cloudinary');

const THUMBNAIL_FOLDER = process.env.CLOUDINARY_THUMBNAIL_FOLDER || 'viewer24/events/thumbnails';
const ARTIST_FOLDER = process.env.CLOUDINARY_ARTIST_FOLDER || 'viewer24/events/artists';

const uploadWebpImage = async (buffer, { folder, tag }) => {
  assertCloudinaryConfigured();

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        format: 'webp',
        tags: ['viewer24', tag],
        unique_filename: true,
        overwrite: false,
        invalidate: true
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id
        });
      }
    );

    uploadStream.end(buffer);
  });
};

const uploadEventThumbnail = (buffer) => uploadWebpImage(buffer, {
  folder: THUMBNAIL_FOLDER,
  tag: 'event-thumbnail'
});

const uploadArtistImage = (buffer) => uploadWebpImage(buffer, {
  folder: ARTIST_FOLDER,
  tag: 'event-artist'
});

const uploadWhatsAppImage = (buffer) => uploadWebpImage(buffer, {
  folder: 'viewer24/whatsapp/campaigns',
  tag: 'whatsapp-campaign'
});

const uploadWhatsAppDocument = (buffer, fileName) => {
  assertCloudinaryConfigured();

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'viewer24/whatsapp/documents',
        resource_type: 'raw',
        filename_override: fileName,
        use_filename: true,
        unique_filename: true,
        overwrite: false,
        tags: ['viewer24', 'whatsapp-campaign-document']
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        resolve({
          url: result.secure_url,
          fileName
        });
      }
    );

    uploadStream.end(buffer);
  });
};

const deleteImageByPublicId = async (publicId) => {
  if (!publicId) return;

  assertCloudinaryConfigured();

  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
      invalidate: true
    });
  } catch (error) {
    console.error(`Failed to delete Cloudinary image (${publicId}):`, error.message);
  }
};

const deleteManyImages = async (publicIds = []) => {
  const uniqueIds = [...new Set(publicIds.filter(Boolean))];
  await Promise.all(uniqueIds.map((publicId) => deleteImageByPublicId(publicId)));
};

const rollbackUploads = async (uploads = []) => {
  await deleteManyImages(uploads.map((upload) => upload.publicId));
};

module.exports = {
  uploadEventThumbnail,
  uploadArtistImage,
  uploadWhatsAppImage,
  uploadWhatsAppDocument,
  deleteImageByPublicId,
  deleteManyImages,
  rollbackUploads
};
