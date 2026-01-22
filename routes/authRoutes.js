const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validateAuthRequest } = require('../middlewares/authMiddleware');

router.post('/register', validateAuthRequest, authController.register);
router.post('/login', validateAuthRequest, authController.login);
router.get('/profile', authController.getProfile);
router.post('/logout', (req, res) => {
    req.session.destroy();
    res.json({ message: "Logged out" });
});

module.exports = router;