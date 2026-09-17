const cloudinary = require('cloudinary').v2;

const connectCloudinary = async () => {
  try {
    const cloudinaryUrl = process.env.CLOUDINARY_URL ? process.env.CLOUDINARY_URL.trim() : null;
    const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUD_NAME || process.env.CLOUDINARY_NAME || process.env.CLOUDNARY_NAME || '').trim();
    const apiKey = (process.env.CLOUDINARY_API_KEY || process.env.API_KEY || process.env.CLOUDINARY_KEY || process.env.CLOUNDARY_API_KEY || '').trim();
    const apiSecret = (process.env.CLOUDINARY_API_SECRET || process.env.API_SECRET || process.env.CLOUDINARY_SECRET || process.env.CLOUNDARY_API_SECRET || '').trim();

    if (!cloudinaryUrl && (!cloudName || !apiKey || !apiSecret)) {
      console.log('⚠️ [Cloudinary] Credentials missing in .env (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET or CLOUDINARY_URL).');
      return null;
    }

    if (cloudinaryUrl) {
      cloudinary.config({
        cloudinary_url: cloudinaryUrl,
        secure: true,
      });
    } else {
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
        secure: true,
      });
    }

    // Verify Cloudinary connection with ping
    const pingResult = await cloudinary.api.ping();
    const activeCloud = cloudinary.config().cloud_name || cloudName || 'dkwit0ukw';
    if (pingResult && pingResult.status === 'ok') {
      console.log(`✅ [Cloudinary] Connected successfully to Cloud: "${activeCloud}" (Status: OK)`);
    } else {
      console.log(`✅ [Cloudinary] Configured for Cloud: "${activeCloud}"`);
    }

    return cloudinary;
  } catch (error) {
    console.error('❌ [Cloudinary] Connection failed:', error.message);
    return null;
  }
};

module.exports = { cloudinary, connectCloudinary };

