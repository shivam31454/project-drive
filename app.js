const express = require('express');
const dotenv = require('dotenv');
const ejsMate = require('ejs-mate');
dotenv.config();
const app = express();
const path = require('path');

const userRouter = require('./routes/user.routes');
const fileRouter = require('./routes/file.routes'); // added
const connectToDB = require('./config/db');

connectToDB();
const cookieParser = require('cookie-parser');
const indexRouter = require('./routes/index.routes');

app.engine('ejs', ejsMate);
app.set('view engine', 'ejs');
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/', fileRouter);
app.use('/', indexRouter);
app.use('/user', userRouter);

app.listen(3000, () => {
    console.log("server is running on port 3000");
});