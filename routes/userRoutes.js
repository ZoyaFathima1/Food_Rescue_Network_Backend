const express = require('express');
const { registerUser, loginUser, getNgoName } = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware'); // Assuming you have an auth middleware

const router = express.Router();

// ...existing code...

router.post('/register', (req, res, next) => {
    console.log('Register route hit');
    next();
}, registerUser);

router.post('/login', loginUser);
router.get('/ngo-name', authMiddleware, getNgoName); // Add this route

// ...existing code...

module.exports = router;
