require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const authRoutes = require('./routes/authRoutes');
const UserMongo = require('./models/User');

const multer = require('multer');
const storage = multer.memoryStorage();
const upload = multer({ limits: { fileSize: 2 * 1024 * 1024 } });

const app = express();

app.use(express.json());
app.use(express.static('public'));
const { logger } = require('./middlewares/authMiddleware');

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 3600000 }
}));


app.use('/api', authRoutes);
 
app.use((err, req, res, next) => {
    res.status(err.status || 500).json({ error: err.message || "Internal Server Error" });
});

app.post('/api/upload-avatar', upload.single('avatar'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: "No file uploaded" });
        if (!req.session.user) return res.status(401).json({ error: "Unauthorized" });

        const base64Image = req.file.buffer.toString('base64');
        const userEmail = req.session.user.email;

        await UserMongo.updateOne(
            { email: userEmail },
            { $set: { avatar: base64Image } }
        );

        res.json({ message: "Photo uploaded!", image: base64Image });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Upload failed: " + err.message });
    }
});


app.use(session({
    secret: process.env.SESSION_SECRET || 'secretkey',
    resave: true,
    saveUninitialized: true, 
    cookie: { 
        secure: false,
        maxAge: 3600000 
    }
}));

const morgan = require('morgan');
app.use(morgan('dev'));

app.use((err, req, res, next) => {
    res.status(err.status || 500).json({ error: err.message || "Internal Server Error" });
});

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/auth_db')
    .then(() => {
        const PORT = process.env.PORT || 3000; 
        app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch(err => console.error("Database connection error:", err));
