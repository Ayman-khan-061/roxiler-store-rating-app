# Store Rating Application

## Overview

The Store Rating Application is a full-stack web application that allows users to register, log in, view stores, and submit ratings. The application supports role-based access control for Administrators, Normal Users, and Store Owners.

Built using React.js, Express.js, and PostgreSQL.

---

## Tech Stack

### Frontend
- React.js
- React Router DOM
- Axios
- CSS

### Backend
- Node.js
- Express.js
- JWT Authentication
- bcrypt

### Database
- PostgreSQL

---

## User Roles

### 1. Administrator
- Login to the system
- View dashboard statistics
- Add Users
- Add Admins
- Add Store Owners
- Add Stores
- View users and stores
- Update password
- Logout

### 2. Normal User
- Register account
- Login
- View all stores
- Submit ratings
- Modify ratings
- Update password
- Logout

### 3. Store Owner
- Login
- View average store rating
- View users who rated their store
- Update password
- Logout

---

## Features

### Authentication
- User Registration
- User Login
- JWT Based Authentication
- Role-Based Authorization
- Password Hashing using bcrypt
- Update Password Functionality

### Store Management
- Add Stores
- View Stores
- Search Stores

### Rating System
- Submit Ratings (1–5)
- Update Existing Ratings
- View Average Store Rating

### Dashboard
- Total Users
- Total Stores
- Total Ratings

---

## Database Tables

### Users
Stores information related to:
- Name
- Email
- Address
- Password
- Role

### Stores
Stores information related to:
- Store Name
- Store Email
- Address
- Owner ID

### Ratings
Stores information related to:
- User ID
- Store ID
- Rating

---

## Installation

### Clone Repository

```bash
git clone <repository-url>
```

### Install Backend Dependencies

```bash
cd backend
npm install
```

### Install Frontend Dependencies

```bash
cd frontend
npm install
```

---

## Environment Variables

Create a `.env` file inside the backend folder and add:

```env
PORT=5000
JWT_SECRET=your_secret_key

DB_USER=your_username
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=store_rating_db
```

---

## Running the Application

### Start Backend

```bash
npm start
```

or

```bash
nodemon index.js
```

### Start Frontend

```bash
npm run dev
```

---

## Project Structure

```text
backend/
├── index.js
├── middleware/
├── routes/
├── db/

frontend/
├── src/
│   ├── pages/
│   ├── components/
│   ├── App.jsx
│   └── App.css
```

---

## Future Improvements

- Better UI/UX Design
- Pagination
- Advanced Filtering
- Profile Management
- Store Images
- Email Verification

---

## Author

**Ayman Khan**

Built as part of a Full Stack Intern Coding Challenge using React.js, Express.js, and PostgreSQL.
