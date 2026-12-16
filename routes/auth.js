const express = require('express');
const router = express.Router();
let bcrypt;
try {
    bcrypt = require('bcrypt');
} catch (e) {
    bcrypt = require('bcryptjs');
}
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Session = require('../models/Session');
const { protect, getJwtSecret } = require('../middleware/authMiddleware');
const { isValidObjectId, cleanString, escapeRegex } = require('../middleware/security');
const { parseUserAgent, getClientIp, formatRelativeTime } = require('../utils/sessionHelper');

const EMAIL_REGEX = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,10})+$/;

// Helper to create a new session and corresponding JWT token
const createSessionAndToken = async (userId, req) => {
    const userAgent = cleanString(req.headers['user-agent'] || '', 512);
    const ipAddress = getClientIp(req);
    const { os, browser, deviceType } = parseUserAgent(userAgent);

    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

    const session = await Session.create({
        userId,
        deviceType,
        os,
        browser,
        ipAddress,
        userAgent,
        isActive: true,
        lastActiveAt: new Date(),
        createdAt: new Date(),
        expiresAt
    });

    const token = jwt.sign(
        { id: userId, sessionId: session._id },
        getJwtSecret(),
        { expiresIn: '30d' }
    );

    return { session, token };
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', async (req, res) => {
    try {
        const username = cleanString(req.body.username, 40);
        const email = cleanString(req.body.email, 120).toLowerCase();
        const password = typeof req.body.password === 'string' ? req.body.password : '';

        if (!username || !email || !password) {
            return res.status(400).json({ success: false, error: 'Please provide all fields' });
        }

        if (username.length < 2) {
            return res.status(400).json({ success: false, error: 'Username must be at least 2 characters long' });
        }

        if (!EMAIL_REGEX.test(email)) {
            return res.status(400).json({ success: false, error: 'Please provide a valid email address' });
        }

        if (password.length < 6 || password.length > 128) {
            return res.status(400).json({ success: false, error: 'Password must be between 6 and 128 characters long' });
        }

        const escapedEmail = escapeRegex(email);
        const userExists = await User.findOne({
            $or: [
                { email },
                { email: new RegExp('^' + escapedEmail + '$', 'i') }
            ]
        });
        if (userExists) {
            return res.status(400).json({ success: false, error: 'User already exists' });
        }

        const user = await User.create({
            username,
            email,
            password
        });

        if (user) {
            const { token } = await createSessionAndToken(user._id, req);

            return res.status(201).json({
                success: true,
                _id: user.id,
                username: user.username,
                email: user.email,
                token
            });
        }
        return res.status(400).json({ success: false, error: 'Invalid user data' });
    } catch (error) {
        console.error('Registration error:', error);
        if (error && error.code === 11000) {
            return res.status(400).json({ success: false, error: 'User already exists' });
        }
        if (error && error.name === 'ValidationError') {
            return res.status(400).json({ success: false, error: 'Please check your registration details' });
        }
        return res.status(500).json({ success: false, error: 'Unable to register account. Please try again.' });
    }
});

// @desc    Authenticate a user & create active session
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res) => {
    try {
        const rawIdentifier = cleanString(req.body.email, 120);
        const password = typeof req.body.password === 'string' ? req.body.password : '';

        if (!rawIdentifier || !password || password.length > 128) {
            return res.status(400).json({ success: false, error: 'Please provide both username/email and password' });
        }

        const escaped = escapeRegex(rawIdentifier);
        const user = await User.findOne({
            $or: [
                { email: rawIdentifier },
                { username: rawIdentifier },
                { email: new RegExp('^' + escaped + '$', 'i') },
                { username: new RegExp('^' + escaped + '$', 'i') }
            ]
        }).select('+password');

        let bcryptMatched = false;
        let plainMatched = false;

        if (user && user.password) {
            try {
                bcryptMatched = await bcrypt.compare(password, user.password);
            } catch (cmpErr) {
                console.warn('Password comparison error:', cmpErr.message);
            }

            if (!bcryptMatched && user.password === password) {
                plainMatched = true;
                user.password = password;
                user.markModified('password');
                await user.save();
            }
        }

        const isMatch = bcryptMatched || plainMatched;

        if (!user || !isMatch) {
            return res.status(401).json({
                success: false,
                error: 'Invalid credentials'
            });
        }

        const { token } = await createSessionAndToken(user._id, req);

        return res.json({
            success: true,
            _id: user.id,
            username: user.username,
            email: user.email,
            token
        });
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ success: false, error: 'Unable to sign in. Please try again.' });
    }
});

// @desc    Change current user password & invalidate other sessions
// @route   POST /api/auth/change-password (and PUT /api/auth/change-password)
// @access  Private
const changePasswordHandler = async (req, res) => {
    try {
        const currentPassword = typeof req.body.currentPassword === 'string' ? req.body.currentPassword : '';
        const newPassword = typeof req.body.newPassword === 'string' ? req.body.newPassword : '';

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ success: false, error: 'Please provide both current and new password' });
        }

        if (newPassword.length < 6 || newPassword.length > 128) {
            return res.status(400).json({ success: false, error: 'New password must be between 6 and 128 characters long' });
        }

        const user = await User.findById(req.user._id).select('+password');
        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        let isMatch = false;
        const isBcryptHash = user.password && /^\$2[aby]\$/.test(user.password);
        if (isBcryptHash) {
            isMatch = await user.matchPassword(currentPassword);
        } else {
            isMatch = (user.password === currentPassword);
        }

        if (!isMatch) {
            return res.status(400).json({ success: false, error: 'Current password is incorrect' });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({ success: false, error: 'New password cannot be the same as current password' });
        }

        user.password = newPassword;
        await user.save();

        if (req.sessionId) {
            await Session.deleteMany({
                userId: req.user._id,
                _id: { $ne: req.sessionId }
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Password changed successfully. Other devices have been signed out.'
        });
    } catch (error) {
        console.error('Change password error:', error);
        return res.status(500).json({ success: false, error: 'Unable to update password. Please try again.' });
    }
};

router.post('/change-password', protect, changePasswordHandler);
router.put('/change-password', protect, changePasswordHandler);
router.put('/updatepassword', protect, changePasswordHandler);

// @desc    Get all active sessions/devices for the authenticated user
// @route   GET /api/auth/sessions
// @access  Private
router.get('/sessions', protect, async (req, res) => {
    try {
        const activeSessions = await Session.find({
            userId: req.user._id,
            isActive: true,
            expiresAt: { $gt: new Date() }
        }).sort({ lastActiveAt: -1 });

        const sessions = activeSessions.map(s => {
            const isCurrent = req.sessionId ? s._id.toString() === req.sessionId : false;
            return {
                id: s._id.toString(),
                deviceType: s.deviceType || 'Desktop',
                os: s.os || 'Unknown',
                browser: s.browser || 'Unknown',
                ipAddress: s.ipAddress || '',
                isCurrent,
                createdAt: s.createdAt,
                lastActiveAt: s.lastActiveAt,
                lastActiveText: isCurrent ? 'Just now' : formatRelativeTime(s.lastActiveAt)
            };
        });

        return res.status(200).json({
            success: true,
            deviceCount: sessions.length,
            sessions
        });
    } catch (error) {
        console.error('Fetch sessions error:', error);
        return res.status(500).json({ success: false, error: 'Unable to fetch active sessions.' });
    }
});

// @desc    Log out a specific device/session
// @route   DELETE /api/auth/sessions/:sessionId
// @access  Private
router.delete('/sessions/:sessionId', protect, async (req, res) => {
    try {
        if (!isValidObjectId(req.params.sessionId)) {
            return res.status(400).json({ success: false, error: 'Invalid session identifier' });
        }

        const session = await Session.findOne({
            _id: req.params.sessionId,
            userId: req.user._id
        });

        if (!session) {
            return res.status(404).json({ success: false, error: 'Session not found or already logged out' });
        }

        await Session.deleteOne({ _id: req.params.sessionId, userId: req.user._id });

        return res.status(200).json({
            success: true,
            message: 'Device logged out successfully'
        });
    } catch (error) {
        console.error('Delete session error:', error);
        return res.status(500).json({ success: false, error: 'Unable to log out device.' });
    }
});

// @desc    Log out all other devices except the current device
// @route   POST /api/auth/sessions/logout-all-other
// @access  Private
router.post('/sessions/logout-all-other', protect, async (req, res) => {
    try {
        if (!req.sessionId) {
            return res.status(400).json({ success: false, error: 'Current session not identified' });
        }

        const result = await Session.deleteMany({
            userId: req.user._id,
            _id: { $ne: req.sessionId }
        });

        return res.status(200).json({
            success: true,
            message: 'All other devices have been signed out',
            revokedCount: result.deletedCount || 0
        });
    } catch (error) {
        console.error('Logout all other devices error:', error);
        return res.status(500).json({ success: false, error: 'Unable to log out other devices.' });
    }
});

// @desc    Log out current session
// @route   POST /api/auth/logout
// @access  Private
router.post('/logout', protect, async (req, res) => {
    try {
        if (req.sessionId) {
            await Session.deleteOne({ _id: req.sessionId, userId: req.user._id });
        }
        return res.status(200).json({ success: true, message: 'Logged out successfully' });
    } catch (error) {
        console.error('Logout error:', error);
        return res.status(500).json({ success: false, error: 'Unable to log out.' });
    }
});

// @desc    Get current user data
// @route   GET /api/auth/me
// @access  Private
router.get('/me', protect, async (req, res) => {
    return res.status(200).json({
        _id: req.user._id,
        username: req.user.username,
        email: req.user.email,
        createdAt: req.user.createdAt
    });
});

module.exports = router;
