const express = require('express');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Mock user database (in production, use a real database)
const users = new Map();

// Generate JWT token
function generateToken(userAddress) {
    return jwt.sign(
        { userAddress: userAddress, timestamp: Date.now() },
        process.env.JWT_SECRET || 'fallback-secret',
        { expiresIn: '24h' }
    );
}

// Verify wallet signature (simplified - in production use proper cryptographic verification)
router.post('/verify-wallet', async (req, res) => {
    try {
        const { userAddress, signature } = req.body;

        // In a real implementation, you would verify the cryptographic signature here
        // This is a simplified version for demonstration

        if (!userAddress) {
            return res.status(400).json({
                success: false,
                error: 'User address is required'
            });
        }

        const token = generateToken(userAddress);

        // Store user session
        users.set(userAddress, {
            userAddress,
            lastLogin: new Date(),
            token
        });

        res.json({
            success: true,
            token,
            user: {
                address: userAddress
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Verify JWT token middleware
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            error: 'Access token required'
        });
    }

    jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret', (err, user) => {
        if (err) {
            return res.status(403).json({
                success: false,
                error: 'Invalid or expired token'
            });
        }
        req.user = user;
        next();
    });
}

module.exports = router;