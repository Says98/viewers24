const jwt = require('jsonwebtoken');

/**
 * Handle Admin Login
 */
const adminLogin = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    const expectedUsername = process.env.ADMIN_USERNAME || 'admin';
    const expectedPassword = process.env.ADMIN_PASSWORD || 'admin123';

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required'
      });
    }

    if (username.trim() !== expectedUsername || password !== expectedPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password'
      });
    }

    const secret = process.env.JWT_SECRET || 'user_form_admin_super_secret_jwt_key_2026';
    const token = jwt.sign(
      { username: expectedUsername, role: 'admin' },
      secret,
      { expiresIn: '24h' }
    );

    return res.status(200).json({
      success: true,
      message: 'Admin authentication successful',
      token,
      admin: {
        username: expectedUsername,
        role: 'admin'
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Verify if admin token is active
 */
const verifySession = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Token is valid',
    admin: req.admin
  });
};

module.exports = {
  adminLogin,
  verifySession
};
