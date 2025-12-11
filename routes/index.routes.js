const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

router.get('/', (req, res) => {
    if (res.locals.user) {
        return res.redirect('/home');
    }
    res.render('login');
});

router.get('/home', auth, (req, res) => {
    res.render('home', { 
        user: req.user,
        title: 'Home'
    });
});

router.get('/logout', (req, res) => {
    res.clearCookie('token');
    res.redirect('/');
});

module.exports = router;