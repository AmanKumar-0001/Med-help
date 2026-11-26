import jwt from 'jsonwebtoken';

const authUser = async (req, res, next) => {
  try {
    const { token } = req.headers;
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required. No token provided.' });
    }

    const token_decode = jwt.verify(token, process.env.JWT_SECRET);
    if (!token_decode.id || token_decode.role !== 'user') {
      return res.status(401).json({ success: false, message: 'Unauthorized access. Invalid patient token.' });
    }

    req.body.userId = token_decode.id;
    req.user = token_decode;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired session token.' });
  }
};

export default authUser;
