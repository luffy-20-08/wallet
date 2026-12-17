/**
 * Per-account limits for password recovery and OTP requests.
 * Stored on the User model in MongoDB so limits persist across Vercel serverless invocations.
 */
const RECOVERY_LIMITS = {
    MAX_OTP_REQUESTS_PER_WINDOW: 3,
    OTP_REQUEST_WINDOW_MS: 24 * 60 * 60 * 1000, // 24 hours

    MAX_PASSWORD_RESETS_PER_WINDOW: 3,
    PASSWORD_RESET_WINDOW_MS: 24 * 60 * 60 * 1000, // 24 hours

    MAX_PIN_ATTEMPTS: 5,
    PIN_LOCKOUT_DURATION_MS: 30 * 60 * 1000 // 30 minutes
};

module.exports = RECOVERY_LIMITS;
