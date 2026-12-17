const mongoose = require('mongoose');
let bcrypt;
try {
    bcrypt = require('bcrypt');
} catch (e) {
    bcrypt = require('bcryptjs');
}

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'Please add a username']
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        unique: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please add a valid email'
        ]
    },
    password: {
        type: String,
        required: [true, 'Please add a password'],
        minlength: 6,
        select: false
    },
    recoveryPin: {
        type: String,
        select: false
    },
    resetOtpHash: {
        type: String,
        select: false
    },
    resetOtpExpires: {
        type: Date,
        select: false
    },
    resetOtpAttempts: {
        type: Number,
        default: 0,
        select: false
    },
    otpRequestCount: {
        type: Number,
        default: 0,
        select: false
    },
    otpRequestWindowStart: {
        type: Date,
        select: false
    },
    passwordResetCount: {
        type: Number,
        default: 0,
        select: false
    },
    passwordResetWindowStart: {
        type: Date,
        select: false
    },
    pinFailedAttempts: {
        type: Number,
        default: 0,
        select: false
    },
    pinLockedUntil: {
        type: Date,
        select: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Encrypt password and recovery PIN using bcrypt before saving
UserSchema.pre('save', async function (next) {
    if (this.isModified('password')) {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    }
    if (this.isModified('recoveryPin') && this.recoveryPin) {
        const salt = await bcrypt.genSalt(10);
        this.recoveryPin = await bcrypt.hash(this.recoveryPin, salt);
    }
    next();
});

// Match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Match user entered recovery PIN to hashed PIN in database
UserSchema.methods.matchRecoveryPin = async function (enteredPin) {
    if (!this.recoveryPin) return false;
    return await bcrypt.compare(String(enteredPin), this.recoveryPin);
};

module.exports = mongoose.model('User', UserSchema);

