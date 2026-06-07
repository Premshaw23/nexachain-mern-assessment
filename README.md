# NexaChain AI — Investment & Referral Platform

> MERN Stack Technical Assessment Submission  
> Built for Nexachain AI, Eco Space, Business Tower, Newtown, Kolkata

---

## 📁 Project Structure

```
nexachain/
├── backend/                     # Node.js + Express API Server
│   ├── config/
│   │   └── db.js                # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # Register, Login, GetMe
│   │   ├── dashboardController.js
│   │   ├── investmentController.js
│   │   └── referralController.js
│   ├── middleware/
│   │   ├── auth.js              # JWT protect middleware
│   │   └── errorHandler.js      # Global error handler
│   ├── models/
│   │   ├── User.js              # Task 1 — User schema
│   │   ├── Investment.js        # Task 1 — Investment schema
│   │   ├── ReferralIncome.js    # Task 1 — Referral/Level income
│   │   └── ROIHistory.js        # Task 1 — Daily ROI history
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── investmentRoutes.js
│   │   └── referralRoutes.js
│   ├── services/
│   │   ├── roiService.js        # Task 3 — Daily ROI business logic
│   │   ├── referralService.js   # Task 3 — Level income distribution
│   │   └── cronService.js       # Task 5 — node-cron scheduler
│   ├── .env.example
│   ├── package.json
│   └── server.js                # Entry point
│
└── frontend/                    # React Dashboard
    ├── src/
    │   ├── App.jsx              # Task 4 — Full dashboard UI
    │   ├── context/
    │   │   └── AuthContext.js   # Global auth state
    │   └── services/
    │       └── api.js           # Axios API service layer
    └── package.json
```

---

## 🚀 Project Setup

### Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- npm

### 1. Clone and Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment Variables

```bash
# In backend/, copy the example file
cp .env.example .env
```

Edit `.env`:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/nexachain
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 3. Run the Application

```bash
# Terminal 1 — Backend
cd backend
npm run dev      # or: npm start

# Terminal 2 — Frontend
cd frontend
npm start
```

- Backend API: `http://localhost:5000/api`
- Frontend: `http://localhost:3000`
- Health check: `http://localhost:5000/api/health`

---

## 🔐 Environment Variables

| Variable       | Description                          | Default                     |
|----------------|--------------------------------------|-----------------------------|
| PORT           | Express server port                  | 5000                        |
| MONGO_URI      | MongoDB connection string            | mongodb://localhost/nexachain|
| JWT_SECRET     | Secret key for JWT signing           | (required — change this!)   |
| JWT_EXPIRE     | JWT token expiry duration            | 7d                          |
| NODE_ENV       | Environment (development/production) | development                 |
| FRONTEND_URL   | Allowed CORS origin                  | http://localhost:3000       |

---

## 📡 API Documentation

All protected routes require the header:
```
Authorization: Bearer <your_jwt_token>
```

---

### 🔑 Authentication APIs

#### POST /api/auth/register
Register a new user.

**Request Body:**
```json
{
  "fullName": "Arjun Sharma",
  "email": "arjun@example.com",
  "mobile": "9876543210",
  "password": "securepass123",
  "referralCode": "NXC4F2ABCX"  // optional
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Registration successful.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "64a1f...",
      "fullName": "Arjun Sharma",
      "email": "arjun@example.com",
      "mobile": "9876543210",
      "referralCode": "NXC4F2ABCX",
      "walletBalance": 0,
      "accountStatus": "Active"
    }
  }
}
```

---

#### POST /api/auth/login
Login with email and password.

**Request Body:**
```json
{
  "email": "arjun@example.com",
  "password": "securepass123"
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { ... }
  }
}
```

---

#### GET /api/auth/me  🔒
Get the currently authenticated user's profile.

**Response 200:**
```json
{
  "success": true,
  "data": {
    "user": {
      "fullName": "Arjun Sharma",
      "email": "arjun@example.com",
      "walletBalance": 12450.75,
      "totalROIEarned": 8320.50,
      "totalLevelIncomeEarned": 4130.25,
      "referredBy": { "fullName": "Parent User", "email": "parent@email.com" }
    }
  }
}
```

---

### 💼 Investment APIs

#### GET /api/investments/plans
Get all available investment plans (public).

**Response 200:**
```json
{
  "success": true,
  "data": {
    "plans": [
      { "key": "STARTER", "planName": "Starter Plan", "durationDays": 30, "dailyROIPercentage": 0.5, "minAmount": 100 },
      { "key": "GROWTH", "planName": "Growth Plan", "durationDays": 60, "dailyROIPercentage": 1.0, "minAmount": 1000 },
      { "key": "PREMIUM", "planName": "Premium Plan", "durationDays": 90, "dailyROIPercentage": 1.5, "minAmount": 5000 }
    ]
  }
}
```

---

#### POST /api/investments  🔒
Create a new investment.

**Request Body:**
```json
{
  "planKey": "GROWTH",
  "amount": 10000
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Investment created successfully.",
  "data": {
    "investment": {
      "_id": "64a2f...",
      "amount": 10000,
      "planDetails": { "planName": "Growth Plan", "durationDays": 60 },
      "dailyROIPercentage": 1.0,
      "startDate": "2026-06-07T00:00:00.000Z",
      "endDate": "2026-08-06T00:00:00.000Z",
      "status": "Active"
    }
  }
}
```

---

#### GET /api/investments  🔒
Get all investments for the authenticated user.

**Query Params:** `?status=Active&page=1&limit=10`

**Response 200:**
```json
{
  "success": true,
  "data": {
    "investments": [ ... ],
    "pagination": { "total": 5, "page": 1, "limit": 10, "totalPages": 1 }
  }
}
```

---

### 📊 Dashboard APIs

#### GET /api/dashboard  🔒
Get the complete dashboard summary.

**Response 200:**
```json
{
  "success": true,
  "data": {
    "user": {
      "fullName": "Arjun Sharma",
      "walletBalance": 12450.75,
      "totalROIEarned": 8320.50,
      "totalLevelIncomeEarned": 4130.25
    },
    "investments": {
      "active": { "count": 3, "totalAmount": 45000 },
      "completed": { "count": 2, "totalAmount": 20000 },
      "overall": { "count": 5, "totalAmount": 65000 }
    },
    "recentROI": [ ... ],
    "chartData": {
      "label": "Daily ROI (Last 7 Days)",
      "data": [
        { "date": "2026-06-01", "amount": 450 },
        { "date": "2026-06-07", "amount": 900 }
      ]
    }
  }
}
```

---

#### GET /api/dashboard/roi-history  🔒
Paginated ROI history.

**Query Params:** `?page=1&limit=10`

---

### 🔗 Referral APIs

#### GET /api/referrals/direct  🔒
Get all direct (Level 1) referrals of the authenticated user.

**Response 200:**
```json
{
  "success": true,
  "data": {
    "count": 2,
    "referrals": [
      { "fullName": "Priya Singh", "email": "priya@email.com", "referralCode": "PRIYA01", "accountStatus": "Active" }
    ]
  }
}
```

---

#### GET /api/referrals/tree  🔒
Get the complete multi-level referral hierarchy tree.

**Response 200:**
```json
{
  "success": true,
  "data": {
    "root": { "fullName": "Arjun Sharma", "referralCode": "NXC4F2ABCX" },
    "totalMembers": 6,
    "tree": [
      {
        "fullName": "Priya Singh",
        "level": 1,
        "children": [
          { "fullName": "Rahul Das", "level": 2, "children": [] }
        ]
      }
    ]
  }
}
```

---

#### GET /api/referrals/income  🔒
Get referral/level income history.

**Query Params:** `?page=1&limit=10&level=1`

---

## 🧮 Business Logic

### Daily ROI Calculation
- Formula: `ROI Amount = (Investment Amount × Daily ROI %) / 100`
- Example: ₹10,000 at 1% daily = ₹100/day
- The cron job runs at 12:00 AM IST every night

### Level Income Distribution (on new investment)

| Level | Percentage |
|-------|-----------|
| 1     | 5.0%      |
| 2     | 3.0%      |
| 3     | 2.0%      |
| 4     | 1.0%      |
| 5     | 0.5%      |

### Idempotency (No Duplicate ROI)
The `ROIHistory` schema has a **unique compound index** on `{ investment, date }`.
Date is always normalized to midnight UTC before insertion. This ensures that even
if the cron job fires multiple times in the same day, MongoDB will reject the
duplicate insert with a 11000 error, which the service catches and silently skips.

An additional `isRunning` boolean flag prevents concurrent execution within the same Node process.

---

## 📋 Assumptions Made During Development

1. **Investment Plans are hardcoded** — In production, plans would be stored in a separate MongoDB `Plan` collection with admin management.

2. **Wallet is virtual** — There is no payment gateway integration. Wallet balance is credited/debited internally. A real system would integrate Razorpay or similar.

3. **Level income is distributed on investment creation** — Not on daily ROI. This means upline users earn a one-time percentage when a downline user invests.

4. **Maximum 5 referral levels** — Income is distributed up to 5 levels deep.

5. **Referral code is auto-generated** — The system generates a unique code for each user on registration using their MongoDB ObjectId.

6. **Cron job timezone is IST (Asia/Kolkata)** — The scheduler uses `node-cron` with `timezone: "Asia/Kolkata"`.

7. **Password hashing uses bcrypt with salt rounds = 12** — This is intentionally strong; can be reduced to 10 in development for speed.

8. **No email verification on registration** — Assumed out of scope for this assessment.

9. **ROI history date is normalized to UTC midnight** — This ensures consistent date matching across timezones for idempotency.

10. **Frontend uses mock data** — The React dashboard demonstrates all UI/UX requirements with mock data. To connect to the real backend, replace mock constants in `App.jsx` with API calls from `services/api.js`.

---

## 🔒 Security Practices

- Passwords hashed with **bcrypt** (salt rounds: 12)
- **JWT** authentication with configurable expiry
- Password field has `select: false` — never returned in queries by default
- All private routes protected by `protect` middleware
- Global **error handler** prevents stack trace leakage in production
- **Input validation** at schema level (Mongoose validators)
- **CORS** configured to whitelist only the frontend origin

---

## 📊 Evaluation Criteria Coverage

| Criterion                | Implementation                                          |
|--------------------------|---------------------------------------------------------|
| Database Design          | 4 Mongoose schemas with indexes & relationships         |
| API Architecture         | RESTful, JWT-protected, paginated routes                |
| Code Quality             | Clean MVC structure, commented, modular                 |
| Security Practices       | bcrypt, JWT, CORS, input validation, error handling     |
| Business Logic Accuracy  | ROI service + referral service with BFS tree traversal  |
| Frontend UI/UX           | Dark-themed React dashboard with charts & tables        |
| Performance Optimization | Parallel queries (Promise.all), compound indexes        |
| Scalability              | Service layer decoupled from controllers                |
| Documentation Quality    | Full README + inline code comments                      |

---

*Built with ❤️ for NexaChain AI Technical Assessment*
