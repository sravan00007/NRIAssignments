# College Event Management API

A modular, layered REST API built with Node.js and Express for managing college event registrations and students, featuring a dedicated **Validation Middleware Layer**.

---

## Project Structure & Layered Architecture

```text
collage_event_management
├── backend
│   ├── config/               # Configuration files
│   ├── controllers/          # Handles responses & business flow
│   │   ├── auth.controller.js
│   │   └── student.controller.js
│   ├── middleware/           # General middleware
│   ├── models/               # Data model schemas
│   ├── routes/               # Maps URL endpoints to middleware & controllers
│   │   ├── auth.routes.js
│   │   └── student.routes.js
│   ├── services/             # Business logic services
│   ├── validations/          # Dedicated input validation rules
│   │   └── auth.validation.js
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## Architecture & Request Pipeline

```text
[ Client / Postman ]
         │
         ▼
    server.js (JSON parser & Route Mounts)
         │
         ├─────────────────────────────────────────┐
         ▼                                         ▼
   student.routes.js                         auth.routes.js
         │                                         │
         ▼                                         ▼
student.controller.js                      [ Validation Middleware ]
         │                                   (auth.validation.js)
         │                                         │
         │                              ┌──────────┴──────────┐
         │                              ▼                     ▼
         │                        [ Invalid: 400 ]      [ Valid: next() ]
         │                              │                     │
         │                              ▼                     ▼
         │                        JSON Error           auth.controller.js
         │                                                    │
         └──────────────────────────────┬─────────────────────┘
                                        ▼
                                  JSON Response
```

---

## Validation Strategy

| Target Field | Validation Rule | Error Message |
| :--- | :--- | :--- |
| **Name** | Mandatory; non-empty string | `All fields (name, email, password) are required.` |
| **Email** | Mandatory; RFC 5322 compliant format | `Invalid email format.` |
| **Password** | Mandatory; minimum 6 characters | `Password must be at least 6 characters long.` |

---

## Installation & Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables:
   Create a `.env` file in the `backend/` directory:
   ```env
   PORT=5000
   APP_NAME=College Event Management API
   DB_NAME=college_db
   JWT_SECRET=mysecretkey
   ```

4. Start the application:
   ```bash
   npm start
   ```

---

## API Endpoints

### 1. Authentication & Registration Module (`/api/auth`)

#### A. Register Student
- **Endpoint:** `POST /api/auth/register`
- **Headers:** `Content-Type: application/json`

**Success Request (201 Created):**
```json
{
  "name": "Rahul",
  "email": "rahul@gmail.com",
  "password": "strongPassword123"
}
```
**Success Response:**
```json
{
  "success": true,
  "message": "Student successfully registered.",
  "data": {
    "id": 1723300000000,
    "name": "Rahul",
    "email": "rahul@gmail.com"
  }
}
```

**Validation Errors (400 Bad Request):**
- *Missing fields:* `{"success": false, "message": "All fields (name, email, password) are required."}`
- *Invalid email:* `{"success": false, "message": "Invalid email format."}`
- *Password < 6 chars:* `{"success": false, "message": "Password must be at least 6 characters long."}`

---

#### B. Student Login
- **Endpoint:** `POST /api/auth/login`
- **Headers:** `Content-Type: application/json`

**Success Request (200 OK):**
```json
{
  "email": "rahul@gmail.com",
  "password": "strongPassword123"
}
```
**Success Response:**
```json
{
  "success": true,
  "message": "Student logged in successfully.",
  "data": {
    "email": "rahul@gmail.com"
  }
}
```

**Validation Errors (400 Bad Request):**
- *Missing fields:* `{"success": false, "message": "All fields (email, password) are required."}`
- *Invalid email:* `{"success": false, "message": "Invalid email format."}`

---

### 2. Student Management Module (`/students`)

| Method | Endpoint | Description | Status Code |
| :--- | :--- | :--- | :--- |
| `GET` | `/students` | Retrieve all students | `200 OK` |
| `POST` | `/students` | Add a new student | `201 Created` |
| `PUT` | `/students/:id` | Update an existing student | `200 OK` |
| `DELETE` | `/students/:id` | Delete a student by ID | `200 OK` |
