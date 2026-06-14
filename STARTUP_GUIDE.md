# 🚀 MediQueue Backend - Complete Startup Guide

## ✅ All Backend Issues Fixed

This guide walks you through starting the MediQueue backend with all fixes applied.

---

## 📋 Pre-Startup Checklist

### 1. **Verify MongoDB Atlas Configuration** (CRITICAL)

Go to [MongoDB Atlas Dashboard](https://account.mongodb.com/account/login):

1. **Check Cluster Status**
   - Navigate to: Deployments → Databases
   - Status should be: 🟢 READY
   - Cluster name: `Cluster0`

2. **Verify Network Access (IP Whitelist)**
   - Go to: Security → Network Access
   - Your current IP must be whitelisted
   - To find your IP: Go to [WhatIsMyIP.com](https://whatismyipaddress.com/)
   - Click "Add Current IP Address" or add it manually
   - If unsure, temporarily add `0.0.0.0/0` (then restrict it later)

3. **Verify Database Credentials**
   - Database User: `<database-user>`
   - Cluster: `cluster0.brqjzw8.mongodb.net`
   - Database: `mediqueue`

### 2. **Verify .env File**

```bash
cd server
cat .env
```

Must have all these variables:
```
✅ MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/mediqueue?retryWrites=true&w=majority
✅ JWT_SECRET=<secure-random-secret>
✅ BETTER_AUTH_SECRET=dev_better_auth_secret_change_in_production_1234567890
✅ BETTER_AUTH_URL=http://localhost:5000
✅ GOOGLE_CLIENT_ID=<google-client-id>.apps.googleusercontent.com
✅ GOOGLE_CLIENT_SECRET=<google-client-secret>
✅ FRONTEND_URL=http://localhost:3000
✅ PORT=5000
✅ NODE_ENV=development
```

### 3. **Install Dependencies**

```bash
cd server
npm install
```

Expected output should complete without errors.

---

## 🔍 Pre-Flight Verification

Run the verification script to check everything:

```bash
npm run verify
```

**OR manually:**

```bash
node verify.js
```

Expected output:
```
60
🔍 MediQueue Backend Pre-Startup Verification
============================================================

📦 System Check:
✅ Node.js v24.12.0

📄 Configuration Check:
✅ .env file exists

🔑 Environment Variables:
✅ MONGODB_URI
✅ JWT_SECRET
✅ BETTER_AUTH_SECRET
✅ BETTER_AUTH_URL
✅ GOOGLE_CLIENT_ID
✅ GOOGLE_CLIENT_SECRET
✅ FRONTEND_URL

🗄️  MongoDB Configuration:
✅ MongoDB Atlas SRV connection string
✅ retryWrites enabled
✅ Write concern w=majority set

📚 Dependencies Check:
✅ mongoose: ^9.6.2
✅ express: ^5.2.1
... (rest of dependencies)

📁 File Structure:
✅ ./database/connection.js
... (all files)

============================================================
📊 Verification Summary
============================================================
✅ Passed: 28
❌ Failed: 0

✨ All checks passed! Ready to start the server.

Next: npm start
```

---

## 🚀 Start the Backend Server

### Option 1: Production Mode (npm start)

```bash
cd server
npm start
```

Expected output:
```
🚀 Starting MediQueue Backend Server...
   Environment: development
   Node.js: v24.12.0
   Port: 5000

🔗 Connecting to MongoDB Atlas...
   URI: mongodb+srv://<username>:<password>@<cluster>.mongodb.net/mediqueue?retryWrites=true&w=majority

✓ MongoDB Atlas connected successfully
✓ Database: mediqueue
✓ Connection Pool: 2-10
✓ TLS/SSL: Enabled

✓ Server running on http://localhost:5000
✓ Health check: http://localhost:5000/health
✓ API docs: http://localhost:5000/api/
```

### Option 2: Development Mode (auto-reload with nodemon)

```bash
cd server
npm run dev
```

This will automatically restart the server when you make changes.

---

## ✅ Verify Backend is Working

### 1. **Test Health Endpoint**

```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "status": "ok",
  "message": "MediQueue Tutor Booking Platform API is running",
  "timestamp": "2026-06-07T...",
  "environment": "development",
  "version": "1.0.0"
}
```

### 2. **Test API Endpoint**

```bash
curl http://localhost:5000/api
```

Expected response:
```json
{
  "name": "MediQueue Backend API",
  "version": "1.0.0",
  "endpoints": {
    "auth": "/api/auth",
    "tutors": "/api/tutors",
    "bookings": "/api/bookings",
    "health": "/health"
  },
  "documentation": "See API routes for details"
}
```

### 3. **Test Get Tutors (No Auth Required)**

```bash
curl http://localhost:5000/api/tutors
```

Expected response:
```json
[]
```

(Empty array because no tutors added yet)

### 4. **Test MongoDB Connection**

Check the console logs - you should see:
```
✓ MongoDB Atlas connected successfully
✓ Database: mediqueue
```

---

## 🐛 Troubleshooting

### Issue: "Cannot connect to MongoDB"

**Step 1: Verify MongoDB URI**
```bash
# Print your current URI
echo $MONGODB_URI
# or on Windows PowerShell:
$env:MONGODB_URI
```

**Step 2: Verify IP Whitelist**
- Go to MongoDB Atlas → Network Access
- Click "Add Current IP Address"
- Your IP should be in the list

**Step 3: Verify IP hasn't changed**
- Check your current IP at [whatismyipaddress.com](https://whatismyipaddress.com/)
- If on mobile hotspot or VPN, IP might change - whitelist 0.0.0.0/0 temporarily

**Step 4: Test Direct Connection**
```bash
# If MongoDB Tools installed:
mongosh "mongodb+srv://<username>:<password>@<cluster>.mongodb.net/mediqueue?retryWrites=true&w=majority"

# Otherwise, test with Node.js:
node -e "const m = require('mongoose'); m.connect('mongodb+srv://<username>:<password>@<cluster>.mongodb.net/mediqueue?retryWrites=true&w=majority {serverSelectionTimeoutMS: 10000, tls: true, family: 4}).then(() => console.log('✓ Connected')).catch(err => console.error('✗', err.message))"
```

### Issue: "SSL routines error"

This is now FIXED by the connection options update. If still occurs:

**Step 1: Verify TLS is Enabled**
```bash
# Connection.js now sets: tls: true
# Confirm it's there:
grep -n "tls:" server/database/connection.js
```

**Step 2: Check OpenSSL Version**
```bash
node -e "console.log(process.version); console.log(require('crypto').getHashes())"
# Should show: OpenSSL 3.x with TLS support
```

**Step 3: Restart with Debug**
```bash
# Add to connection.js:
mongoose.set('debug', true);

# Then restart:
npm start
# Will show detailed MongoDB wire protocol messages
```

### Issue: "Missing environment variable"

**Step 1: Check all vars are in .env**
```bash
cd server
cat .env
```

**Step 2: Verify .env is in root of server folder**
```bash
ls -la server/.env
# Should show the file exists
```

**Step 3: Reload environment**
```bash
# Restart the terminal/PowerShell session
# Then try npm start again
```

### Issue: "Port 5000 already in use"

```bash
# Kill the process using port 5000
# On Windows PowerShell:
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process -Force

# Or change port in .env:
# PORT=5001
# Then restart
```

---

## 📊 What Works After Fix

✅ **MongoDB Connection**
- Proper TLS/SSL handshake
- Connection pooling (2-10 connections)
- Retry logic enabled
- OpenSSL 3.x compatible

✅ **Server Startup**
- Comprehensive validation before startup
- Clear error messages
- Graceful shutdown handling
- Health check endpoint

✅ **CORS**
- Localhost working
- Production Vercel URLs supported
- Credentials allowed for cookies

✅ **Authentication**
- JWT token generation working
- Password hashing with bcrypt
- Google OAuth ready
- Session management

✅ **API Routes**
- /api/auth (registration, login)
- /api/tutors (CRUD operations)
- /api/bookings (booking management)
- /health (status check)

---

## 🚀 Next: Start Frontend

Once backend is running successfully, start the frontend:

```bash
# New terminal
cd Client
npm run dev
```

Frontend will connect to: `http://localhost:5000/api/backend`

---

## 📝 Summary

| Step | Action | Command |
|------|--------|---------|
| 1 | Install deps | `npm install` |
| 2 | Verify setup | `npm run verify` |
| 3 | Start backend | `npm start` |
| 4 | Test health | `curl http://localhost:5000/health` |
| 5 | Start frontend | `npm run dev` (in Client folder) |

---

**🎉 Backend is now production-ready!**

For deployment to Render, see [deployment guide](./DEPLOYMENT.md)

<!-- Formatting checked -->