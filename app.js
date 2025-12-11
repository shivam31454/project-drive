const express = require('express');
const dotenv = require('dotenv');
const ejsMate = require('ejs-mate');
dotenv.config();
const app = express();
const path = require('path');

const userRouter = require('./routes/user.routes');
const fileRouter = require('./routes/file.routes');
const connectToDB = require('./config/db');
const auth = require('./middleware/auth');

connectToDB();
const cookieParser = require('cookie-parser');
const indexRouter = require('./routes/index.routes');

// Set up view engine
app.engine('ejs', ejsMate);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// User middleware to pass user data to templates
app.use((req, res, next) => {
    if (req.cookies?.token) {
        try {
            const jwt = require('jsonwebtoken');
            const payload = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
            res.locals.user = payload;
            console.log('Template user set:', payload.username);
        } catch (err) {
            // Token invalid, user not set
        }
    }
    next();
});

// Routes
app.use('/', indexRouter);
app.use('/', fileRouter);
app.use('/user', userRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`server is running on port ${PORT}`);
});