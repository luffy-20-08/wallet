const mongoose = require('mongoose');

/**
 * Recursively strip MongoDB operator keys ($...) and dotted keys from input objects.
 */
function stripUnsafeKeys(value, depth = 0) {
    if (depth > 8 || value === null || value === undefined) return value;
    if (Array.isArray(value)) {
        return value.map((item) => stripUnsafeKeys(item, depth + 1));
    }
    if (typeof value === 'object') {
        const clean = {};
        for (const key of Object.keys(value)) {
            if (key.startsWith('$') || key.includes('.')) continue;
            if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
            clean[key] = stripUnsafeKeys(value[key], depth + 1);
        }
        return clean;
    }
    return value;
}

function sanitizeInput(req, res, next) {
    if (req.body && typeof req.body === 'object') {
        req.body = stripUnsafeKeys(req.body);
    }
    if (req.query && typeof req.query === 'object') {
        req.query = stripUnsafeKeys(req.query);
    }
    if (req.params && typeof req.params === 'object') {
        req.params = stripUnsafeKeys(req.params);
    }
    next();
}

function isValidObjectId(id) {
    return typeof id === 'string' && /^[a-fA-F0-9]{24}$/.test(id) && mongoose.Types.ObjectId.isValid(id);
}

function cleanString(value, maxLen = 200) {
    if (typeof value !== 'string') return '';
    return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

function escapeRegex(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = {
    sanitizeInput,
    isValidObjectId,
    cleanString,
    escapeRegex
};
