const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const User = require('../models/User'); 

exports.register = async (req, res, next) => {
    try {
        const { username, email, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);

        try {
            await pool.query(
                'INSERT INTO users (username, email, password) VALUES ($1, $2, $3)',
                [username, email, hashedPassword]
            );
            console.log("Saved to PostgreSQL");
        } catch (pgErr) {
            console.error("PostgreSQL Error (skipped):", pgErr.message);
            if (pgErr.code === '23505') return res.status(400).json({ error: "User already exists" });
        }

        const newUser = new User({ username, email, password: hashedPassword });
        await newUser.save();
        console.log("Saved to MongoDB");

        res.status(201).json({ message: "User registered successfully" });
    } catch (err) {
        next(err);
    }
};

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        const user = result.rows[0];

        if (user && await bcrypt.compare(password, user.password)) {
            req.session.userId = user.id; 
            req.session.user = { 
                email: user.email, 
                username: user.username 
            }; 
            
            return res.json({ message: "Welcome", username: user.username });
        }
        res.status(401).json({ error: "Invalid credentials" });
    } catch (err) {
        next(err);
    }
};

exports.getProfile = async (req, res) => {
    try {
        if (!req.session.userId) return res.status(401).json({ error: "Unauthorized" });

        const result = await pool.query('SELECT username, email FROM users WHERE id = $1', [req.session.userId]);
        const pgUser = result.rows[0];

        const mongoUser = await User.findOne({ email: pgUser.email });

        res.json({
            username: pgUser.username,
            email: pgUser.email,
            avatar: mongoUser ? mongoUser.avatar : null
        });
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
};

