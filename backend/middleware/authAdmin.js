import jwt from 'jsonwebtoken';

const authAdmin = async (req, res, next) => {
  try {
    const { atoken } = req.headers;
    if (!atoken) {
      return res.status(401).json({ success: false, message: 'Authentication required. No admin token provided.' });
    }

    const token_decode = jwt.verify(atoken, process.env.JWT_SECRET);
    if (token_decode.role !== 'admin' || token_decode.email !== process.env.ADMIN_EMAIL) {
      return res.status(401).json({ success: false, message: 'Unauthorized access. Invalid administrative credentials.' });
    }

    req.admin = token_decode;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired admin session token.' });
  }
};

export default authAdmin;
