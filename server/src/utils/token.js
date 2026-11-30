const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'pams_fitness_super_admin_secret_key_2026_jwt_token_secure';

const generateToken = (user) => {
  const id = (user._id || user.id || '').toString();
  return jwt.sign(
    {
      id,
      email: user.email,
      role: user.role || 'customer',
      name: user.name,
    },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

module.exports = {
  generateToken,
  JWT_SECRET,
};
