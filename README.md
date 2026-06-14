# MediQueue Server

## Project Overview
MediQueue Server is the backend API for the MediQueue tutoring and booking platform. It exposes secure REST endpoints for authentication, tutor management, and booking workflows.

## Features
- JWT and cookie-based authentication
- Tutor CRUD and search endpoints
- Booking management endpoints
- MongoDB Atlas integration
- Rate limiting, CORS, and security middleware

## Tech Stack
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT
- Better Auth
- Render deployment

## Installation
```bash
cd server
npm install
npm run dev
```

## Environment Variables
Create a `.env` file with:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_atlas_uri
JWT_SECRET=your_jwt_secret
BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:5000
FRONTEND_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

## API Information
Base URL:
```text
http://localhost:5000/api
```
Available areas:
- `/api/auth`
- `/api/tutors`
- `/api/bookings`
- `/health`

## Deployment Instructions
1. Run `npm run verify` to confirm configuration.
2. Deploy the API to Render.
3. Update environment variables in the hosting platform.

## Live Links
- Backend API: https://mediqueue-server.onrender.com/

<!-- Last Checked: June 2026 -->