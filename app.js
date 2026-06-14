const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

// Initialize app
const app = express();

const parseOrigins = (value = '') =>
    value
        .split(',')
        .map(origin => origin.trim().replace(/\/$/, ''))
        .filter(Boolean);

const allowedOrigins = [
    ...(process.env.NODE_ENV === 'production' ? [] : ['http://localhost:3000']),
    ...parseOrigins(process.env.FRONTEND_URL),
    ...parseOrigins(process.env.CLIENT_URL)
];

const allowedOriginSet = new Set(allowedOrigins);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true);
        }

        const normalizedOrigin = origin.replace(/\/$/, '');
        if (allowedOriginSet.has(normalizedOrigin)) {
            return callback(null, true);
        }

        return callback(new Error('CORS policy: Origin not allowed.'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(cookieParser());

// Security Middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", "data:", "https:"],  // Allow external images
            fontSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'", "http:", "https:"],
            frameSrc: ["'self'", "https:"]
        }
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' }  // Allow cross-origin images
}));
app.use(compression());

// Logging Middleware
if (process.env.NODE_ENV !== 'test') {
    app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// Rate Limiting
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,  // 15 minutes
    max: 100,                   // Requests per window
    message: 'Too many requests, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.path === '/health'  // Don't rate limit health checks
});
app.use('/api/', apiLimiter);

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/tutors', require('./routes/tutorRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));

// Chrome DevTools manifest endpoint (prevents 404 errors)
app.get('/.well-known/appspecific/com.chrome.devtools.json', (req, res) => {
    res.status(200).json({
        version: 1,
        commands: []
    });
});

// Health Check Endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        message: 'MediQueue Tutor Booking Platform API is running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development',
        version: '1.0.0'
    });
});

// Welcome Endpoint
app.get('/api', (req, res) => {
    res.status(200).json({
        name: 'MediQueue Backend API',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            tutors: '/api/tutors',
            bookings: '/api/bookings',
            health: '/health'
        },
        documentation: 'See API routes for details'
    });
});

// Global Error Handlers (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

// Formatting checked