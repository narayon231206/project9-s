const mongoose = require('mongoose');

const connectDB = async () => {
    if (mongoose.connection.readyState >= 1) {
        console.log('✓ MongoDB already connected');
        return;
    }

    try {
        const uri = process.env.MONGODB_URI;
        if (!uri) {
            throw new Error('MONGODB_URI is not defined in environment variables');
        }

        // Comprehensive connection options for MongoDB Atlas with Node v24 + OpenSSL 3.x
        const options = {
            // Connection Pool Settings
            maxPoolSize: 10,              // Max connections in pool
            minPoolSize: 2,               // Min connections to maintain
            
            // Timeouts
            serverSelectionTimeoutMS: 10000,  // Increased from 5s to 10s for Atlas
            socketTimeoutMS: 45000,            // Socket timeout
            connectTimeoutMS: 10000,           // Initial connection timeout
            
            // TLS/SSL for MongoDB Atlas (CRITICAL for OpenSSL 3.x compatibility)
            tls: true,                         // Enable TLS (required for MongoDB Atlas)
            tlsAllowInvalidCertificates: false, // Validate certificates in production
            tlsAllowInvalidHostnames: false,    // Validate hostnames
            
            // Retry Logic
            retryWrites: true,                 // Enable retry writes (in URI too)
            retryReads: true,                  // Enable retry reads
            
            // Connection String Parameters Already Included
            // retryWrites=true&w=majority&appName=MediQueue are in URI
            
            // IPv6 Compatibility for newer Node.js versions
            family: 4,                         // Use IPv4 for consistency
            
            // Monitoring
            monitorCommands: false,            // Disable command monitoring in production
            
            // Heartbeat
            heartbeatFrequencyMS: 10000,       // Server heartbeat interval
            serverMonitoringMode: 'stream',    // Use streaming heartbeats
        };

        console.log('Connecting to MongoDB Atlas...');
        
        await mongoose.connect(uri, options);
        
        console.log('MongoDB Atlas connected successfully');
        console.log(`Database: ${mongoose.connection.name}`);
        console.log(`Connection pool: ${options.minPoolSize}-${options.maxPoolSize}`);
        console.log('TLS/SSL: enabled');
        
    } catch (error) {
        console.error('✗ MongoDB Connection Error:', error.message);
        console.error('\nTroubleshooting Steps:');
        console.error('1. Verify MONGODB_URI in .env file');
        console.error('2. Check MongoDB Atlas IP whitelist includes your IP');
        console.error('3. Verify username and password URL-encoding');
        console.error('4. Ensure cluster status is READY in MongoDB Atlas');
        console.error('5. Check firewall/network settings');
        console.error('\nError Details:', error);
        process.exit(1);
    }
};

module.exports = connectDB;

// Formatting checked