# ZRA Help Desk System - Frontend

A comprehensive help desk management system for Zambia Revenue Authority (ZRA) built with React and Vite.

## Features

- **Role-based Authentication**: Admin, Manager, Support, and Staff roles
- **Issue Management**: Create, track, and resolve support tickets
- **Department Routing**: Automatic assignment to ICT, HR, and Finance departments
- **Real-time Dashboard**: Statistics and activity monitoring
- **Responsive Design**: Bootstrap-powered UI that works on all devices

## Tech Stack

- **Frontend**: React 18 with Vite
- **Styling**: Bootstrap 5 with custom CSS
- **Routing**: React Router DOM
- **API**: Axios for HTTP requests
- **Authentication**: JWT token-based auth
- **Icons**: Bootstrap Icons

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/     # Reusable UI components
├── contexts/       # React contexts (Auth)
├── pages/          # Main application pages
├── services/       # API and data services
└── assets/         # Static assets
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## User Roles

- **Admin**: System monitoring and user management
- **Manager**: Department oversight and reporting
- **Support**: Issue resolution and department management
- **Staff**: Issue creation and tracking

## Backend Integration

This frontend connects to a Node.js/Express backend with SQLite database. Ensure the backend server is running on `http://localhost:3001` for full functionality.
