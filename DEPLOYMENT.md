# 🌐 Production Deployment Guide - Render & Vercel

## Pre-Deployment Checklist

### Backend Readiness (Render.com)

- [x] MongoDB Atlas cluster created and verified
- [x] All environment variables configured
- [x] TLS/SSL connection working locally
- [x] Health check endpoint tested
- [x] Error handling comprehensive
- [x] Rate limiting configured
- [x] CORS properly set up
- [x] Security headers (helmet) enabled
- [x] Graceful shutdown handler added

### Frontend Readiness (Vercel)

- [x] Environment variables configured
- [x] API routing set up (next.config.mjs)
- [x] Authentication flow tested
- [x] Responsive design verified
- [x] Dark/light mode working
- [x] Protected routes implemented

---

## 🔐 Security: Pre-Production Actions

### 1. **Generate New JWT Secrets** (CRITICAL)

```bash
# Generate strong random secrets
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy these values for:
- `JWT_SECRET`
- `BETTER_AUTH_SECRET`

### 2. **Update MongoDB Atlas Security**

1. Go to MongoDB Atlas → Security → Network Access
2. Remove `0.0.0.0/0` (allow all)
3. Add only your office/home IPs and Render.com IP ranges:
   - `0.0.0.0/0` temporarily for Render testing (NOT for production)
   - Or whitelist specific Render.com IPs

4. Go to Database Access
5. Change password for `<database-user>`:
   - Click "Edit" → "Edit Password"
   - Generate secure password
   - Click "Autogenerate Secure Password"
   - Copy and save somewhere secure

6. Update MONGODB_URI in production .env with new password

### 3. **Google OAuth Configuration** (Already done)

✅ OAuth 2.0 credentials created
✅ Client ID: `<google-client-id>.apps.googleusercontent.com`
✅ Client Secret: Stored securely

**For Production:**
- Add Redirect URIs to Google Console:
  - `https://your-backend-url/api/auth/callback/google`
  - `https://your-frontend-url/api/auth/callback/google`

---

## 🚀 Deploy to Render.com (Backend)

### Step 1: Create Render Account

1. Go to [render.com](https://render.com)
2. Click "Sign Up"
3. Connect GitHub account

### Step 2: Create Web Service

1. Click "New +" → "Web Service"
2. Select your GitHub repository
3. Configure:

```
Name: mediqueue-backend
Environment: Node
Build Command: npm install
Start Command: npm start
Plan: Free (or upgrade as needed)
```

### Step 3: Add Environment Variables

Click "Environment" and add:

```
PORT=5000
NODE_ENV=production

MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/mediqueue?retryWrites=true&w=majority

JWT_SECRET=<secure-random-secret>
BETTER_AUTH_SECRET=YOUR_NEW_BETTER_AUTH_SECRET_FROM_ABOVE
BETTER_AUTH_URL=https://mediqueue-backend-render.onrender.com

GOOGLE_CLIENT_ID=<google-client-id>.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=<google-client-secret>

FRONTEND_URL=https://your-vercel-url.vercel.app
```

### Step 4: Deploy

1. Click "Create Web Service"
2. Wait for deployment (2-5 minutes)
3. Copy your backend URL: `https://mediqueue-backend-render.onrender.com`

### Step 5: Verify Backend

```bash
curl https://mediqueue-backend-render.onrender.com/health

# Should return:
{
  "status": "ok",
  "message": "MediQueue Tutor Booking Platform API is running",
  "environment": "production",
  "version": "1.0.0"
}
```

---

## 🌐 Deploy to Vercel (Frontend)

### Step 1: Create Vercel Account

1. Go to [vercel.com](https://vercel.com)
2. Click "Sign Up"
3. Connect GitHub account

### Step 2: Import Project

1. Click "New Project"
2. Select your GitHub repository
3. Configure:

```
Framework: Next.js
Root Directory: Client
```

### Step 3: Add Environment Variables

Under "Environment Variables":

```
NEXT_PUBLIC_API_URL=https://mediqueue-backend-render.onrender.com
NEXT_PUBLIC_APP_URL=https://your-vercel-deployment.vercel.app
```

### Step 4: Deploy

1. Click "Deploy"
2. Wait for deployment (2-3 minutes)
3. Get your frontend URL from Vercel dashboard

### Step 5: Verify Frontend

Open `https://your-vercel-deployment.vercel.app` in browser

Should show:
- ✅ MediQueue home page loading
- ✅ Hero slider working
- ✅ Featured tutors section (with spinner while loading)
- ✅ Navigation working
- ✅ Login/Register buttons visible

---

## 🔗 Post-Deployment Configuration

### Update Backend Environment Variables

1. Go to Render → Mediqueue-backend → Environment
2. Update `FRONTEND_URL` with your Vercel URL:
   ```
   FRONTEND_URL=https://your-vercel-deployment.vercel.app
   ```
3. Redeploy (click "Redeploy")

### Update Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select your project
3. Go to "APIs & Services" → "Credentials"
4. Click your OAuth 2.0 Client ID
5. Under "Authorized redirect URIs", add:
   ```
   https://mediqueue-backend-render.onrender.com/api/auth/callback/google
   https://your-vercel-deployment.vercel.app/api/auth/callback/google
   ```
6. Click "Save"

---

## 🧪 Production Testing

### 1. **Test Health Endpoint**

```bash
curl https://your-render-backend.onrender.com/health
```

✅ Should return 200 OK

### 2. **Test Frontend → Backend Connection**

1. Open frontend: `https://your-vercel-deployment.vercel.app`
2. Open DevTools Console (F12)
3. You should NOT see CORS errors
4. Try visiting `/tutors` - should load (empty list is fine)

### 3. **Test Authentication Flow**

1. Click "Register" button
2. Fill in form (name, email, password)
3. Submit
4. Should redirect to home or dashboard
5. Check DevTools Network tab - no errors

### 4. **Test Google Login**

1. Click "Continue with Google"
2. Select Google account
3. Should authenticate and redirect
4. Check DevTools Network tab - no errors

### 5. **Test Dark Mode**

1. Click theme toggle
2. Page should switch between light/dark
3. Should persist on refresh

---

## 📊 Monitoring Checklist

### Render Backend

- [ ] Monitor "Metrics" tab for CPU/Memory usage
- [ ] Check "Logs" for errors
- [ ] Set up alerts for service downtime
- [ ] Monitor database connection pool
- [ ] Track API response times

### Vercel Frontend

- [ ] Monitor "Analytics" for page load times
- [ ] Check "Deployments" for build errors
- [ ] Set up Web Vitals monitoring
- [ ] Monitor error rates

### MongoDB Atlas

- [ ] Monitor Cluster Metrics
- [ ] Check Database Activity
- [ ] Review Performance Advisor
- [ ] Monitor Storage usage
- [ ] Review Access Logs

---

## 🆘 Production Troubleshooting

### Backend Won't Deploy

1. Check Render logs for errors
2. Verify all environment variables are set
3. Verify `.env` file not committed to git
4. Check package.json has "start" script
5. Re-trigger deployment

### "CORS policy violation" Error

1. Verify FRONTEND_URL in backend env vars
2. Verify frontend URL is deployed on Vercel
3. Restart backend (redeploy on Render)
4. Clear browser cache

### MongoDB Connection Failed

1. Verify MONGODB_URI in production env vars
2. Check MongoDB Atlas IP whitelist includes Render.com
3. Verify password doesn't have special characters that need URL encoding
4. Test with MongoDB CLI to verify credentials

### Google Login Not Working

1. Verify redirect URIs in Google Console match your URLs
2. Verify GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in env vars
3. Check DevTools Network tab for auth requests
4. Verify cookies are being sent (CORS credentials: true)

---

## 🎯 Performance Optimization

### Backend (Render)

- [x] Connection pooling enabled (2-10 connections)
- [x] Rate limiting configured (100/15min)
- [x] Compression enabled (gzip)
- [x] Cache headers set
- [x] Error handling optimized

### Frontend (Vercel)

- [x] Image optimization enabled
- [x] Code splitting implemented
- [x] Lazy loading for routes
- [x] Static generation where possible
- [x] Cache busting for new deployments

---

## 📋 Production Deployment Checklist

### Before Going Live

- [ ] All environment variables set correctly
- [ ] New JWT secrets generated and deployed
- [ ] MongoDB password changed in production
- [ ] Google OAuth URIs updated
- [ ] IP whitelist restricted to known IPs
- [ ] HTTPS enforced on frontend
- [ ] Security headers verified
- [ ] CORS configured for production URLs
- [ ] Error logging set up
- [ ] Monitoring alerts configured
- [ ] Backup strategy for MongoDB
- [ ] Database read replicas considered
- [ ] Load testing completed

### After Deployment

- [ ] Test all user flows end-to-end
- [ ] Verify authentication works
- [ ] Check Google OAuth
- [ ] Test add/edit/delete tutor
- [ ] Test booking flow
- [ ] Verify email notifications (if implemented)
- [ ] Check dark mode
- [ ] Test on mobile devices
- [ ] Verify SEO metadata
- [ ] Test performance with tools like GTmetrix

---

## 🎉 Success Indicators

✅ Backend health check returns 200 OK  
✅ Frontend loads without CORS errors  
✅ Can register and login  
✅ Can view tutors list  
✅ Can add new tutor  
✅ Can book a session  
✅ Can cancel booking  
✅ Dark mode works  
✅ Responsive on all devices  
✅ Performance score >85%  

---

**You're now ready for production deployment!** 🚀

<!-- Formatting checked -->