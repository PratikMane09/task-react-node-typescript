# StudentVault — Secure Student Registration System

A full-stack web application built with **React**, **Node.js**, **Express**, **TypeScript**, and **MongoDB** that implements **two-level AES-256 encryption** to securely store and manage student registration data.

> Built as part of an academic assignment to demonstrate end-to-end encryption in a real-world CRUD application.

---

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4 |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB with Mongoose ODM |
| Level-1 Encryption | `crypto-js` — AES-256-CBC (Frontend) |
| Level-2 Encryption | Node.js `crypto` module — AES-256-CBC (Backend) |

---

## 🔐 How Two-Level Encryption Works

This was the most interesting part of the project. Rather than sending raw data over the network or storing plain text in the database, everything goes through two rounds of AES-256-CBC encryption.

```
User fills in the form (plaintext)
        │
        ▼
  ── Level 1 (Frontend) ─────────────────────
  AES-256-CBC using VITE_FRONTEND_SECRET_KEY
  via the crypto-js library
        │
        ▼
  HTTP POST/PUT — payload is Level-1 ciphertext
        │
        ▼
  ── Level 2 (Backend) ──────────────────────
  AES-256-CBC using BACKEND_SECRET_KEY
  via Node.js built-in crypto module
        │
        ▼
  MongoDB stores double-encrypted ciphertext
```

**When fetching data (reverse flow):**

```
MongoDB (double-encrypted)
        │
        ▼
  Backend decrypts Level 2 → sends Level-1 ciphertext
        │
        ▼
  Frontend decrypts Level 1 → displays plaintext
```

**Why deterministic encryption?**
A fixed IV (all zeros) is used intentionally so the same input always produces the same ciphertext. This allows the backend to match login credentials against stored encrypted values without having to decrypt the entire database first.

---

## 📁 Project Structure

```
task-react-node-typescript/
 ┣ client/                        ← React + TypeScript (Vite)
 ┃ ┣ src/
 ┃ ┃ ┣ components/
 ┃ ┃ ┃ ┣ LoginForm.tsx            ← Login with field validation
 ┃ ┃ ┃ ┣ StudentForm.tsx          ← Register / Edit student
 ┃ ┃ ┃ ┗ StudentList.tsx          ← Table with search, edit, delete
 ┃ ┃ ┣ utils/
 ┃ ┃ ┃ ┗ crypto.ts                ← Level-1 AES-256 encrypt/decrypt
 ┃ ┃ ┣ App.tsx                    ← Root component + routing logic
 ┃ ┃ ┣ main.tsx
 ┃ ┃ ┗ index.css                  ← Tailwind CSS v4 import
 ┃ ┗ .env
 ┣ server/                        ← Node.js + Express + TypeScript
 ┃ ┣ src/
 ┃ ┃ ┣ controllers/
 ┃ ┃ ┃ ┗ studentController.ts     ← Register, login, CRUD logic
 ┃ ┃ ┣ models/
 ┃ ┃ ┃ ┗ Student.ts               ← Mongoose schema
 ┃ ┃ ┣ routes/
 ┃ ┃ ┃ ┗ studentRoutes.ts         ← API route definitions
 ┃ ┃ ┣ utils/
 ┃ ┃ ┃ ┗ crypto.ts                ← Level-2 AES-256 encrypt/decrypt
 ┃ ┃ ┣ app.ts                     ← Express app setup + middleware
 ┃ ┃ ┗ server.ts                  ← MongoDB connect + server start
 ┃ ┗ .env
 ┗ README.md
```

---

## 📡 API Reference

| Method | Endpoint | Description |
|--------|---|---|
| `POST` | `/api/register` | Register a new student |
| `POST` | `/api/login` | Authenticate a student |
| `GET` | `/api/students` | Fetch all student records |
| `PUT` | `/api/student/:id` | Update an existing student |
| `DELETE` | `/api/student/:id` | Delete a student record |

All request/response payloads carry **Level-1 encrypted** values. The backend handles Level-2 encryption transparently before touching MongoDB.

---

## 📋 Student Registration Fields

- Full Name
- Email Address *(stored and compared in lowercase)*
- Phone Number *(Indian format — 10 to 15 digits)*
- Date of Birth
- Gender
- Address
- Course Enrolled
- Password

---

## ⚙️ Local Setup

### Prerequisites

- Node.js v18 or higher
- MongoDB running locally
- npm

---

### Step 1 — Clone or navigate into the project

```bash
cd task-react-node-typescript
```

---

### Step 2 — Start the Backend

```bash
cd server
npm install
npm run dev
```

Backend will start at: **http://localhost:5000**

Make sure your `server/.env` is configured:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/student_db
BACKEND_SECRET_KEY=my-super-secret-backend-key-32chars!!
```

---

### Step 3 — Start the Frontend

```bash
cd ../client
npm install
npm run dev
```

Frontend will start at: **http://localhost:5173**

Make sure your `client/.env` is configured:

```env
VITE_API_URL=http://localhost:5000/api
VITE_FRONTEND_SECRET_KEY=my-super-secret-frontend-key-32chars!!
```

---

### Step 4 — Start MongoDB (Windows)

```bash
net start MongoDB
```

Or if running manually:

```bash
mongod
```


---

## 🖼️ Screenshots

### Login Form
![Login Form](image.png)

---

### Register / New Student Form
![Register Form](image-1.png)

---

### Student List (Dashboard)
![Student List](image-2.png)

---

### Update Student Record
![Update Student](image-3.png)

---

### Delete Student Record
![Delete Student](image-4.png)

