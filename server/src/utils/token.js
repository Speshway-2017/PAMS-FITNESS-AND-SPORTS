const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../middlewares/securityMiddleware');

const JWT_SECRET = getJwtSecret();

const generateToken = (user) => {
  const id = (user._id || user.id || '').toString();
  return jwt.sign(
    {
      id,
      email: user.email,
      role: user.role || 'customer',
      name: user.name,
    },
    getJwtSecret(),
    {
      algorithm: 'HS256',
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

module.exports = {
  generateToken,
  JWT_SECRET,
};
