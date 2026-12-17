require('dotenv').config();
const dns = require('dns');
try {
    dns.setServers(['8.8.8.8', '8.8.4.4']);
} catch (e) {
    // Ignore if custom DNS not supported
}
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const transactions = require('./routes/transactions');
const auth = require('./routes/auth');
const subscriptions = require('./routes/subscriptions');
const { sanitizeInput } = require('./middleware/security');

const path = require('path');
const fs = require('fs');

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Security Headers
app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// Strict CORS configuration (Vercel production domain & Capacitor origins)
const allowedOrigins = new Set([
    'https://wallet-ochre-tau.vercel.app',
    'capacitor://localhost',
    'https://localhost',
    'http://localhost'
]);
if (process.env.CORS_ORIGIN) {
    process.env.CORS_ORIGIN.split(',')
        .map(o => o.trim())
        .filter(Boolean)
        .forEach(o => allowedOrigins.add(o));
}
if (process.env.NODE_ENV !== 'production') {
    allowedOrigins.add('http://localhost:8000');
    allowedOrigins.add('http://127.0.0.1:8000');
}

const corsOptions = {
    origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin)) {
            return callback(null, true);
        }
        return callback(new Error('CORS_NOT_ALLOWED'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// Request body size limits (100kb default; 5mb only for POST /api/transactions screenshot uploads)
const smallJsonParser = express.json({ limit: '100kb' });
const largeTxJsonParser = express.json({ limit: '5mb' });
app.use((req, res, next) => {
    if (req.path === '/api/transactions' && req.method === 'POST') {
        return largeTxJsonParser(req, res, next);
    }
    return smallJsonParser(req, res, next);
});
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// Strip unsafe MongoDB operators ($ / .) from body, query, and params
app.use(sanitizeInput);

// Rate limiting
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 25,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: 'Too many authentication attempts. Please try again later.'
    }
});

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: 'Too many requests. Please slow down and try again.'
    }
});

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/forgot-email', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);
app.use('/api', apiLimiter);

// Serve static files
app.use(express.static(path.join(__dirname, 'public'), { redirect: false }));

// DB & JWT Config validation
const rawMongoUri = process.env.MONGO_URI;
const dbUri = (rawMongoUri || '').trim();
const jwtSecret = (process.env.JWT_SECRET || '').trim();

if (!dbUri) {
    console.error('[Configuration Error] FATAL: MONGO_URI environment variable is missing or empty.');
}
if (!jwtSecret) {
    console.error('[Configuration Error] FATAL: JWT_SECRET environment variable is missing or empty.');
}

// Connect to Mongo (cached for serverless)
const connectDB = async () => {
    if (mongoose.connection.readyState >= 1) return;
    if (!dbUri) {
        throw new Error('MONGO_URI environment variable is missing.');
    }

    const afterAt = dbUri.split('@')[1] || '';
    const pathPart = afterAt.split('?')[0];
    const dbPart = pathPart.includes('/') ? pathPart.substring(pathPart.indexOf('/') + 1).trim() : '';

    const options = {};
    if (!dbPart) {
        options.dbName = 'wallet';
    }

    await mongoose.connect(dbUri, options);
    const dbName = mongoose.connection.name;
    console.log(`[Database] Connected (${dbName === 'wallet-dev' ? 'development' : 'production'})`);
};

// Ensure DB is connected before handling protected/API requests
app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (err) {
        console.error('MongoDB connection error:', err);
        res.status(503).json({
            success: false,
            error: 'Service temporarily unavailable. Please try again shortly.'
        });
    }
});

// Use Routes
app.use('/api/transactions', transactions);
app.use('/api/auth', auth);
app.use('/api/subscriptions', subscriptions);

// Global error handler (never leaks stack traces, paths, or DB details)
app.use((err, req, res, next) => {
    if (err && err.message === 'CORS_NOT_ALLOWED') {
        return res.status(403).json({ success: false, error: 'Origin not allowed' });
    }
    if (err && err.type === 'entity.too.large') {
        return res.status(413).json({ success: false, error: 'Request payload is too large' });
    }
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ success: false, error: 'Invalid JSON payload' });
    }
    console.error('Unhandled server error:', err);
    return res.status(500).json({ success: false, error: 'Internal server error' });
});

const port = process.env.PORT || 8000;
const host = process.env.HOST || '0.0.0.0';

if (require.main === module) {
    app.listen(port, host, () => {
        console.log(`Server started on port ${port} (listening on ${host})`);
    });
}

module.exports = app;
