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

    const safeName = (username || 'there').replace(/[<>&"']/g, '');
    const subject = `Your Wallet verification code: ${otp}`;
    const text = [
        `Hi ${safeName},`,
        '',
        `Your Wallet password reset verification code is: ${otp}`,
        '',
        'This code expires in 10 minutes. If you did not request a password reset, you can safely ignore this email.',
        '',
        'Wallet App'
    ].join('\n');

    const html = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #FFFFFF; color: #18181B; border-radius: 12px; border: 1px solid #E4E4E7;">
            <h2 style="margin: 0 0 12px; font-size: 18px; color: #111827;">Password Reset Verification</h2>
            <p style="margin: 0 0 16px; font-size: 14px; color: #3F3F46; line-height: 1.5;">
                Hi <strong>${safeName}</strong>, enter the 6-digit code below in the Wallet app to reset your password:
            </p>
            <div style="background: #F4F4F5; border: 1px solid #D4D4D8; border-radius: 10px; padding: 16px; text-align: center; margin-bottom: 16px;">
                <span style="font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #111827;">${otp}</span>
            </div>
            <p style="margin: 0; font-size: 12px; color: #71717A; line-height: 1.5;">
                This code expires in 10 minutes. If you did not request this, you can safely ignore this email.
            </p>
        </div>
    `;

    const info = await transporter.sendMail({
        from: cfg.from,
        replyTo: cfg.user,
        to,
        subject,
        text,
        html
    });

    return info;
}

module.exports = {
    isEmailConfigured,
    sendPasswordResetOtpEmail
};
