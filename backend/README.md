# ZRA Issue Management System - Spring Boot Backend

## Overview
Spring Boot backend for ZRA Issue Management System with PostgreSQL database, JWT authentication, and REST API.

## Features
- JWT Authentication & Authorization
- Role-based access control (ADMIN, STAFF, SUPPORT)
- User management (CRUD operations)
- Issue management (CRUD operations)
- PostgreSQL database integration
- CORS support for frontend integration
- Comprehensive API endpoints

## Tech Stack
- Java 17
- Spring Boot 3.1.5
- Spring Security (JWT)
- Spring Data JPA
- PostgreSQL
- Maven

## Prerequisites
- Java 17 or higher
- Maven 3.6+
- PostgreSQL 12+

## Database Setup

### 1. Install PostgreSQL
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
```

### 2. Create Database and User
```bash
sudo -u postgres psql
```

```sql
CREATE DATABASE zra_db;
CREATE USER zra_user WITH PASSWORD 'zra_password';
GRANT ALL PRIVILEGES ON DATABASE zra_db TO zra_user;
\q
```

### 3. Update Database Configuration
Edit `src/main/resources/application.properties` if needed:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/zra_db
spring.datasource.username=zra_user
spring.datasource.password=zra_password
```

## Running the Application

### 1. Clone and Build
```bash
cd zra-spring-backend
mvn clean install
```

### 2. Run the Application
```bash
mvn spring-boot:run
```

The application will start on `http://localhost:8080`

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/health` - Health check

### Users
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/{id}` - Get user by ID
- `POST /api/users` - Create new user (Admin only)
- `PUT /api/users/{id}` - Update user (Admin only)
- `PATCH /api/users/{id}/status` - Update user status (Admin only)
- `PUT /api/users/profile` - Update own profile
- `PUT /api/users/change-password` - Change own password
- `DELETE /api/users/{id}` - Delete user (Admin only)

### Issues
- `GET /api/issues` - Get issues (filtered by role)
- `GET /api/issues/{id}` - Get issue by ID
- `GET /api/issues/user/{userId}` - Get issues by user
- `POST /api/issues` - Create new issue
- `PATCH /api/issues/{id}/status` - Update issue status
- `DELETE /api/issues/{id}` - Delete issue
- `GET /api/issues/status/{status}` - Get issues by status
- `GET /api/issues/department/{department}` - Get issues by department
- `GET /api/issues/priority/{priority}` - Get issues by priority
- `GET /api/issues/search?keyword={keyword}` - Search issues

## Default Users
After first run, these users will be available:

| Username | Password | Role | Department |
|----------|----------|------|------------|
| admin | admin123 | ADMIN | Administration |
| support | support123 | SUPPORT | IT Support |
| staff | staff123 | STAFF | General |

## JWT Configuration
- Secret key: Configured in `application.properties`
- Token expiration: 24 hours (86400000ms)
- Header: `Authorization: Bearer <token>`

## CORS Configuration
Allowed origins:
- http://localhost:5173 (Vite dev server)
- http://localhost:3000 (React dev server)

## Database Schema
The application uses JPA to automatically create tables based on entity definitions:

### Users Table
- id, username, email, password (encrypted)
- firstName, lastName, role, department, position
- phone, joinDate, profileImage, isActive
- createdAt, updatedAt

### Issues Table
- id, userId (FK), title, description
- department, priority, roomNumber, status, category
- createdAt, updatedAt

## Security
- Passwords are encrypted using BCrypt
- JWT tokens for stateless authentication
- Role-based authorization using Spring Security
- CORS protection

## Error Handling
All endpoints return consistent JSON responses:
```json
{
  "success": true/false,
  "data": {},
  "message": "Success message",
  "error": "Error message"
}
```

## Development
- Hot reload enabled with Spring Boot DevTools
- Detailed logging for debugging
- SQL queries shown in console (development)

## Production Notes
- Change JWT secret key
- Use environment variables for database credentials
- Enable HTTPS
- Configure proper CORS origins
- Set up database connection pooling
