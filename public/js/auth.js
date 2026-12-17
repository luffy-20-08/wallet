function getAuthApiUrl(endpoint) {
    if (typeof window !== 'undefined' && typeof window.apiUrl === 'function') {
        return window.apiUrl(`/api/auth${endpoint}`);
    }
    return `/api/auth${endpoint}`;
}

async function parseResponseSafely(res) {
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
        return await res.json();
    }
    const rawText = await res.text();
    if (rawText.trim().startsWith('<')) {
        throw new Error(`Cannot reach backend API (status ${res.status}). Please ensure backend is running at ${window.APP_CONFIG ? window.APP_CONFIG.getApiBaseUrl() : 'configured URL'}`);
    }
    throw new Error(rawText || `Request failed with status ${res.status}`);
}

// Register User
async function registerUser(username, email, password, recoveryPin = '') {
    const payload = { username, email, password };
    if (recoveryPin) {
        payload.recoveryPin = recoveryPin;
    }

    const res = await fetch(getAuthApiUrl('/register'), {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    const data = await parseResponseSafely(res);

    if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify({ username: data.username, email: data.email }));
        window.location.href = 'index.html';
    } else {
        throw new Error(data.error || 'Registration failed');
    }
}

// Recover Registered Gmail/Email
async function recoverForgotEmail(username, password) {
    const res = await fetch(getAuthApiUrl('/forgot-email'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });
    const data = await parseResponseSafely(res);
    if (!data.success) {
        throw new Error(data.error || 'Unable to recover email');
    }
    return data;
}

// Check available password recovery options
async function getRecoveryOptions() {
    const res = await fetch(getAuthApiUrl('/recovery-options'));
    return await parseResponseSafely(res);
}

// Send 6-digit password reset OTP via Email
async function sendPasswordResetOtp(identifier, requireExactEmail = false) {
    const res = await fetch(getAuthApiUrl('/forgot-password/send-otp'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, requireExactEmail })
    });
    const data = await parseResponseSafely(res);
    if (!data.success) {
        const err = new Error(data.error || 'Unable to send verification code');
        err.code = data.code;
        err.retryAt = data.retryAt;
        throw err;
    }
    return data;
}

// Reset Password with Email OTP
async function resetPasswordWithOtp(identifier, otp, newPassword) {
    const res = await fetch(getAuthApiUrl('/forgot-password/reset-with-otp'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, otp, newPassword })
    });
    const data = await parseResponseSafely(res);
    if (!data.success) {
        const err = new Error(data.error || 'Unable to reset password');
        err.code = data.code;
        err.retryAt = data.retryAt;
        throw err;
    }
    return data;
}

// Reset Password with confirmed Gmail + OTP + Recovery PIN
async function resetPasswordWithPin(email, otp, recoveryPin, newPassword) {
    const res = await fetch(getAuthApiUrl('/forgot-password/reset-with-pin'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, recoveryPin, newPassword })
    });
    const data = await parseResponseSafely(res);
    if (!data.success) {
        const err = new Error(data.error || 'Unable to reset password');
        err.code = data.code;
        err.retryAt = data.retryAt;
        err.remainingAttempts = data.remainingAttempts;
        throw err;
    }
    return data;
}

// Login User
async function loginUser(email, password) {
    const res = await fetch(getAuthApiUrl('/login'), {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
    });

    const data = await parseResponseSafely(res);

    if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify({ username: data.username, email: data.email }));
        window.location.href = 'index.html';
    } else {
        throw new Error(data.error || 'Login failed');
    }
}

// Logout User
async function logout() {
    const token = localStorage.getItem('token');
    if (token) {
        try {
            await fetch(getAuthApiUrl('/logout'), {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
        } catch (e) {
            // Proceed with local logout regardless of network status
        }
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

// Check if user is logged in
function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        if (typeof window !== 'undefined' && window.__pendingShareIntent) {
            try {
                localStorage.setItem('pending_share_payload', JSON.stringify(window.__pendingShareIntent));
            } catch (e) {}
        }
        window.location.href = 'login.html';
    }
}
