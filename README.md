# Educational Certificate Verification System Using Blockchain

This project provides a full stack Ethereum-based certificate issuance and verification system.

## Components
- Smart contracts (Hardhat)
- Backend API (Node.js + Express)
- Frontend UI (React + Vite)
- MongoDB database
- Admin dashboard and user portal

## Setup

### 1) Install dependencies
- Root (Hardhat): install dependencies in the project root.
- Backend: install dependencies in backend.
- Frontend: install dependencies in frontend.

### 2) Configure environment
- Copy .env.example to .env in the project root and fill values.
- Copy backend/.env.example to backend/.env and fill values.

### 3) Start MongoDB
- Ensure MongoDB is running locally.

### 4) Run local blockchain
- Start a local Hardhat node.

### 5) Compile and deploy
- Compile the contract.
- Deploy to the local network.
- Update CONTRACT_ADDRESS in .env and backend/.env.

### 6) Start backend
- Run the backend server.

### 7) Start frontend
- Run the frontend dev server.

## API
- POST /auth/login
- POST /issue
- GET /verify
- POST /verify-image
- GET /certificates/:hash/image
- GET /admin/certificates
- PATCH /admin/certificates/:hash/status
- DELETE /admin/certificates/:hash
- GET /admin/users
- POST /admin/users
- PATCH /admin/users/:id

## Notes
- Certificate hash is computed from student name, course name, institution, certificate ID, issue date, and grade.
- Generated certificate images include a QR code of the certificate hash.
- Revoking a certificate disables verification via the admin dashboard (blockchain record remains).
- Replace placeholder values in .env files before running.
- Login passwords are stored with SHA-256 hashing + salt in MongoDB.
- A default admin user is auto-created from backend env (`DEFAULT_ADMIN_USERNAME`, `DEFAULT_ADMIN_PASSWORD`).
- Restarting `hardhat node` resets blockchain state; this is expected in local development.
- Private keys should be stored in environment variables (or a secret manager), not in the database.
- `scripts/deploy.js` now auto-updates `CONTRACT_ADDRESS` in root `.env` and `backend/.env` after each deploy.

## Certificate Template
- The backend uses the SVG file at the project root named `Certificate Formate.svg`.
- Set `CERT_TEMPLATE_PATH` in backend .env to use a different SVG file.
- Certificate fields used in the template: student name, course name, course start date, course end date, issued by (employee), and head of program.


Use these commands every time you start the project (run each in its own terminal):

1) Local blockchain (project root):
```
npx.cmd hardhat node
```

2) Compile + deploy (project root):
```
npm.cmd run compile
npm.cmd run deploy
```

This keeps your app in sync after every local chain restart.

3) Backend API (backend folder):
```
npm.cmd run dev
```

4) Frontend UI (frontend folder):
```
npm.cmd run dev
```

Open the app at http://localhost:5173."# Blockchain-Based-Certificate-Verification-System" 
