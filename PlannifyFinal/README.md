# Plannify Events — Full Stack Project

> BICT 413 · Laikipia University · Zablon Omondi · SC/ICT/1302/22

## Quick Start

### Backend (Terminal 1)
```cmd
cd backend
npm install
npm run dev
```
Runs on: http://localhost:5000
Health check: http://localhost:5000/health

### Frontend Web (Terminal 2)
```cmd
cd frontend
npm install
npx expo start --web
```
Opens at: http://localhost:8081

## Firebase Config
- Frontend: `frontend/src/services/firebase.js` — already configured
- Backend:  `backend/serviceAccount.json` — already configured

## User Roles
- **Attendee**: Browse events, book tickets, view QR tickets
- **Organizer**: Create/manage events, view bookings, manage budget

## Test Accounts
Register new accounts at the login screen and select your role.
