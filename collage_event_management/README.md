# College Event Management API

A modular, layered REST API built with Node.js and Express for managing college event registrations and students.

---

## Project Structure

```text
collage_event_management
├── backend
│   ├── config/
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   └── student.controller.js
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   │   ├── auth.routes.js
│   │   └── student.routes.js
│   ├── services/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## Architecture & Request Flow

```text
[Client / Postman / Browser]
            │
            ▼
       server.js (Middleware & Route Mounts)
            │
     ┌──────┴────────────────────────┐
     ▼                               ▼
student.routes.js               auth.routes.js
     │                               │
     ▼                               ▼
student.controller.js           auth.controller.js
     │                               │
     └──────────────┬────────────────┘
                    ▼
              JSON Response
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
   Create a `.env` file in the `backend/` directory (see `.env.example`):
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

   **Server Output:**
   ```
   College Event Management API Running on Port 5000
   ```

---

## API Endpoints

### 1. Student Management Module (`/students`)

| Method | Endpoint | Description | Status Code |
| :--- | :--- | :--- | :--- |
| `GET` | `/students` | Retrieve all students | `200 OK` |
| `POST` | `/students` | Add a new student | `201 Created` |
| `PUT` | `/students/:id` | Update an existing student | `200 OK` |
| `DELETE` | `/students/:id` | Delete a student by ID | `200 OK` |

#### Examples:

- **GET `/students`**
  - **Response (200 OK):**
    ```json
    {
      "message": "All Students"
    }
    ```

- **POST `/students`**
  - **Request Body:**
    ```json
    {
      "name": "Rahul",
      "email": "rahul@gmail.com",
      "department": "CSE"
    }
    ```
  - **Response (201 Created):**
    ```json
    {
      "message": "Student Added Successfully",
      "student": {
        "name": "Rahul",
        "email": "rahul@gmail.com",
        "department": "CSE"
      }
    }
    ```

- **PUT `/students/:id`**
  - **Request URL:** `/students/101`
  - **Response (200 OK):**
    ```json
    {
      "message": "Student Updated",
      "studentId": "101"
    }
    ```

- **DELETE `/students/:id`**
  - **Request URL:** `/students/101`
  - **Response (200 OK):**
    ```json
    {
      "message": "Student Deleted",
      "studentId": "101"
    }
    ```

---

### 2. Authentication Module (`/api/auth`)

| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new student | `201 Created`, `400 Bad Request` |
| `POST` | `/api/auth/login` | Student login | `200 OK`, `400 Bad Request` |

#### Examples:

- **POST `/api/auth/register`**
  - **Request Body (Success):**
    ```json
    {
      "name": "Rahul",
      "email": "rahul@gmail.com",
      "password": "mysecretpassword"
    }
    ```
  - **Response (201 Created):**
    ```json
    {
      "success": true,
      "message": "Student Registered Successfully",
      "student": {
        "name": "Rahul",
        "email": "rahul@gmail.com"
      }
    }
    ```
  - **Response (400 Bad Request - Missing Field):**
    ```json
    {
      "success": false,
      "message": "All Fields are Required"
    }
    ```

- **POST `/api/auth/login`**
  - **Request Body (Success):**
    ```json
    {
      "email": "rahul@gmail.com",
      "password": "mysecretpassword"
    }
    ```
  - **Response (200 OK):**
    ```json
    {
      "success": true,
      "message": "Student Logged In Successfully",
      "user": {
        "email": "rahul@gmail.com"
      }
    }
    ```
  - **Response (400 Bad Request - Missing Field):**
    ```json
    {
      "success": false,
      "message": "All Fields are Required"
    }
    ```

---

## REST Constraints & HTTP Status Codes

- **Stateless:** Every incoming HTTP request contains all required information independently.
- **Resource-Oriented:** Clean separation between Student entities and Auth operations.
- **Status Codes Used:**
  - `200 OK`: Standard response for successful GET, PUT, DELETE, and Login actions.
  - `201 Created`: Returned when new resources (Students, Registrations) are created.
  - `400 Bad Request`: Returned when required payload fields are missing.
