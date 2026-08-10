# College Event Management API

A modular, layered REST API built with Node.js and Express for managing college event registrations and students, featuring Student CRUD APIs, Query Filtering, and a Validation Middleware Layer.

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

## Request Lifecycle

```text
Browser / Postman
       │
       ▼
   server.js (app.use("/api/students", ...))
       │
       ▼
student.routes.js (Router Mapping)
       │
       ▼
student.controller.js (CRUD Operations & In-Memory State)
       │
       ▼
 JSON Response (with HTTP Status Codes)
```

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

### 1. Student Management Module (`/api/students`)

| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/students` | Retrieve all students | `200 OK` |
| `GET` | `/api/students/:id` | Get student by URL parameter `id` | `200 OK`, `404 Not Found` |
| `GET` | `/api/students/filter?department=CSE` | Filter students by Query parameter | `200 OK`, `404 Not Found` |
| `POST` | `/api/students` | Create new student | `201 Created` |
| `PUT` | `/api/students/:id` | Update existing student | `200 OK`, `404 Not Found` |
| `DELETE` | `/api/students/:id` | Delete student by ID | `200 OK`, `404 Not Found` |

#### Endpoint Details & Examples:

- **GET All Students (`GET /api/students`)**
  - **Response (200 OK):**
    ```json
    {
      "success": true,
      "data": [
        { "id": 1, "name": "Rahul", "email": "rahul@gmail.com", "department": "CSE" }
      ]
    }
    ```

- **GET Student by ID (`GET /api/students/1`)**
  - **Response (200 OK):**
    ```json
    {
      "success": true,
      "data": { "id": 1, "name": "Rahul", "email": "rahul@gmail.com", "department": "CSE" }
    }
    ```
  - **Response (404 Not Found):**
    ```json
    {
      "success": false,
      "message": "Student Not Found"
    }
    ```

- **Filter Students by Department (`GET /api/students/filter?department=CSE`)**
  - **Response (200 OK):**
    ```json
    {
      "success": true,
      "data": [
        { "id": 1, "name": "Rahul", "email": "rahul@gmail.com", "department": "CSE" }
      ]
    }
    ```
  - **Response (404 Not Found):**
    ```json
    {
      "success": false,
      "message": "No Students Found in this Department"
    }
    ```

- **CREATE Student (`POST /api/students`)**
  - **Request Body:**
    ```json
    {
      "name": "Amit",
      "email": "amit@gmail.com",
      "department": "ECE"
    }
    ```
  - **Response (201 Created):**
    ```json
    {
      "success": true,
      "message": "Student Created",
      "data": {
        "id": 2,
        "name": "Amit",
        "email": "amit@gmail.com",
        "department": "ECE"
      }
    }
    ```

- **UPDATE Student (`PUT /api/students/2`)**
  - **Request Body:**
    ```json
    {
      "name": "Amit Kumar",
      "email": "amit.kumar@gmail.com",
      "department": "ECE"
    }
    ```
  - **Response (200 OK):**
    ```json
    {
      "success": true,
      "message": "Student Updated",
      "data": {
        "id": 2,
        "name": "Amit Kumar",
        "email": "amit.kumar@gmail.com",
        "department": "ECE"
      }
    }
    ```

- **DELETE Student (`DELETE /api/students/2`)**
  - **Response (200 OK):**
    ```json
    {
      "success": true,
      "message": "Student Deleted"
    }
    ```

---

### 2. Authentication Module (`/api/auth`)

| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register student (validates format & password) | `201 Created`, `400 Bad Request` |
| `POST` | `/api/auth/login` | Student login (validates credentials format) | `200 OK`, `400 Bad Request` |
