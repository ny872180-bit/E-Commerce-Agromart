# Agro Mart — Complete Installation & Architecture Guide

**Project:** E-commerce Agro Mart | SRMIST SEPM Major Project
**Version:** MVP 2.0 | April 2026

---

## Quick Start (Current MVP — Run Instantly)

The current MVP is a **pure HTML/CSS/JS** frontend that runs without any server.

```bash
# Option 1: Just open the file in your browser
open /Users/niteshyadav/Desktop/SEPM/login.html

# Option 2: Run a local web server (recommended)
cd /Users/niteshyadav/Desktop/SEPM
npx -y serve .
# → Open http://localhost:3000/login.html
```

### Demo Credentials (pre-seeded automatically)
| Role | Email | Password | Destination |
|------|-------|----------|-------------|
| 🛡️ Admin  | admin@agromart.com  | admin123 | admin.html |
| 👨‍🌾 Farmer | farmer@agromart.com | farm123  | farmer_dashboard.html |
| 🛒 Buyer  | buyer@agromart.com  | buy123   | index.html |

> **Tip:** Use the Quick Demo buttons on the login page — one click access to any role.

---

## Full MERN Stack Architecture

This section documents the complete production-ready architecture for academic completeness.

### Technology Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Frontend | React.js | 18.x | Component-based UI |
| Backend | Node.js + Express.js | 20.x LTS | REST API server |
| Database | MongoDB Atlas | 7.x | NoSQL document store |
| Auth | JWT + bcrypt | — | Secure token-based auth |
| Container | Podman | 4.x | Docker-compatible containerization |
| Dev Server | Vite | 5.x | Fast React dev server |

### Project Folder Structure (Full MERN)

```
agro-mart/
├── client/                          # React Frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProductCard.jsx
│   │   │   ├── StarRating.jsx
│   │   │   ├── OrderTracker.jsx
│   │   │   └── FlashBanner.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Home.jsx              # Buyer Marketplace
│   │   │   ├── ProductDetail.jsx     # Rate & Review
│   │   │   ├── Cart.jsx
│   │   │   ├── Checkout.jsx
│   │   │   ├── Tracking.jsx          # Live Order Tracking
│   │   │   ├── FarmerDashboard.jsx   # Earnings + Listings
│   │   │   └── AdminPanel.jsx        # Seller Verification
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── CartContext.jsx
│   │   ├── services/
│   │   │   └── api.js                # Axios instance + interceptors
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/                           # Node.js + Express Backend
│   ├── config/
│   │   └── db.js                     # MongoDB connection
│   ├── models/
│   │   ├── User.js                   # Mongoose user schema (role: buyer/farmer/admin)
│   │   ├── Product.js                # Product schema with harvestDate, perishable flag
│   │   ├── Order.js                  # Order schema with tracking steps
│   │   └── Review.js                 # Review schema (rating, comment, userId, productId)
│   ├── routes/
│   │   ├── auth.js                   # POST /api/auth/login, /register
│   │   ├── products.js               # GET/POST/PUT /api/products
│   │   ├── orders.js                 # GET/POST /api/orders, /api/orders/:id/track
│   │   ├── reviews.js                # POST /api/reviews
│   │   └── admin.js                  # GET/PUT /api/admin/sellers
│   ├── middleware/
│   │   ├── authMiddleware.js         # JWT verification
│   │   └── roleMiddleware.js         # Role-based access control
│   ├── .env                          # MONGO_URI, JWT_SECRET
│   └── server.js                     # Entry point (Express app)
│
├── podman-compose.yml                # Containerization config
├── .gitignore
└── README.md
```

---

## Step-by-Step Installation (Full MERN)

### Prerequisites
```bash
# Verify Node.js (v20+)
node --version

# Verify npm
npm --version

# Verify Podman (macOS with Homebrew)
brew install podman
podman --version
podman machine init
podman machine start
```

### Step 1: Initialize the Backend

```bash
mkdir agro-mart && cd agro-mart
mkdir server && cd server

# Initialize Node project
npm init -y

# Install backend dependencies
npm install express mongoose dotenv bcryptjs jsonwebtoken cors express-validator

# Install dev dependencies
npm install -D nodemon

# Create entry file
touch server.js .env config/db.js
```

**`.env` file:**
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/agrodb?retryWrites=true&w=majority
JWT_SECRET=agro_mart_sepm_secret_2026
NODE_ENV=development
```

**`server.js`:**
```javascript
const express = require('express');
const cors    = require('cors');
const connectDB = require('./config/db');
require('dotenv').config();

const app = express();
connectDB();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Routes
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders',   require('./routes/orders'));
app.use('/api/reviews',  require('./routes/reviews'));
app.use('/api/admin',    require('./routes/admin'));

app.listen(process.env.PORT, () =>
  console.log(`🚀 Agro Mart API running on port ${process.env.PORT}`)
);
```

```bash
# Start backend server
npm run dev
# → API running at http://localhost:5000
```

---

### Step 2: Initialize the Frontend (React + Vite)

```bash
cd .. # back to agro-mart/

# Initialize React app with Vite
npx -y create-vite@latest client -- --template react
cd client

# Install frontend dependencies
npm install axios react-router-dom chart.js react-chartjs-2

# Start dev server
npm run dev
# → Frontend running at http://localhost:5173
```

---

### Step 3: Containerize with Podman

Create `podman-compose.yml` in the root:

```yaml
version: '3.8'
services:
  mongodb:
    image: mongo:7
    container_name: agro-mongo
    ports:
      - "27017:27017"
    environment:
      MONGO_INITDB_DATABASE: agrodb
    volumes:
      - mongo-data:/data/db

  backend:
    build: ./server
    container_name: agro-backend
    ports:
      - "5000:5000"
    environment:
      MONGO_URI: mongodb://mongodb:27017/agrodb
      JWT_SECRET: agro_mart_sepm_secret_2026
    depends_on:
      - mongodb

  frontend:
    build: ./client
    container_name: agro-frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend

volumes:
  mongo-data:
```

```bash
# Start all services with Podman
podman-compose up --build

# Access the app
open http://localhost:3000
```

---

## API Endpoints Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Register new user (buyer/farmer) |
| POST | `/api/auth/login` | ❌ | Login, returns JWT token |
| GET | `/api/products` | ❌ | Get all approved products |
| POST | `/api/products` | 🌾 Farmer | Create new product listing |
| GET | `/api/products/:id` | ❌ | Get single product with reviews |
| POST | `/api/reviews` | 🛒 Buyer | Submit a product review |
| GET | `/api/orders/:id/track` | 🛒 Buyer | Get live order tracking steps |
| GET | `/api/admin/sellers` | 🛡️ Admin | Get pending seller verifications |
| PUT | `/api/admin/sellers/:id` | 🛡️ Admin | Approve or reject a seller |

---

## MongoDB Schema Overview

### Product Schema
```javascript
{
  name:        String,     // "Fresh Tomatoes"
  category:    String,     // "vegetables"
  price:       Number,     // 35.00 (per kg)
  harvestDate: Date,       // 2026-04-18
  perishable:  Boolean,    // true
  seller:      ObjectId,   // ref: User (farmer)
  image:       String,     // Cloudinary URL
  approved:    Boolean,    // false until Admin approves seller
  createdAt:   Date        // for RMMM R01 48-hour trigger
}
```

### Review Schema
```javascript
{
  product:   ObjectId,  // ref: Product
  buyer:     ObjectId,  // ref: User
  rating:    Number,    // 1-5
  comment:   String,
  createdAt: Date
}
```

### Order Schema (Tracking)
```javascript
{
  buyer:    ObjectId,  // ref: User
  items:    [{ product: ObjectId, qty: Number }],
  total:    Number,
  status:   String,   // 'placed' | 'picked' | 'transit' | 'out_for_delivery' | 'delivered'
  steps: [{
    label:     String,
    timestamp: Date,
    done:      Boolean
  }],
  driver: { name: String, phone: String }
}
```

---

## Verification Checklist for Presentation

- [ ] Open `login.html` in browser → verify all 3 Quick Demo buttons work
- [ ] **Admin Flow:** Approve S001 "Ramesh Patel" → verify badge count updates → resolve fraud alerts
- [ ] **Farmer Flow:** Add crop with harvest date → verify earnings chart updates → check AI widget appears
- [ ] **Buyer Flow:** Search "tomato" → add to cart → checkout → go to Track Order → watch animation advance
- [ ] **Review Flow:** Open any product → click 5 stars → type comment → submit → verify review appears
- [ ] **Flash Sale Banner:** Visible on home page (RMMM R03 Contingency demonstrable)
- [ ] **Offline Test:** Disable WiFi in DevTools → verify Farmer portal shows "Offline (Caching)" status

---

*Agro Mart MVP | SEPM Final Project | SRMIST 2026*
