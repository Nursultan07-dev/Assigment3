const logger = (req, res, next) => {
    console.log(`[${new Date().toLocaleString()}] ${req.method} request to ${req.url}`);
    next();
};

const validateAuthRequest = (req, res, next) => {
    const { username, email, password } = req.body;
    
    if (!email || !password || (req.path === '/register' && !username)) {
        return res.status(400).json({ error: "All fields are required" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ error: "Invalid email format" });
    }

    if (password.length < 6 || password.length > 20) {
        return res.status(400).json({ error: "Password must be between 6 and 20 characters long" });
    }

    next();
};

module.exports = { validateAuthRequest, logger };