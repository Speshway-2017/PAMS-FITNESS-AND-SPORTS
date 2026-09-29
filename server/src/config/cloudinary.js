const cloudinary = require('cloudinary').v2;

// Auto-configure immediately if environment variables are already loaded
const initCloudinaryConfig = () => {
  const cloudinaryUrl = process.env.CLOUDINARY_URL ? process.env.CLOUDINARY_URL.trim() : null;
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUD_NAME || process.env.CLOUDINARY_NAME || process.env.CLOUDNARY_NAME || '').trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || process.env.API_KEY || process.env.CLOUDINARY_KEY || process.env.CLOUNDARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || process.env.API_SECRET || process.env.CLOUDINARY_SECRET || process.env.CLOUNDARY_API_SECRET || '').trim();

  if (cloudinaryUrl) {
    cloudinary.config({
      cloudinary_url: cloudinaryUrl,
      secure: true,
      timeout: 25000,
    });
    return true;
  } else if (cloudName && apiKey && apiSecret) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
      timeout: 25000,
    });
    return true;
  }
  return false;
};

// Run initial configuration
initCloudinaryConfig();

const connectCloudinary = async () => {
  try {
    const configured = initCloudinaryConfig();
    const cloudName = cloudinary.config().cloud_name || process.env.CLOUDINARY_CLOUD_NAME || 'dkwit0ukw';

    if (!configured) {
      console.log('⚠️ [Cloudinary] Credentials missing in .env (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET or CLOUDINARY_URL).');
      return null;
    }

    // Verify Cloudinary connection with ping (with timeout protection)
    try {
      const pingPromise = cloudinary.api.ping();
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Cloudinary ping timeout')), 5000)
      );
      const pingResult = await Promise.race([pingPromise, timeoutPromise]);
      if (pingResult && pingResult.status === 'ok') {
        console.log(`✅ [Cloudinary] Connected successfully to Cloud: "${cloudName}" (Status: OK)`);
      } else {
        console.log(`✅ [Cloudinary] Configured for Cloud: "${cloudName}"`);
      }
    } catch (pingErr) {
      console.log(`✅ [Cloudinary] Configured for Cloud: "${cloudName}" (Ping notice: ${pingErr.message})`);
    }

    return cloudinary;
  } catch (error) {
    console.error('❌ [Cloudinary] Connection failed:', error.message);
    return null;
  }
};

// Attach helper functions so both `const cloudinary = require(...)` and `const { cloudinary } = require(...)` work
cloudinary.cloudinary = cloudinary;
cloudinary.connectCloudinary = connectCloudinary;

module.exports = cloudinary;
module.exports.cloudinary = cloudinary;
module.exports.connectCloudinary = connectCloudinary;


