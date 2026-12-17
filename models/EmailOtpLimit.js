const mongoose = require('mongoose');

const EmailOtpLimitSchema = new mongoose.Schema({
    canonicalEmail: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    count: {
        type: Number,
        default: 0
    },
    windowStart: {
        type: Date,
        required: true
    }
});

/**
 * Canonicalizes an email address for daily OTP quota enforcement.
 * For Gmail / Googlemail, strips dots and "+tag" aliases from the local part
 * because Gmail delivers all such variants to the same inbox.
 */
EmailOtpLimitSchema.statics.normalizeEmail = function (rawEmail) {
    const email = String(rawEmail || '').trim().toLowerCase();
    const atIdx = email.lastIndexOf('@');
    if (atIdx <= 0) return email;

    let local = email.slice(0, atIdx);
    let domain = email.slice(atIdx + 1);

    if (domain === 'gmail.com' || domain === 'googlemail.com') {
        domain = 'gmail.com';
        const plusIdx = local.indexOf('+');
        if (plusIdx !== -1) {
            local = local.slice(0, plusIdx);
        }
        local = local.replace(/\./g, '');
    }

    return `${local}@${domain}`;
};

module.exports = mongoose.model('EmailOtpLimit', EmailOtpLimitSchema);
