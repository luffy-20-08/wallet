const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Session = require('../models/Session');
const { isValidObjectId } = require('./security');

function getJwtSecret() {
    const secret = process.env.JWT_SECRET;
    if (!secret || !secret.trim()) {
        throw new Error('JWT_SECRET environment variable is not configured');
    }
    return secret;
}

const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer ')
    ) {
        try {
            token = req.headers.authorization.slice(7).trim();
            if (!token || token.length > 2048) {
                return res.status(401).json({ success: false, error: 'Not authorized' });
            }

            const decoded = jwt.verify(token, getJwtSecret());
            if (!decoded || !isValidObjectId(String(decoded.id || ''))) {
                return res.status(401).json({ success: false, error: 'Not authorized, invalid or expired token' });
            }

            const user = await User.findById(decoded.id).select('-password');
            if (!user) {
                return res.status(401).json({ success: false, error: 'User account not found' });
            }

            if (decoded.sessionId) {
                if (!isValidObjectId(String(decoded.sessionId))) {
                    return res.status(401).json({ success: false, error: 'Not authorized, invalid session' });
                }

                const session = await Session.findOne({
                    _id: decoded.sessionId,
                    userId: decoded.id,
                    isActive: true,
                    expiresAt: { $gt: new Date() }
                });

                if (!session) {
                    return res.status(401).json({
                        success: false,
                        error: 'Session has been invalidated or expired. Please log in again.'
                    });
                }

                // Throttle lastActiveAt updates to at most once every 60 seconds
                const now = Date.now();
                if (!session.lastActiveAt || now - new Date(session.lastActiveAt).getTime() > 60000) {
                    session.lastActiveAt = new Date();
                    session.save().catch(err => console.error('Failed updating session lastActiveAt:', err.message));
                }

                req.session = session;
                req.sessionId = session._id.toString();
            }

            req.user = user;
            return next();
        } catch (error) {
            console.error('Auth middleware error:', error.message);
            return res.status(401).json({ success: false, error: 'Not authorized, invalid or expired token' });
        }
    }

    return res.status(401).json({ success: false, error: 'Not authorized, no token provided' });
};

module.exports = { protect, getJwtSecret };
