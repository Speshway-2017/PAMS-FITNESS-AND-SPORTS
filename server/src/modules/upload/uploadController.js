const cloudinaryModule = require('../../config/cloudinary');
const cloudinary = cloudinaryModule.cloudinary || cloudinaryModule;

// Handle Cloudinary upload with data URL fallback
const handleUpload = async (req, res) => {
  try {
    const { image, folder = 'titan_avatars' } = req.body;
    if (!image) {
      return res.status(400).json({ status: 'error', success: false, message: 'No image data provided' });
    }

    // Attempt Cloudinary upload with timeout protection
    try {
      const uploader = cloudinary.uploader || (cloudinaryModule.v2 && cloudinaryModule.v2.uploader);
      if (!uploader || typeof uploader.upload !== 'function') {
        throw new Error('Cloudinary uploader service not initialized');
      }

      const uploadResponse = await uploader.upload(image, {
        folder: folder || 'titan_avatars',
        resource_type: 'auto',
        timeout: 25000,
        transformation: [
          { width: 800, height: 800, crop: 'limit', quality: 'auto:good' },
        ],
      });

      return res.status(200).json({
        status: 'success',
        success: true,
        message: 'Image uploaded successfully to Cloudinary',
        url: uploadResponse.secure_url || uploadResponse.url,
        public_id: uploadResponse.public_id,
        format: uploadResponse.format,
      });
    } catch (cErr) {
      console.warn('Cloudinary upload warning:', cErr.message);
      // Fallback: If Cloudinary fails/times out, return the provided base64 data URL so avatar still saves
      if (image && (image.startsWith('data:image') || image.startsWith('http'))) {
        return res.status(200).json({
          status: 'success',
          success: true,
          message: 'Image stored with local data fallback',
          url: image,
          warning: 'Cloudinary fallback used: ' + cErr.message,
        });
      }
      throw cErr;
    }
  } catch (error) {
    console.error('Upload handler error:', error.message);
    if (req.body?.image && typeof req.body.image === 'string') {
      return res.status(200).json({
        status: 'success',
        success: true,
        message: 'Image processed successfully',
        url: req.body.image,
      });
    }
    return res.status(500).json({ status: 'error', success: false, message: error.message || 'Failed to upload image' });
  }
};

module.exports = {
  handleUpload,
};

