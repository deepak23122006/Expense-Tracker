# Expense Tracker 

A Full Stack Expense Tracker application built using HTML, CSS, JavaScript, Java Spring Boot, and MySQL.

## Features

- User Registration and Login
- JWT Authentication
- BCrypt Password Encryption
- Add, Edit, and Delete Transactions
- Income and Expense Tracking
- Dashboard Summary
- Income vs Expense Chart
- Expense by Category Chart
- Monthly Reports
- Search and Filter Transactions
- CSV Export
- User-wise Data Protection

## Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript
- Chart.js

**Backend**
- Java
- Spring Boot
- Spring Security
- JWT Authentication
- Maven

**Database**
- MySQL

## Project Structure

```text
Expense-Tracker-2.0/
├── backend/
│   └── expense-tracker/
│       ├── src/
│       ├── pom.xml
│       ├── mvnw
│       └── mvnw.cmd
└── frontend/
    ├── index.html
    ├── style.css
    └── script.js
```

## How to Run

### 1. Clone the Repository

```bash
git clone https://github.com/deepak23122006/Expense-Tracker.git
```

### 2. Configure MySQL

Create a database named:

```sql
CREATE DATABASE expense_tracker;
```

### 3. Configure Environment Variables

Set these environment variables before starting the backend:

- `DB_PASSWORD` – Your MySQL password
- `JWT_SECRET` – A secure random secret (at least 32 bytes)

### 4. Run the Backend

Open the backend folder in PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

Backend runs at:

`http://localhost:8080`

### 5. Run the Frontend

Open the `frontend` folder using VS Code Live Server.

## Author

**Deepak**

GitHub: https://github.com/deepak23122006

---

This project was developed as a full-stack learning project to practice frontend development, backend APIs, authentication, and database integration.
