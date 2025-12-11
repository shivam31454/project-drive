const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const User = require('../models/user.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

router.get('/register', (req, res) => {
  res.render('register');
});

router.post('/register',
  body('email').isEmail().withMessage('Invalid email'),
  body('username').isLength({ min: 3 }),
  body('password').isLength({ min: 5 }),
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { email, username, password } = req.body;
      const exists = await User.findOne({ $or: [{ email }, { username }] });
      if (exists) return res.status(400).json({ message: 'Email or username already exists' });

      const hash = await bcrypt.hash(password, 10);
      const newUser = await User.create({ email, username, password: hash });

      // set cookie for 7 days, path=/ to ensure it's sent on redirects
      const token = jwt.sign({ userId: newUser._id, username: newUser.username }, process.env.JWT_SECRET);
      res.cookie('token', token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 7 * 24 * 60 * 60 * 1000 });
      return res.redirect('/home');
    } catch (err) {
      console.error('Register error:', err);
      return res.status(500).json({ message: 'Server error' });
    }
  }
);

router.get('/login', (req, res) => {
  res.render('login');
});

router.post('/login',
  body('username').notEmpty(),
  body('password').notEmpty(),
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { username, password } = req.body;
      const user = await User.findOne({ username });
      if (!user) return res.status(400).json({ message: 'Invalid credentials' });

      const ok = await bcrypt.compare(password, user.password);
      if (!ok) return res.status(400).json({ message: 'Invalid credentials' });

      // set cookie for 7 days, path=/ to ensure it's sent on redirects
      const token = jwt.sign({ userId: user._id, username: user.username }, process.env.JWT_SECRET);
      res.cookie('token', token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 7 * 24 * 60 * 60 * 1000 });
      return res.redirect('/home');
    } catch (err) {
      console.error('Login error:', err);
      return res.status(500).json({ message: 'Server error' });
    }
  }
);

module.exports = router;