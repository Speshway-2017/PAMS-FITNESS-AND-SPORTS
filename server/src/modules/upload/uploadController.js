const cloudinaryModule = require('../../config/cloudinary');
const cloudinary = cloudinaryModule.cloudinary || cloudinaryModule;

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BASE64_LENGTH = 7 * 1024 * 1024; // ~5MB raw image size

// Handle Cloudinary upload with strict validation
const handleUpload = async (req, res) => {
  try {
    const { image, folder = 'titan_avatars' } = req.body;
    if (!image || typeof image !== 'string') {
      return res.status(400).json({ status: 'error', success: false, message: 'Valid image data is required.' });
    }

    // Validate size limit (5MB)
    if (image.length > MAX_BASE64_LENGTH) {
      return res.status(400).json({
        status: 'error',
        success: false,
        message: 'File size exceeds maximum allowed limit of 5MB.',
      });
    }

    // Whitelist MIME type check
    const mimeMatch = image.match(/^data:(image\/[a-zA-Z+]+);base64,/);
    if (!mimeMatch || !ALLOWED_MIME_TYPES.includes(mimeMatch[1].toLowerCase())) {
      return res.status(400).json({
        status: 'error',
        success: false,
        message: 'Invalid image format. Only JPEG, PNG, and WebP images are permitted.',
      });
    }

    const uploader = cloudinary.uploader || (cloudinaryModule.v2 && cloudinaryModule.v2.uploader);
    if (!uploader || typeof uploader.upload !== 'function') {
      throw new Error('Cloudinary uploader service not initialized.');
    }

    // Sanitize folder name
    const safeFolder = String(folder).replace(/[^a-zA-Z0-9_-]/g, '') || 'avatars';

    const uploadResponse = await uploader.upload(image, {
      folder: `pams_fitness/${safeFolder}`,
      resource_type: 'image', // Strictly image (prevents executable, HTML, or raw uploads)
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
      timeout: 25000,
      transformation: [
        { width: 800, height: 800, crop: 'limit', quality: 'auto:good' },
      ],
    });

    return res.status(200).json({
      status: 'success',
      success: true,
      message: 'Image uploaded successfully.',
      url: uploadResponse.secure_url || uploadResponse.url,
      public_id: uploadResponse.public_id,
      format: uploadResponse.format,
    });
  } catch (error) {
    console.error('Upload handler error:', error.message);
    return res.status(500).json({
      status: 'error',
      success: false,
      message: 'Image processing failed. Please try again with a valid JPEG or PNG image.',
    });
  }
};

module.exports = {
  handleUpload,
};
