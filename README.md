# 🚗 Kallingal Rental Cars — Full-Stack MERN Platform

A fully dynamic, modern, responsive Car Rental Management System built with the **MERN** stack (MongoDB, Express.js, React.js, Node.js) featuring a luxury obsidian & gold design language, real-time MongoDB analytics, dynamic fleet filtering, date collision prevention, and a dedicated administrator control panel.

---

## ✨ Key Features

### 🌟 Public User Experience
* **Dynamic Fleet Showcase**: Cars, categories, and reviews load directly from MongoDB with zero hardcoded placeholders.
* **Instant Filter & Search**: Search by name, brand, body category, fuel type (Petrol, Diesel, Electric, Hybrid, CNG), transmission (Automatic, Manual), seating capacity, price slider, and availability status.
* **Car Details & Gallery**: High-resolution multi-photo gallery with thumbnail selector, technical specifications, key amenities tags, and client ratings.
* **Smart Booking Calculator**: Real-time duration calculation (`Days × Price per Day = Total`) with live date availability conflict prevention before submitting.
* **User Authentication**: Secure user registration, JWT login, profile updater, and reservation tracking (`/my-bookings`) with cancellation and verified review capabilities.

### 🛡️ Admin Management Console (`/admin/*`)
* **Live Dashboard Analytics**: Dynamic aggregations calculated directly from MongoDB:
  * Total Cars, Available Cars, Currently Rented Cars, Total Users, Total Bookings, Pending/Confirmed/Completed/Cancelled Bookings, and Total Revenue.
  * Interactive **Recharts** charts for monthly booking growth and reservation status distributions.
  * Most rented vehicle leaderboards and recent bookings ledger.
* **Vehicle Inventory Management**: Full CRUD operations for cars with multi-image Multer upload, specification management, and quick availability toggles.
* **Dynamic Category Management**: Create, edit, and delete body classifications (Luxury, SUV, Sedan, Sports, etc.) with custom icon/image uploads.
* **Booking & Order Processing**: Review, confirm, reject, complete, or cancel bookings, plus live payment status toggles (`Paid`, `Pending`, `Failed`).
* **Customer Management**: User listing with total bookings, gross spend metrics, account activation/deactivation switch, and detailed reservation history modal.
* **Review Moderation**: Moderate, approve, hide, or permanently delete client reviews (with automated car rating recalculation).
* **Website & Financial Settings**: Manage business contact info, address, tax rate (GST %), and rental policies.

---

## 🏗️ Architecture & Technology Stack

* **Frontend**: React 18 (Vite), React Router v6, Axios, Lucide React Icons, Recharts, Canvas Confetti.
* **Backend**: Node.js, Express.js (MVC Pattern), Mongoose ORM, JWT, Bcrypt.js, Multer (Multi-file disk storage), Morgan, CORS.
* **Database**: MongoDB (Local or MongoDB Atlas).
* **Styling**: Custom modern luxury CSS design system with CSS variables, glassmorphism, responsive grid layouts, and micro-interactions.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
* **Node.js** (v18 or higher)
* **MongoDB** installed and running on `localhost:27017` (or MongoDB Atlas connection string)

---

### 2. Backend Setup

1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables in `.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/kallingal_rentel_cars
   JWT_SECRET=kallingal_car_rental_super_secure_jwt_secret_key_2026
   ADMIN_USERNAME=admin
   ADMIN_PASSWORD=admin
   CLIENT_URL=http://localhost:5173
   ```

4. Start the backend server:
   ```bash
   npm run dev
   # or
   node app.js
   ```
   *The backend will automatically create the secure initial administrator account (`admin` / `admin`) upon first boot.*

---

### 3. Frontend Setup

1. Open a new terminal and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to:
   ```
   http://localhost:5173
   ```

---

## 🔐 Credentials

### Admin Console Access
* **Portal URL**: [http://localhost:5173/admin/login](http://localhost:5173/admin/login)
* **Username**: `admin`
* **Password**: `admin`

---

## 📂 Project Directory Structure

```text
rentel/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Register, Login, Admin Login
│   │   ├── carController.js       # Dynamic query filter, CRUD, Toggle
│   │   ├── categoryController.js  # Category management & car count
│   │   ├── bookingController.js   # Date conflicts, price calc, statuses
│   │   ├── userController.js      # User management & spend aggregation
│   │   ├── reviewController.js    # Review moderation & ratings
│   │   ├── dashboardController.js # MongoDB aggregation metrics & charts
│   │   └── settingController.js   # Website preferences
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT protect & adminOnly guards
│   │   ├── uploadMiddleware.js    # Multer image handling
│   │   └── errorMiddleware.js     # Centralized error & 404 handlers
│   ├── models/
│   │   ├── Admin.js
│   │   ├── Booking.js
│   │   ├── Car.js
│   │   ├── Category.js
│   │   ├── Review.js
│   │   ├── Setting.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── carRoutes.js
│   │   ├── categoryRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── reviewRoutes.js
│   │   ├── settingRoutes.js
│   │   └── userRoutes.js
│   ├── uploads/                   # Uploaded image files
│   ├── utils/
│   │   └── initAdmin.js           # Admin initialization
│   ├── app.js                     # Main Express server entry
│   ├── package.json
│   └── .env
│
└── frontend/
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   │   ├── admin/             # Sidebar, Navbar, Stat Cards
    │   │   ├── cars/              # CarCard, CarFilters, BookingModal, ReviewModal
    │   │   ├── common/            # Navbar, Footer, EmptyState, LoadingSpinner, ConfirmModal
    │   │   └── routing/           # ProtectedRoute, AdminRoute
    │   ├── context/
    │   │   ├── AuthContext.jsx    # User & Admin authentication state
    │   │   └── ToastContext.jsx   # Animated toast notifications
    │   ├── pages/
    │   │   ├── Home.jsx           # Hero, quick search, featured fleet, reviews
    │   │   ├── Cars.jsx           # Fleet catalogue with filter sidebar
    │   │   ├── CarDetails.jsx     # Vehicle specs, price calculator, reviews
    │   │   ├── Login.jsx & Register.jsx
    │   │   ├── Profile.jsx        # Account management
    │   │   ├── MyBookings.jsx     # User bookings & cancellation
    │   │   ├── About.jsx & Contact.jsx
    │   │   ├── NotFound.jsx
    │   │   └── admin/
    │   │       ├── AdminLogin.jsx
    │   │       ├── AdminLayout.jsx
    │   │       ├── AdminDashboard.jsx
    │   │       ├── AdminCars.jsx
    │   │       ├── AdminAddEditCar.jsx
    │   │       ├── AdminCategories.jsx
    │   │       ├── AdminBookings.jsx
    │   │       ├── AdminUsers.jsx
    │   │       ├── AdminReviews.jsx
    │   │       └── AdminSettings.jsx
    │   ├── services/
    │   │   ├── api.js             # Axios instance & interceptors
    │   │   └── *.js               # Service API abstractions
    │   ├── App.jsx                # App routes
    │   ├── index.css              # Obsidian/Gold design system
    │   └── main.jsx
    ├── index.html
    └── package.json
```

---

## 🎯 Verification & Testing Workflow

1. **Admin Login**: Access `/admin/login` using `admin` / `admin`.
2. **Add Categories**: Navigate to `/admin/categories` and add categories (e.g. `Luxury SUV`, `Sedan`, `Sports`).
3. **Add Vehicle**: Navigate to `/admin/add-car`, enter vehicle specs, upload photos, and save to MongoDB.
4. **Public Fleet**: Visit `/` and `/cars` — the created vehicle and category will appear dynamically with calculated prices.
5. **Customer Booking**: Register a customer account at `/register`, open the car details, pick rental dates, and reserve.
6. **Date Collision Prevention**: Attempting to book the same car for overlapping dates will be prevented with an informative alert.
7. **Admin Approval**: Open `/admin/bookings`, view the new reservation, click **Confirm Booking** and **Mark as Paid**.
8. **Live User Update**: Open `/my-bookings` on the customer side to see the updated confirmed status and receipt.
9. **Dashboard Analytics**: Check `/admin/dashboard` to view real-time MongoDB calculated charts and financial totals.
