# ZRA Online Help Desk Application and Management System

![ZRA Logo](frontend/public/images/zralogo.png)

## 📋 Table of Contents
- [Overview](#overview)
- [Features](#features)
- [System Architecture](#system-architecture)
- [Technologies Used](#technologies-used)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Running the Application](#running-the-application)
- [Default User Accounts](#default-user-accounts)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Project Structure](#project-structure)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

The ZRA Online Help Desk Application and Management System is a comprehensive web-based platform designed to streamline issue reporting, tracking, and resolution within the Tanzania Revenue Authority (ZRA). The system provides a centralized interface for users to submit support requests, enabling staff and support teams to efficiently manage and resolve issues while providing administrators with complete oversight of the entire process.

## ✨ Features

### 🔐 Authentication & Authorization
- Secure JWT-based authentication
- Role-based access control (Admin, Staff, Support)
- Password encryption using BCrypt
- Session management

### 📊 Dashboard & Analytics
- Real-time issue statistics
- Status tracking and monitoring
- User activity overview
- Performance metrics

### 🎫 Issue Management
- Issue creation and submission
- Priority levels (High, Medium, Low)
- Status tracking (Open, In Progress, Resolved, Closed)
- Category classification
- Assignment to support staff

### 👥 User Management
- User registration and profile management
- Role assignment and permissions
- Account activation/deactivation
- User directory

### 🎨 User Interface
- Modern, responsive design
- Mobile-friendly interface
- Intuitive navigation
- ZRA branding and styling

## 🏗️ System Architecture

```
┌─────────────────┐    HTTP/HTTPS    ┌─────────────────┐
│                 │ ───────────────► │                 │
│   Frontend      │                  │    Backend      │
│   (React/Vite)  │ ◄─────────────── │  (Spring Boot)  │
│   Port: 5173    │      JSON        │   Port: 8080    │
└─────────────────┘                  └─────────────────┘
                                             │
                                             │ JDBC
                                             ▼
                                     ┌─────────────────┐
                                     │   PostgreSQL    │
                                     │    Database     │
                                     │   Port: 5432    │
                                     └─────────────────┘
```

## � Technologies Used

### Frontend
- **React 19** - Modern JavaScript library for building user interfaces
- **Vite 7** - Next generation frontend tooling
- **Bootstrap 5** - CSS framework for responsive design
- **Axios** - HTTP client for API communication
- **React Router DOM** - Client-side routing

### Backend
- **Spring Boot 3.1.5** - Java framework for building web applications
- **Spring Security 6** - Authentication and authorization
- **Spring Data JPA** - Data access layer
- **JWT (jsonwebtoken)** - Token-based authentication
- **Hibernate** - ORM framework
- **Maven** - Dependency management

### Database
- **PostgreSQL 15+** - Relational database management system

### Development Tools
- **Java 17** - Programming language
- **Node.js 18+** - JavaScript runtime
- **npm** - Package manager

## 📋 Prerequisites

Before setting up the application, ensure you have the following installed:

- **Java Development Kit (JDK) 17 or higher**
- **Node.js 18 or higher**
- **PostgreSQL 15 or higher**
- **Maven 3.6+ (or use included Maven wrapper)**
- **Git** (for version control)

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/your-repo/zra-helpdesk-system.git
cd zra-helpdesk-system
```

### 2. Database Setup
```bash
# Login to PostgreSQL as superuser
sudo -u postgres psql

# Create database
CREATE DATABASE ZRAHDS_DATABASES;

# Create user (optional, or use existing postgres user)
CREATE USER zra_admin WITH PASSWORD '12345678';
GRANT ALL PRIVILEGES ON DATABASE ZRAHDS_DATABASES TO zra_admin;
\q
```

### 3. Backend Configuration
```bash
cd backend
```

Edit `src/main/resources/application.properties`:
```properties
# Database Configuration
spring.datasource.url=jdbc:postgresql://localhost:5432/ZRAHDS_DATABASES
spring.datasource.username=postgres
spring.datasource.password=12345678

# Other configurations are already set
```

### 4. Frontend Configuration
```bash
cd frontend
npm install
```

## 🎮 Running the Application

### Method 1: Using Terminal

#### Start Backend
```bash
cd backend
./mvnw spring-boot:run
```
Backend will start on: `http://localhost:8080`

#### Start Frontend
```bash
cd frontend
npm run dev
```
Frontend will start on: `http://localhost:5173`

### Method 2: Using IDE (IntelliJ IDEA)

1. **Backend**: Open `backend` folder in IntelliJ IDEA
   - Run `ZraBackendApplication.java`
   
2. **Frontend**: Use terminal
   ```bash
   cd frontend
   npm run dev
   ```

### 3. Access the Application
Open your browser and navigate to: `http://localhost:5173`

## � Default User Accounts

The system comes with pre-configured test accounts:

| Username | Password | Role | Permissions |
|----------|----------|------|-------------|
| `admin` | `secret` | ADMIN | Full system access, user management |
| `staff` | `secret` | STAFF | Issue management, view reports |
| `support` | `secret` | SUPPORT | Issue resolution, user support |

## 📡 API Documentation

### Authentication Endpoints
```
POST /api/auth/login
POST /api/auth/logout
```

### User Management
```
GET    /api/users          # Get all users (Admin/Support only)
POST   /api/users          # Create new user (Admin only)
GET    /api/users/{id}     # Get user by ID
PUT    /api/users/{id}     # Update user
DELETE /api/users/{id}     # Delete user (Admin only)
```

### Issue Management
```
GET    /api/issues         # Get all issues
POST   /api/issues         # Create new issue
GET    /api/issues/{id}    # Get issue by ID
PUT    /api/issues/{id}    # Update issue
DELETE /api/issues/{id}    # Delete issue
```

### Response Format
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... },
  "timestamp": "2025-09-17T10:30:00Z"
}
```

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    role VARCHAR(20) NOT NULL,
    department VARCHAR(100),
    position VARCHAR(100),
    phone VARCHAR(20),
    join_date DATE,
    profile_image VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Issues Table
```sql
CREATE TABLE issues (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    department VARCHAR(100),
    priority VARCHAR(20) DEFAULT 'MEDIUM',
    status VARCHAR(20) DEFAULT 'OPEN',
    category VARCHAR(50),
    assigned_to BIGINT REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP
);
```

## 📁 Project Structure

```
zra-helpdesk-system/
├── README.md
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/zra/backend/
│   │   │   │   ├── ZraBackendApplication.java
│   │   │   │   ├── config/
│   │   │   │   │   ├── SecurityConfig.java
│   │   │   │   │   ├── JwtUtil.java
│   │   │   │   │   └── JwtAuthenticationFilter.java
│   │   │   │   ├── controller/
│   │   │   │   │   ├── AuthController.java
│   │   │   │   │   ├── UserController.java
│   │   │   │   │   └── IssueController.java
│   │   │   │   ├── entity/
│   │   │   │   │   ├── User.java
│   │   │   │   │   ├── Issue.java
│   │   │   │   │   └── UserRole.java
│   │   │   │   ├── repository/
│   │   │   │   │   ├── UserRepository.java
│   │   │   │   │   └── IssueRepository.java
│   │   │   │   ├── service/
│   │   │   │   │   ├── UserService.java
│   │   │   │   │   └── IssueService.java
│   │   │   │   └── dto/
│   │   │   │       ├── LoginRequest.java
│   │   │   │       ├── LoginResponse.java
│   │   │   │       └── UserDto.java
│   │   │   └── resources/
│   │   │       ├── application.properties
│   │   │       ├── data.sql
│   │   │       └── schema.sql
│   │   └── test/
│   ├── pom.xml
│   ├── mvnw
│   └── mvnw.cmd
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── IssueCard.jsx
│   │   │   ├── ThreeDBackground.jsx
│   │   │   └── FloatingAboutUs.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard_Simple.jsx
│   │   │   ├── Issues.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── AdminUsers.jsx
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/
│   │   ├── images/
│   │   │   └── zralogo.png
│   │   └── vite.svg
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
└── database/
    └── README.md
```

## 🔧 Troubleshooting

### Common Issues

#### Backend fails to start
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Check if port 8080 is available
netstat -tuln | grep 8080

# Check Java version
java -version
```

#### Frontend fails to start
```bash
# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Check Node.js version
node --version
```

#### Database connection issues
```bash
# Test PostgreSQL connection
psql -U postgres -d ZRAHDS_DATABASES -c "SELECT version();"

# Check database exists
psql -U postgres -l | grep ZRAHDS_DATABASES
```

#### CORS errors
- Ensure frontend is running on `http://localhost:5173`
- Check `cors.allowed-origins` in `application.properties`

### Logs Location
- **Backend logs**: Console output or `backend/logs/`
- **Frontend logs**: Browser console (F12)
- **Database logs**: `/var/log/postgresql/`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Create a Pull Request

### Development Guidelines
- Follow Java naming conventions for backend
- Use ESLint rules for frontend
- Write unit tests for new features
- Update documentation for API changes

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support and questions:
- **Email**: support@zra.gov.tz
- **Phone**: +255-xxx-xxx-xxx
- **Address**: Tanzania Revenue Authority Headquarters

---

## 🏆 System Status

- **Version**: 1.0.0
- **Status**: Production Ready
- **Last Updated**: September 2025
- **Maintained By**: ZRA IT Department

---

**Built with ❤️ for Tanzania Revenue Authority**
- Employees can register for new accounts through the registration page
- Only employee role is available for self-registration
- Admin and Technician accounts are pre-created for security

## 🎯 Features

### User Management
- User authentication and authorization
- Role-based access control (Admin, Technician, Employee)
- User registration for employees
- Profile management

### Issue Management
- Create, view, update, and delete issues
- Issue status tracking (Open, In Progress, Closed)
- Priority levels
- User-specific issue filtering
- Admin/Technician can view all issues
- Employees can only view their own issues

### Dashboard
- Real-time statistics
- Issue overview
- Role-based data visualization

## 🛠️ Technology Stack

### Backend
- **Framework:** Spring Boot 3.5.4
- **Database:** PostgreSQL with JPA/Hibernate
- **Build Tool:** Maven
- **Java Version:** 17

### Frontend
- **Framework:** React 19.1.1
- **Build Tool:** Vite 7.1.3
- **Styling:** Bootstrap 5.3.8
- **HTTP Client:** Axios
- **Routing:** React Router DOM

## 📝 API Endpoints

### Authentication
- `POST /api/users/login` - User login
- `POST /api/users/register` - User registration

### Users
- `GET /api/users` - Get all users
- `GET /api/users/{id}` - Get user by ID
- `PUT /api/users/{id}` - Update user
- `DELETE /api/users/{id}` - Delete user

### Issues
- `GET /api/issues` - Get all issues
- `GET /api/issues/{id}` - Get issue by ID
- `GET /api/issues/user/{userId}` - Get issues by user ID
- `POST /api/issues/user/{userId}` - Create new issue
- `PUT /api/issues/{id}` - Update issue
- `DELETE /api/issues/{id}` - Delete issue

## 🔒 Security Features

- CORS configuration for secure cross-origin requests
- Role-based access control
- Input validation
- Secure password handling

## 📱 How to Use

1. **Access the Application:** Open http://localhost:5174 in your browser
2. **Login:** Use the default credentials or register as an employee
3. **Quick Login:** Use the "Use Admin" or "Use Technician" buttons for quick access
4. **Dashboard:** View system statistics and recent activities
5. **Issues:** Create, manage, and track support tickets
6. **Profile:** Update your user information

## 🎨 User Interface

- Modern, responsive design using Bootstrap
- 3D animated background
- Intuitive navigation
- Role-based UI components
- Real-time status updates

## 🔧 Development

### Project Structure
```
project ZRA (Copy)/
├── backend/
│   ├── src/main/java/com/zra/HelpDeskSystem/
│   │   ├── controller/
│   │   ├── model/
│   │   ├── repository/
│   │   ├── service/
│   │   └── config/
│   └── src/main/resources/
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── contexts/
    │   └── services/
    └── public/
```

### API Testing
You can test the API endpoints using tools like Postman or curl:

```bash
# Login
curl -X POST http://localhost:8081/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Get all issues (requires authentication)
curl -X GET http://localhost:8081/api/issues \
  -H "Authorization: Bearer your-token-here"
```

## 🚨 Important Notes

- Default admin and technician passwords should be changed in production
- The application uses HTTP for development; use HTTPS in production
- Database credentials should be secured using environment variables in production
- JWT tokens are currently mock tokens; implement proper JWT in production

## 📞 Support

For technical support or questions about the Help Desk System, please contact the development team.

---

**ZRA Help Desk System** - Streamlining IT Support and Issue Management
