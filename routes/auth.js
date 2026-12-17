const express = require('express');
const crypto = require('crypto');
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
const EmailOtpLimit = require('../models/EmailOtpLimit');
const { protect, getJwtSecret } = require('../middleware/authMiddleware');
const { isValidObjectId, cleanString, escapeRegex } = require('../middleware/security');
const { parseUserAgent, getClientIp, formatRelativeTime } = require('../utils/sessionHelper');
const { isEmailConfigured, sendPasswordResetOtpEmail } = require('../utils/mailer');
const RECOVERY_LIMITS = require('../utils/recoveryLimits');

const formatWaitDuration = (ms) => {
    const safeMs = Math.max(0, Number(ms) || 0);
    const totalMinutes = Math.ceil(safeMs / 60000);
    if (totalMinutes <= 1) return '1 minute';
    if (totalMinutes < 60) return `${totalMinutes} minutes`;
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
};

const getWindowState = (count, windowStart, windowMs, now = new Date()) => {
    const nowMs = now.getTime();
    if (!windowStart || (nowMs - new Date(windowStart).getTime()) >= windowMs) {
        return {
            activeCount: 0,
            windowStart: now,
            windowResetAt: new Date(nowMs + windowMs)
        };
    }
    const start = new Date(windowStart);
    return {
        activeCount: Number(count) || 0,
        windowStart: start,
        windowResetAt: new Date(start.getTime() + windowMs)
    };
};

const EMAIL_REGEX = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,10})+$/;
const PIN_REGEX = /^\d{4,6}$/;
const OTP_REGEX = /^\d{6}$/;

const findUserByEmail = async (rawEmail, selectFields = '') => {
    const email = cleanString(rawEmail, 120).toLowerCase();
    const escaped = escapeRegex(email);
    const query = User.findOne({
        $or: [
            { email },
            { email: new RegExp('^' + escaped + '$', 'i') }
        ]
    });
    if (selectFields) {
        query.select(selectFields);
    }
    return await query;
};

const findUserByIdentifier = async (rawIdentifier, selectFields = '') => {
    const escaped = escapeRegex(rawIdentifier);
    const query = User.findOne({
        $or: [
            { email: rawIdentifier },
            { username: rawIdentifier },
            { email: new RegExp('^' + escaped + '$', 'i') },
            { username: new RegExp('^' + escaped + '$', 'i') }
        ]
    });
    if (selectFields) {
        query.select(selectFields);
    }
    return await query;
};

const verifyUserPassword = async (user, password) => {
    if (!user || !user.password) return false;
    let bcryptMatched = false;
    try {
        bcryptMatched = await bcrypt.compare(password, user.password);
    } catch (cmpErr) {
        console.warn('Password comparison error:', cmpErr.message);
    }
    if (!bcryptMatched && user.password === password) {
        user.password = password;
        user.markModified('password');
        await user.save();
        return true;
    }
    return bcryptMatched;
};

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
        const recoveryPin = typeof req.body.recoveryPin === 'string' ? req.body.recoveryPin.trim() : '';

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

        if (recoveryPin && !PIN_REGEX.test(recoveryPin)) {
            return res.status(400).json({ success: false, error: 'Recovery PIN must be 4 to 6 digits' });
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

        const userPayload = {
            username,
            email,
            password
        };
        if (recoveryPin) {
            userPayload.recoveryPin = recoveryPin;
        }

        const user = await User.create(userPayload);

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

// @desc    Get available password recovery options
// @route   GET /api/auth/recovery-options
// @access  Public
router.get('/recovery-options', (req, res) => {
    return res.status(200).json({
        success: true,
        emailOtpEnabled: isEmailConfigured(),
        recoveryPinEnabled: true
    });
});

// @desc    Recover registered Gmail/Email by verifying username + password
// @route   POST /api/auth/forgot-email
// @access  Public
router.post('/forgot-email', async (req, res) => {
    try {
        const username = cleanString(req.body.username, 40);
        const password = typeof req.body.password === 'string' ? req.body.password : '';

        if (!username || !password || password.length > 128) {
            return res.status(400).json({ success: false, error: 'Please provide both username and password' });
        }

        const escaped = escapeRegex(username);
        const user = await User.findOne({
            $or: [
                { username },
                { username: new RegExp('^' + escaped + '$', 'i') }
            ]
        }).select('+password');

        const isMatch = await verifyUserPassword(user, password);
        if (!user || !isMatch) {
            return res.status(401).json({ success: false, error: 'Invalid username or password' });
        }

        return res.status(200).json({
            success: true,
            username: user.username,
            email: user.email
        });
    } catch (error) {
        console.error('Forgot email error:', error);
        return res.status(500).json({ success: false, error: 'Unable to recover email. Please try again.' });
    }
});

// @desc    Send 6-digit password reset OTP via Gmail/SMTP
// @route   POST /api/auth/forgot-password/send-otp
// @access  Public
router.post('/forgot-password/send-otp', async (req, res) => {
    try {
        const identifier = cleanString(req.body.identifier, 120);
        const requireExactEmail = Boolean(req.body.requireExactEmail);
        if (!identifier) {
            return res.status(400).json({ success: false, error: requireExactEmail ? 'Please enter your exact registered Gmail address' : 'Please provide your username or email' });
        }

        if (requireExactEmail && !EMAIL_REGEX.test(identifier.toLowerCase())) {
            return res.status(400).json({ success: false, error: 'Please enter a valid registered Gmail / email address' });
        }

        if (!isEmailConfigured()) {
            return res.status(503).json({
                success: false,
                code: 'EMAIL_NOT_CONFIGURED',
                error: 'Email OTP is not configured on the server yet. Please contact support.'
            });
        }

        const genericMsg = 'If an account matches that Gmail/email, a 6-digit verification code has been sent.';
        const now = new Date();
        const user = requireExactEmail
            ? await findUserByEmail(
                identifier,
                '+resetOtpHash +resetOtpExpires +resetOtpAttempts +otpRequestCount +otpRequestWindowStart'
            )
            : await findUserByIdentifier(
                identifier,
                '+resetOtpHash +resetOtpExpires +resetOtpAttempts +otpRequestCount +otpRequestWindowStart'
            );

        if (!user) {
            if (identifier.includes('@')) {
                const canonicalUnknown = EmailOtpLimit.normalizeEmail(identifier);
                const existingUnknownQuota = await EmailOtpLimit.findOne({ canonicalEmail: canonicalUnknown });
                const unknownWindow = getWindowState(
                    existingUnknownQuota ? existingUnknownQuota.count : 0,
                    existingUnknownQuota ? existingUnknownQuota.windowStart : null,
                    RECOVERY_LIMITS.OTP_REQUEST_WINDOW_MS,
                    now
                );

                if (unknownWindow.activeCount >= RECOVERY_LIMITS.MAX_OTP_REQUESTS_PER_WINDOW) {
                    const waitMs = unknownWindow.windowResetAt.getTime() - now.getTime();
                    return res.status(429).json({
                        success: false,
                        code: 'OTP_LIMIT_REACHED',
                        retryAt: unknownWindow.windowResetAt.toISOString(),
                        error: `This email address has reached the limit of ${RECOVERY_LIMITS.MAX_OTP_REQUESTS_PER_WINDOW} OTP requests per 24 hours. Please try again in ${formatWaitDuration(waitMs)}.`
                    });
                }

                const nextUnknownCount = unknownWindow.activeCount + 1;
                await EmailOtpLimit.findOneAndUpdate(
                    { canonicalEmail: canonicalUnknown },
                    {
                        $set: {
                            count: nextUnknownCount,
                            windowStart: unknownWindow.windowStart
                        }
                    },
                    { upsert: true, new: true }
                );

                return res.status(200).json({
                    success: true,
                    remainingRequests: Math.max(0, RECOVERY_LIMITS.MAX_OTP_REQUESTS_PER_WINDOW - nextUnknownCount),
                    limit: RECOVERY_LIMITS.MAX_OTP_REQUESTS_PER_WINDOW,
                    message: genericMsg
                });
            }

            return res.status(200).json({ success: true, message: genericMsg });
        }

        const otpWindow = getWindowState(
            user.otpRequestCount,
            user.otpRequestWindowStart,
            RECOVERY_LIMITS.OTP_REQUEST_WINDOW_MS,
            now
        );

        if (otpWindow.activeCount >= RECOVERY_LIMITS.MAX_OTP_REQUESTS_PER_WINDOW) {
            const waitMs = otpWindow.windowResetAt.getTime() - now.getTime();
            return res.status(429).json({
                success: false,
                code: 'OTP_LIMIT_REACHED',
                retryAt: otpWindow.windowResetAt.toISOString(),
                error: `You have reached the limit of ${RECOVERY_LIMITS.MAX_OTP_REQUESTS_PER_WINDOW} OTP requests per 24 hours. Please try again in ${formatWaitDuration(waitMs)}.`
            });
        }

        const canonicalEmail = EmailOtpLimit.normalizeEmail(user.email);
        const existingEmailQuota = await EmailOtpLimit.findOne({ canonicalEmail });
        const emailWindow = getWindowState(
            existingEmailQuota ? existingEmailQuota.count : 0,
            existingEmailQuota ? existingEmailQuota.windowStart : null,
            RECOVERY_LIMITS.OTP_REQUEST_WINDOW_MS,
            now
        );

        if (emailWindow.activeCount >= RECOVERY_LIMITS.MAX_OTP_REQUESTS_PER_WINDOW) {
            const waitMs = emailWindow.windowResetAt.getTime() - now.getTime();
            return res.status(429).json({
                success: false,
                code: 'OTP_LIMIT_REACHED',
                retryAt: emailWindow.windowResetAt.toISOString(),
                error: `This email address has reached the limit of ${RECOVERY_LIMITS.MAX_OTP_REQUESTS_PER_WINDOW} OTP requests per 24 hours. Please try again in ${formatWaitDuration(waitMs)}.`
            });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();
        const salt = await bcrypt.genSalt(10);
        user.resetOtpHash = await bcrypt.hash(otp, salt);
        user.resetOtpExpires = new Date(now.getTime() + 10 * 60 * 1000); // 10 minutes
        user.resetOtpAttempts = 0;
        user.otpRequestCount = otpWindow.activeCount + 1;
        user.otpRequestWindowStart = otpWindow.windowStart;

        const mailInfo = await sendPasswordResetOtpEmail({
            to: user.email,
            username: user.username,
            otp
        });
        if (!mailInfo || (Array.isArray(mailInfo.rejected) && mailInfo.rejected.length > 0)) {
            throw new Error('SMTP server rejected recipient');
        }
        console.log('[Mailer] OTP dispatched:', {
            messageId: mailInfo.messageId || '',
            acceptedCount: Array.isArray(mailInfo.accepted) ? mailInfo.accepted.length : 0,
            response: mailInfo.response || ''
        });

        await user.save();
        const nextEmailCount = emailWindow.activeCount + 1;
        await EmailOtpLimit.findOneAndUpdate(
            { canonicalEmail },
            {
                $set: {
                    count: nextEmailCount,
                    windowStart: emailWindow.windowStart
                }
            },
            { upsert: true, new: true }
        );

        const effectiveCount = Math.max(user.otpRequestCount, nextEmailCount);
        return res.status(200).json({
            success: true,
            remainingRequests: Math.max(0, RECOVERY_LIMITS.MAX_OTP_REQUESTS_PER_WINDOW - effectiveCount),
            limit: RECOVERY_LIMITS.MAX_OTP_REQUESTS_PER_WINDOW,
            message: genericMsg
        });
    } catch (error) {
        console.error('Send reset OTP error:', error);
        return res.status(500).json({ success: false, error: 'Unable to send verification code. Please try again.' });
    }
});

// @desc    Reset password using 6-digit Email OTP
// @route   POST /api/auth/forgot-password/reset-with-otp
// @access  Public
router.post('/forgot-password/reset-with-otp', async (req, res) => {
    try {
        const identifier = cleanString(req.body.identifier, 120);
        const otp = typeof req.body.otp === 'string' ? req.body.otp.trim() : '';
        const newPassword = typeof req.body.newPassword === 'string' ? req.body.newPassword : '';

        if (!identifier || !otp || !newPassword) {
            return res.status(400).json({ success: false, error: 'Please provide username/email, verification code, and new password' });
        }

        if (!OTP_REGEX.test(otp)) {
            return res.status(400).json({ success: false, error: 'Verification code must be 6 digits' });
        }

        if (newPassword.length < 6 || newPassword.length > 128) {
            return res.status(400).json({ success: false, error: 'New password must be between 6 and 128 characters long' });
        }

        const user = await findUserByIdentifier(
            identifier,
            '+resetOtpHash +resetOtpExpires +resetOtpAttempts +password +passwordResetCount +passwordResetWindowStart'
        );
        if (!user) {
            return res.status(400).json({ success: false, error: 'Invalid or expired verification code' });
        }

        const now = new Date();
        const resetWindow = getWindowState(
            user.passwordResetCount,
            user.passwordResetWindowStart,
            RECOVERY_LIMITS.PASSWORD_RESET_WINDOW_MS,
            now
        );

        if (resetWindow.activeCount >= RECOVERY_LIMITS.MAX_PASSWORD_RESETS_PER_WINDOW) {
            const waitMs = resetWindow.windowResetAt.getTime() - now.getTime();
            return res.status(429).json({
                success: false,
                code: 'RESET_LIMIT_REACHED',
                retryAt: resetWindow.windowResetAt.toISOString(),
                error: `Password recovery limit reached (${RECOVERY_LIMITS.MAX_PASSWORD_RESETS_PER_WINDOW} resets per 24 hours). You can reset again in ${formatWaitDuration(waitMs)}.`
            });
        }

        if (!user.resetOtpHash || !user.resetOtpExpires || user.resetOtpExpires <= now) {
            return res.status(400).json({ success: false, error: 'Invalid or expired verification code' });
        }

        if ((user.resetOtpAttempts || 0) >= 5) {
            user.resetOtpHash = undefined;
            user.resetOtpExpires = undefined;
            user.resetOtpAttempts = 0;
            await user.save();
            return res.status(400).json({ success: false, error: 'Too many failed attempts. Please request a new verification code.' });
        }

        const otpMatch = await bcrypt.compare(otp, user.resetOtpHash);
        if (!otpMatch) {
            user.resetOtpAttempts = (user.resetOtpAttempts || 0) + 1;
            if (user.resetOtpAttempts >= 5) {
                user.resetOtpHash = undefined;
                user.resetOtpExpires = undefined;
            }
            await user.save();
            return res.status(400).json({ success: false, error: 'Invalid or expired verification code' });
        }

        user.password = newPassword;
        user.resetOtpHash = undefined;
        user.resetOtpExpires = undefined;
        user.resetOtpAttempts = 0;
        user.passwordResetCount = resetWindow.activeCount + 1;
        user.passwordResetWindowStart = resetWindow.windowStart;
        await user.save();

        await Session.deleteMany({ userId: user._id });

        return res.status(200).json({
            success: true,
            signedOut: true,
            message: 'Password reset successfully. All devices have been signed out — please sign in with your new password.'
        });
    } catch (error) {
        console.error('Reset password with OTP error:', error);
        return res.status(500).json({ success: false, error: 'Unable to reset password. Please try again.' });
    }
});

// @desc    Reset password using confirmed Gmail + Gmail OTP + 4-6 digit Recovery PIN
// @route   POST /api/auth/forgot-password/reset-with-pin
// @access  Public
router.post('/forgot-password/reset-with-pin', async (req, res) => {
    try {
        const emailInput = cleanString(req.body.email || req.body.identifier, 120).toLowerCase();
        const otp = typeof req.body.otp === 'string' ? req.body.otp.trim() : '';
        const recoveryPin = typeof req.body.recoveryPin === 'string' ? req.body.recoveryPin.trim() : '';
        const newPassword = typeof req.body.newPassword === 'string' ? req.body.newPassword : '';

        if (!emailInput || !otp || !recoveryPin || !newPassword) {
            return res.status(400).json({
                success: false,
                error: 'Please provide your exact Gmail, 6-digit OTP code, Recovery PIN, and new password'
            });
        }

        if (!EMAIL_REGEX.test(emailInput)) {
            return res.status(400).json({ success: false, error: 'Please provide your exact registered Gmail / email address' });
        }

        if (!OTP_REGEX.test(otp)) {
            return res.status(400).json({ success: false, error: 'Gmail verification code must be 6 digits' });
        }

        if (!PIN_REGEX.test(recoveryPin)) {
            return res.status(400).json({ success: false, error: 'Recovery PIN must be 4 to 6 digits' });
        }

        if (newPassword.length < 6 || newPassword.length > 128) {
            return res.status(400).json({ success: false, error: 'New password must be between 6 and 128 characters long' });
        }

        const user = await findUserByEmail(
            emailInput,
            '+recoveryPin +password +resetOtpHash +resetOtpExpires +resetOtpAttempts +passwordResetCount +passwordResetWindowStart +pinFailedAttempts +pinLockedUntil'
        );
        if (!user || user.email.toLowerCase() !== emailInput) {
            return res.status(400).json({ success: false, error: 'Exact Gmail verification or OTP failed' });
        }

        const now = new Date();
        const resetWindow = getWindowState(
            user.passwordResetCount,
            user.passwordResetWindowStart,
            RECOVERY_LIMITS.PASSWORD_RESET_WINDOW_MS,
            now
        );

        if (resetWindow.activeCount >= RECOVERY_LIMITS.MAX_PASSWORD_RESETS_PER_WINDOW) {
            const waitMs = resetWindow.windowResetAt.getTime() - now.getTime();
            return res.status(429).json({
                success: false,
                code: 'RESET_LIMIT_REACHED',
                retryAt: resetWindow.windowResetAt.toISOString(),
                error: `Password recovery limit reached (${RECOVERY_LIMITS.MAX_PASSWORD_RESETS_PER_WINDOW} resets per 24 hours). You can reset again in ${formatWaitDuration(waitMs)}.`
            });
        }

        if (!user.resetOtpHash || !user.resetOtpExpires || user.resetOtpExpires <= now) {
            return res.status(400).json({ success: false, code: 'OTP_INVALID', error: 'Invalid or expired Gmail verification code. Please request a new OTP.' });
        }

        if ((user.resetOtpAttempts || 0) >= 5) {
            user.resetOtpHash = undefined;
            user.resetOtpExpires = undefined;
            user.resetOtpAttempts = 0;
            await user.save();
            return res.status(400).json({ success: false, code: 'OTP_INVALID', error: 'Too many wrong verification code attempts. Please request a new OTP.' });
        }

        const otpMatch = await bcrypt.compare(otp, user.resetOtpHash);
        if (!otpMatch) {
            user.resetOtpAttempts = (user.resetOtpAttempts || 0) + 1;
            if (user.resetOtpAttempts >= 5) {
                user.resetOtpHash = undefined;
                user.resetOtpExpires = undefined;
            }
            await user.save();
            return res.status(400).json({ success: false, code: 'OTP_INVALID', error: 'Invalid or expired Gmail verification code.' });
        }

        if (!user.recoveryPin) {
            return res.status(400).json({ success: false, error: 'Recovery PIN is not set for this account' });
        }

        if (user.pinLockedUntil && new Date(user.pinLockedUntil).getTime() > now.getTime()) {
            const waitMs = new Date(user.pinLockedUntil).getTime() - now.getTime();
            return res.status(429).json({
                success: false,
                code: 'PIN_LOCKED',
                retryAt: new Date(user.pinLockedUntil).toISOString(),
                error: `Too many wrong Recovery PIN attempts. PIN recovery is locked for ${formatWaitDuration(waitMs)}.`
            });
        }

        // Clear expired lockout before evaluating new attempt
        if (user.pinLockedUntil && new Date(user.pinLockedUntil).getTime() <= now.getTime()) {
            user.pinFailedAttempts = 0;
            user.pinLockedUntil = undefined;
        }

        const pinMatch = await user.matchRecoveryPin(recoveryPin);
        if (!pinMatch) {
            const nextAttempts = (user.pinFailedAttempts || 0) + 1;
            if (nextAttempts >= RECOVERY_LIMITS.MAX_PIN_ATTEMPTS) {
                const lockedUntil = new Date(now.getTime() + RECOVERY_LIMITS.PIN_LOCKOUT_DURATION_MS);
                user.pinFailedAttempts = 0;
                user.pinLockedUntil = lockedUntil;
                await user.save();
                return res.status(429).json({
                    success: false,
                    code: 'PIN_LOCKED',
                    retryAt: lockedUntil.toISOString(),
                    error: `Too many wrong Recovery PIN attempts. PIN recovery is locked for ${formatWaitDuration(RECOVERY_LIMITS.PIN_LOCKOUT_DURATION_MS)}.`
                });
            }

            user.pinFailedAttempts = nextAttempts;
            await user.save();
            const remaining = RECOVERY_LIMITS.MAX_PIN_ATTEMPTS - nextAttempts;
            return res.status(401).json({
                success: false,
                code: 'INVALID_PIN',
                remainingAttempts: remaining,
                error: `Invalid Recovery PIN. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining before a 30-minute lockout.`
            });
        }

        user.password = newPassword;
        user.pinFailedAttempts = 0;
        user.pinLockedUntil = undefined;
        user.resetOtpHash = undefined;
        user.resetOtpExpires = undefined;
        user.resetOtpAttempts = 0;
        user.passwordResetCount = resetWindow.activeCount + 1;
        user.passwordResetWindowStart = resetWindow.windowStart;
        await user.save();

        await Session.deleteMany({ userId: user._id });

        return res.status(200).json({
            success: true,
            signedOut: true,
            message: 'Password reset successfully. All devices have been signed out — please sign in with your new password.'
        });
    } catch (error) {
        console.error('Reset password with PIN error:', error);
        return res.status(500).json({ success: false, error: 'Unable to reset password. Please try again.' });
    }
});

// @desc    Set or update Recovery PIN for authenticated user
// @route   PUT /api/auth/recovery-pin
// @access  Private
router.put('/recovery-pin', protect, async (req, res) => {
    try {
        const currentPassword = typeof req.body.currentPassword === 'string' ? req.body.currentPassword : '';
        const recoveryPin = typeof req.body.recoveryPin === 'string' ? req.body.recoveryPin.trim() : '';

        if (!currentPassword || !recoveryPin) {
            return res.status(400).json({ success: false, error: 'Please provide both current password and Recovery PIN' });
        }

        if (!PIN_REGEX.test(recoveryPin)) {
            return res.status(400).json({ success: false, error: 'Recovery PIN must be 4 to 6 digits' });
        }

        const user = await User.findById(req.user._id).select('+password +recoveryPin');
        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        const isMatch = await verifyUserPassword(user, currentPassword);
        if (!isMatch) {
            return res.status(400).json({ success: false, error: 'Current password is incorrect' });
        }

        user.recoveryPin = recoveryPin;
        await user.save();

        return res.status(200).json({
            success: true,
            message: 'Recovery PIN saved successfully.'
        });
    } catch (error) {
        console.error('Update recovery PIN error:', error);
        return res.status(500).json({ success: false, error: 'Unable to save Recovery PIN. Please try again.' });
    }
});

// @desc    Get current user data
// @route   GET /api/auth/me
// @access  Private
router.get('/me', protect, async (req, res) => {
    const userWithPin = await User.findById(req.user._id).select('+recoveryPin');
    return res.status(200).json({
        _id: req.user._id,
        username: req.user.username,
        email: req.user.email,
        hasRecoveryPin: Boolean(userWithPin && userWithPin.recoveryPin),
        createdAt: req.user.createdAt
    });
});

module.exports = router;
