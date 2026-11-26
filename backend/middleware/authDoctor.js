import jwt from 'jsonwebtoken';

const authDoctor = async (req, res, next) => {
  try {
    const { dtoken } = req.headers;
    if (!dtoken) {
      return res.status(401).json({ success: false, message: 'Authentication required. No doctor token provided.' });
    }

    const token_decode = jwt.verify(dtoken, process.env.JWT_SECRET);
    if (!token_decode.id || token_decode.role !== 'doctor') {
      return res.status(401).json({ success: false, message: 'Unauthorized access. Invalid doctor token.' });
    }

    req.body.docId = token_decode.id;
    req.doctor = token_decode;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired doctor session token.' });
  }
};

export default authDoctor;
