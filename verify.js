#!/usr/bin/env node

/**
 * MediQueue Backend Verification Script
 * Checks all critical components before startup
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');

console.log('\n' + '='.repeat(60));
console.log('🔍 MediQueue Backend Pre-Startup Verification');
console.log('='.repeat(60) + '\n');

let passedChecks = 0;
let failedChecks = 0;

// Helper functions
function checkPass(message) {
    console.log(`✅ ${message}`);
    passedChecks++;
}

function checkFail(message, details = '') {
    console.log(`❌ ${message}`);
    if (details) console.log(`   └─ ${details}`);
    failedChecks++;
}

function checkWarn(message, details = '') {
    console.log(`⚠️  ${message}`);
    if (details) console.log(`   └─ ${details}`);
}

// 1. Check Node.js Version
console.log('📦 System Check:');
const nodeVersion = parseInt(process.version.split('.')[0].substring(1));
if (nodeVersion >= 18) {
    checkPass(`Node.js ${process.version}`);
} else {
    checkFail(`Node.js ${process.version} (requires v18+)`);
}

// 2. Check .env File
console.log('\n📄 Configuration Check:');
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
    checkPass('.env file exists');
} else {
    checkFail('.env file not found');
}

// 3. Check Environment Variables
console.log('\n🔑 Environment Variables:');
const requiredEnvVars = [
    'MONGODB_URI',
    'JWT_SECRET',
    'FRONTEND_URL'
];

requiredEnvVars.forEach(envVar => {
    if (process.env[envVar]) {
        checkPass(`${envVar}`);
    } else {
        checkFail(`${envVar} is missing`);
    }
});

// 4. Check MongoDB URI Format
console.log('\n🗄️  MongoDB Configuration:');
const mongoUri = process.env.MONGODB_URI;
if (mongoUri) {
    if (mongoUri.startsWith('mongodb+srv://')) {
        checkPass('MongoDB Atlas SRV connection string');
    } else {
        checkWarn('MongoDB URI format unusual', 'Should start with mongodb+srv://');
    }
    
    if (mongoUri.includes('retryWrites=true')) {
        checkPass('retryWrites enabled');
    } else {
        checkWarn('retryWrites not in connection string');
    }
    
    if (mongoUri.includes('w=majority')) {
        checkPass('Write concern w=majority set');
    } else {
        checkWarn('w=majority not in connection string');
    }
} else {
    checkFail('MONGODB_URI not configured');
}

// 5. Check Dependencies
console.log('\n📚 Dependencies Check:');
const packageJsonPath = path.join(__dirname, 'package.json');
try {
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    const criticalDeps = [
        'mongoose',
        'express',
        'jsonwebtoken',
        'bcrypt',
        'cors',
        'helmet',
        'compression',
        'dotenv',
        'cookie-parser'
    ];
    
    criticalDeps.forEach(dep => {
        if (packageJson.dependencies[dep]) {
            checkPass(`${dep}: ${packageJson.dependencies[dep]}`);
        } else {
            checkFail(`${dep} not installed`);
        }
    });
} catch (error) {
    checkFail('Could not read package.json');
}

// 6. Check File Structure
console.log('\n📁 File Structure:');
const requiredFiles = [
    './database/connection.js',
    './models/User.js',
    './models/Tutor.js',
    './models/Booking.js',
    './routes/authRoutes.js',
    './routes/tutorRoutes.js',
    './routes/bookingRoutes.js',
    './controllers/authController.js',
    './controllers/tutorController.js',
    './controllers/bookingController.js',
    './middleware/authMiddleware.js',
    './middleware/errorHandler.js'
];

requiredFiles.forEach(file => {
    const fullPath = path.join(__dirname, file);
    if (fs.existsSync(fullPath)) {
        checkPass(file);
    } else {
        checkFail(`${file} not found`);
    }
});

// Summary
console.log('\n' + '='.repeat(60));
console.log('📊 Verification Summary');
console.log('='.repeat(60));
console.log(`✅ Passed: ${passedChecks}`);
console.log(`❌ Failed: ${failedChecks}`);
console.log(`⚠️  Warnings: Check logs above\n`);

if (failedChecks === 0) {
    console.log('✨ All checks passed! Ready to start the server.\n');
    console.log('Next: npm start\n');
    process.exit(0);
} else {
    console.log('⚠️  Fix the above issues before starting the server.\n');
    process.exit(1);
}
