require('dotenv').config();

// Comprehensive environment variable validation
const requiredEnvVars = [
    'MONGODB_URI',
    'JWT_SECRET',
    ...(process.env.NODE_ENV === 'production' ? ['FRONTEND_URL'] : [])
];

const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);
if (missingEnvVars.length > 0) {
    console.error(`\n✗ ERROR: Missing required environment variables:`);
    missingEnvVars.forEach(v => console.error(`  - ${v}`));
    console.error('\n✓ Please add these to your .env file\n');
    process.exit(1);
}

// Validate Node.js version
const nodeVersion = parseInt(process.version.split('.')[0].substring(1));
if (nodeVersion < 18) {
    console.error('✗ ERROR: Node.js v18+ required. Current:', process.version);
    process.exit(1);
}

// Uncaught Exception Handler
process.on('uncaughtException', (err) => {
    console.error('\n✗ UNCAUGHT EXCEPTION! 💥 Shutting down...');
    console.error('Name:', err.name);
    console.error('Message:', err.message);
    console.error('Stack:', err.stack);
    process.exit(1);
});

const app = require('./app');
const connectDB = require('./database/connection');

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Connect to MongoDB and start server
let server;
const startServer = async () => {
    try {
        console.log('\n🚀 Starting MediQueue Backend Server...');
        console.log(`   Environment: ${NODE_ENV}`);
        console.log(`   Node.js: ${process.version}`);
        console.log(`   Port: ${PORT}\n`);
        
        // Connect to MongoDB
        await connectDB();
        
        // Start server
        server = app.listen(PORT, () => {
            console.log(`\n✓ Server running on http://localhost:${PORT}`);
            console.log(`✓ Health check: http://localhost:${PORT}/health`);
            console.log(`✓ API docs: http://localhost:${PORT}/api/\n`);
        });
        
        // Graceful shutdown handler
        process.on('SIGTERM', () => {
            console.log('\n📢 SIGTERM received, shutting down gracefully...');
            server.close(() => {
                console.log('✓ Server closed');
                process.exit(0);
            });
        });
        
    } catch (error) {
        console.error('\n✗ Failed to start server:');
        console.error('Error:', error.message);
        process.exit(1);
    }
};

startServer();

// Unhandled Rejection Handler
process.on('unhandledRejection', (err) => {
    console.error('\n✗ UNHANDLED REJECTION! 💥 Shutting down...');
    console.error('Name:', err.name);
    console.error('Message:', err.message);
    console.error('Stack:', err.stack);
    if (server) {
        server.close(() => {
            process.exit(1);
        });
    } else {
        process.exit(1);
    }
});

// Formatting checked