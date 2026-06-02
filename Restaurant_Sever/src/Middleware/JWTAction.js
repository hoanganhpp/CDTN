require('dotenv').config()
let jwt = require('jsonwebtoken');

exports.checkToken = (req, res, next) => {
  let token = undefined;

  // Kiểm tra token trong header Authorization
  if (req.headers['authorization']) {
    const authHeader = req.headers['authorization'];
    // Xử lý Bearer token
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7); // Bỏ phần "Bearer "
    } else {
      token = authHeader;
    }
  }
  // Kiểm tra token trong body hoặc query
  else if (Object.keys(req.body).length !== 0) {
    if (req.method === 'POST' || req.method === 'PUT') {
      token = req.body.token;
    }
  } else if (req.method === 'GET') {
    token = req.query.token;
  }

  // Kiểm tra token có tồn tại
  if (!token) {
    return res.status(403).json({ message: 'Không có token!' });
  }

  // Xác minh token
  jwt.verify(token, process.env.ACCESS_JWT_SECRET, (err, decoded) => {
    console.log('Token verification error:', err);

    if (err) {
      return res.status(401).json({
        message: 'Token không hợp lệ!',
        error: err.message
      });
    }
    req.Id = decoded.Id;
    next();
  });
}