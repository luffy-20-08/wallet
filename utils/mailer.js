let nodemailer = null;
try {
    nodemailer = require('nodemailer');
} catch (e) {
    nodemailer = null;
}

function getSmtpConfig() {
    const user = (process.env.SMTP_USER || '').trim();
    const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
    const host = (process.env.SMTP_HOST || (user.toLowerCase().endsWith('@gmail.com') ? 'smtp.gmail.com' : '')).trim();
    const port = Number(process.env.SMTP_PORT || 465);
    const from = (process.env.SMTP_FROM || (user ? `Wallet <${user}>` : '')).trim();

    return { user, pass, host, port, from };
}

function isEmailConfigured() {
    const cfg = getSmtpConfig();
    return Boolean(nodemailer && cfg.user && cfg.pass && cfg.host);
}

async function sendPasswordResetOtpEmail({ to, username, otp }) {
    const cfg = getSmtpConfig();
    if (!nodemailer || !cfg.user || !cfg.pass || !cfg.host) {
        const err = new Error('Email service is not configured on the server.');
        err.code = 'EMAIL_NOT_CONFIGURED';
        throw err;
    }

    const transporter = nodemailer.createTransport({
        host: cfg.host,
        port: cfg.port,
        secure: cfg.port === 465,
        auth: {
            user: cfg.user,
            pass: cfg.pass
        }
    });

    const safeName = username || 'there';
    const subject = 'Wallet — Password Reset Code';
    const text = [
        `Hi ${safeName},`,
        '',
        `Your Wallet password reset verification code is: ${otp}`,
        '',
        'This code expires in 10 minutes. If you did not request a password reset, you can safely ignore this email.',
        '',
        '— Wallet Security'
    ].join('\n');

    const html = `
        <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #0B0B0D; color: #F4F4F5; border-radius: 16px; border: 1px solid #27272A;">
            <h2 style="margin: 0 0 12px; font-size: 18px; color: #FFFFFF;">Password Reset Verification</h2>
            <p style="margin: 0 0 16px; font-size: 14px; color: #A1A1AA; line-height: 1.5;">
                Hi <strong style="color: #FFFFFF;">${safeName}</strong>, use the 6-digit code below to reset your Wallet password:
            </p>
            <div style="background: #18181B; border: 1px solid #3F3F46; border-radius: 12px; padding: 16px; text-align: center; margin-bottom: 16px;">
                <span style="font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #FFFFFF;">${otp}</span>
            </div>
            <p style="margin: 0; font-size: 12px; color: #71717A; line-height: 1.5;">
                This code expires in 10 minutes. If you did not request this, please ignore this email.
            </p>
        </div>
    `;

    await transporter.sendMail({
        from: cfg.from,
        to,
        subject,
        text,
        html
    });
}

module.exports = {
    isEmailConfigured,
    sendPasswordResetOtpEmail
};
