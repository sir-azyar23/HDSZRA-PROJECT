# ZRA SQLite Backend API

This is a complete SQLite backend for the ZRA Issue Management System with user accounts management.

## Features

- **SQLite Database** with users and issues tables
- **JWT Authentication** for secure API access
- **User Management** (view, activate/deactivate users)
- **Issue Management** (create, read, update, delete issues)
- **Role-based Access Control** (admin, manager, support, staff, analyst, user)

## Setup Instructions

### 1. Install Dependencies
```bash
cd database
npm install
```

### 2. Initialize Database
```bash
npm run init-db
```

### 3. Start Server
```bash
npm start
# or for development with auto-reload:
npm run dev
```

The API server will run on `http://localhost:3001`

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/health` - Health check

### Users (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PATCH /api/users/:id/status` - Update user status (activate/deactivate)

### Issues
- `GET /api/issues` - Get issues (all for admin/manager/support, own for others)
- `POST /api/issues` - Create new issue
- `PATCH /api/issues/:id/status` - Update issue status
- `DELETE /api/issues/:id` - Delete issue

## Default User Accounts

| Username | Password | Role | Description |
|----------|----------|------|-------------|
| admin | admin123 | admin | System Administrator |
| aisha.manager | aisha123 | manager | Department Manager |
| ammar.staff | ammar123 | staff | Customs Officer |
| nasra.analyst | nasra123 | analyst | Senior Analyst |
| rauhiya.support | rauhiya123 | support | Technical Support |
| test.user | test123 | user | General User |

## Frontend Integration

The frontend is already configured to use this SQLite backend. Make sure:

1. Backend server is running on port 3001
2. Frontend is configured to use `http://localhost:3001/api` as base URL
3. Users can login with the credentials above

## Database Schema

### Users Table
- id, username, password (hashed), email, firstName, lastName
- role, department, position, phone, joinDate, profileImage
- isActive, createdAt, updatedAt

### Issues Table
- id, userId, title, description, roomNumber, floorNumber
- issueType, category, priority, status, location
- createdAt, updatedAt

## Testing

Test the API endpoints:
```bash
# Health check
curl http://localhost:3001/api/health

# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'

# Get users (requires admin token)
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3001/api/users
```

## Files Structure

```
database/
├── package.json          # Backend dependencies
├── server.js            # Express server with SQLite
├── init-database.js     # Database initialization script
├── zra_users.db        # SQLite database file (created after init)
├── test-api.sh         # API testing script
└── README.md           # This file
```

The SQLite database provides a complete backend solution for testing your ZRA frontend with real user account management!
