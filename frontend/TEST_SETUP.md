# ZRA Project Frontend - Test Setup

## Test User Accounts

This project includes mock user data for testing purposes when the backend is not available. The system automatically switches between real API calls and mock data based on the `USE_MOCK_DATA` flag in `src/services/api.js`.

### Available Test Accounts

| Role | Username | Password | Description |
|------|----------|----------|-------------|
| Admin | `admin` | `admin123` | System Administrator with full access |
| Manager | `aisha.manager` | `aisha123` | Department Manager |
| Staff | `ammar.staff` | `ammar123` | Customs Officer |
| Analyst | `nasra.analyst` | `nasra123` | Senior Analyst |
| Support | `rauhiya.support` | `rauhiya123` | Technical Support Specialist |
| User | `test.user` | `test123` | General User |

### How to Test

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Navigate to the login page** - you'll see a floating "📋 Test Accounts" button in the bottom-right corner.

3. **Click on the Test Accounts button** to view all available test credentials.

4. **Click on any username or password** to copy it to your clipboard.

5. **Login with any of the test accounts** to explore different user roles and permissions.

### Test Data Includes

- **6 User accounts** with different roles and departments
- **5 Sample issues** with various priorities and statuses
- **Profile images** linked to the team photos in `/public/images/team/`

### Switching Between Mock and Real Data

To switch between mock data and real backend API:

1. Open `src/services/api.js`
2. Change the `USE_MOCK_DATA` constant:
   - `true` = Use mock data (for testing without backend)
   - `false` = Use real API calls (when backend is running)

### Mock Data Files

- **User data and issues:** `src/data/mockUsers.json`
- **Mock API functions:** `src/services/mockAPI.js`
- **Test credentials component:** `src/components/TestCredentials.jsx`

### Features Supported in Mock Mode

- ✅ User authentication (login/logout)
- ✅ User registration simulation
- ✅ User profile data
- ✅ Issues management
- ✅ Realistic API delays
- ✅ Error handling

### Production Deployment

Before deploying to production:

1. Set `USE_MOCK_DATA = false` in `src/services/api.js`
2. Remove `<TestCredentials />` component from Login page
3. Configure your real backend API URL in `API_BASE_URL`

### File Structure

```
src/
├── data/
│   └── mockUsers.json          # Test user accounts and issues
├── services/
│   ├── api.js                  # Main API service with mock fallback
│   └── mockAPI.js              # Mock API implementation
├── components/
│   └── TestCredentials.jsx     # Floating test accounts display
└── pages/
    └── Login.jsx               # Login page with test credentials
```

This setup allows you to fully test your frontend application without needing a backend server running!
