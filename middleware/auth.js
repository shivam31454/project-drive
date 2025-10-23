const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
  try {
    const token = req.cookies?.token;
    if (!token) return res.status(401).redirect('/user/login');

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // { userId, username, iat, ... }
    next();
  } catch (err) {
    console.error('Auth error:', err);
    return res.status(401).redirect('/user/login');
  }
};