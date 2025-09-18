const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = 'your-secret-key'; // In production, use environment variable

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const dbPath = path.join(__dirname, 'zra_users.db');
const db = new sqlite3.Database(dbPath);

// Helper function to promisify database operations
const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
};

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'ZRA API Server is running' });
});

// User authentication
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    console.log('Login attempt:', { username, passwordLength: password?.length });

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    const user = await dbGet('SELECT * FROM users WHERE username = ?', [username]);
    console.log('User found:', user ? `ID: ${user.id}, Username: ${user.username}` : 'No user found');
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    console.log('Password comparison result:', isValidPassword);
    
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(401).json({ error: 'Account is inactive' });
    }

    const token = jwt.sign(
      { 
        id: user.id, 
        username: user.username, 
        role: user.role,
        department: user.department
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      token,
      user: userWithoutPassword
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all users (admin only)
app.get('/api/users', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const users = await dbAll('SELECT id, username, email, firstName, lastName, role, department, position, phone, joinDate, profileImage, isActive, createdAt FROM users ORDER BY createdAt DESC');
    
    res.json({
      success: true,
      users: users
    });

  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user by ID
app.get('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    const userId = req.params.id;
    
    // Users can only view their own profile unless they're admin
    if (req.user.role !== 'admin' && req.user.id !== parseInt(userId)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const user = await dbGet('SELECT id, username, email, firstName, lastName, role, department, position, phone, joinDate, profileImage, isActive, createdAt FROM users WHERE id = ?', [userId]);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user status (admin only)
app.patch('/api/users/:id/status', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const userId = req.params.id;
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ error: 'isActive must be boolean' });
    }

    const result = await dbRun('UPDATE users SET isActive = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [isActive, userId]);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`
    });

  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new user (admin only)
app.post('/api/users', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { username, email, password, role, department } = req.body;

    if (!username || !email || !password || !role) {
      return res.status(400).json({ error: 'Username, email, password and role are required' });
    }

    if (!['staff', 'support'].includes(role)) {
      return res.status(400).json({ error: 'Role must be staff or support' });
    }

    // Check if username or email already exists
    const existingUser = await dbGet('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
    if (existingUser) {
      return res.status(400).json({ error: 'Username or email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Set default department if not provided
    const userDepartment = department || (role === 'staff' ? 'General' : 'IT Support');

    // Insert new user
    const result = await dbRun(
      `INSERT INTO users (username, email, password, firstName, lastName, role, department, position, phone, joinDate, isActive) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        username,
        email, 
        hashedPassword,
        username, // Default firstName to username
        'User',   // Default lastName
        role,
        userDepartment,
        role === 'staff' ? 'Staff Member' : 'Support Agent',
        null,
        new Date().toISOString().split('T')[0],
        1
      ]
    );

    res.json({
      success: true,
      message: 'User created successfully',
      userId: result.id
    });

  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user (admin only)
app.put('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const userId = req.params.id;
    const { username, email, password, role, department } = req.body;

    if (!username || !email || !role) {
      return res.status(400).json({ error: 'Username, email and role are required' });
    }

    if (!['staff', 'support', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Role must be staff, support, or admin' });
    }

    // Check if username or email already exists (excluding current user)
    const existingUser = await dbGet('SELECT id FROM users WHERE (username = ? OR email = ?) AND id != ?', [username, email, userId]);
    if (existingUser) {
      return res.status(400).json({ error: 'Username or email already exists' });
    }

    let sql = 'UPDATE users SET username = ?, email = ?, role = ?, updatedAt = CURRENT_TIMESTAMP';
    let params = [username, email, role];

    // Update department if provided
    if (department) {
      sql += ', department = ?';
      params.push(department);
    }

    // Only update password if provided
    if (password && password.trim() !== '') {
      const hashedPassword = await bcrypt.hash(password, 10);
      sql += ', password = ?';
      params.push(hashedPassword);
    }

    sql += ' WHERE id = ?';
    params.push(userId);

    const result = await dbRun(sql, params);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      success: true,
      message: 'User updated successfully'
    });

  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update current user's profile
app.put('/api/users/profile', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { email, phone, firstName, lastName } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Check if email already exists (excluding current user)
    const existingUser = await dbGet('SELECT id FROM users WHERE email = ? AND id != ?', [email, userId]);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const result = await dbRun(
      'UPDATE users SET email = ?, phone = ?, firstName = ?, lastName = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      [email, phone || null, firstName || null, lastName || null, userId]
    );
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully'
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Change current user's password
app.put('/api/users/change-password', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters long' });
    }

    // Get current user with password
    const user = await dbGet('SELECT password FROM users WHERE id = ?', [userId]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    const result = await dbRun(
      'UPDATE users SET password = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      [hashedPassword, userId]
    );
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete user (admin only)
app.delete('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const userId = req.params.id;

    // Prevent admin from deleting themselves
    if (parseInt(userId) === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    // Check if user exists
    const user = await dbGet('SELECT username FROM users WHERE id = ?', [userId]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Delete user
    const result = await dbRun('DELETE FROM users WHERE id = ?', [userId]);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      success: true,
      message: `User ${user.username} deleted successfully`
    });

  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all issues
app.get('/api/issues', authenticateToken, async (req, res) => {
  try {
    let sql = `
      SELECT i.*, u.username, u.firstName, u.lastName, u.department as userDepartment
      FROM issues i 
      JOIN users u ON i.userId = u.id
    `;
    let params = [];

    // Role-based filtering
    if (req.user.role === 'support') {
      // Support users see issues assigned to their department
      // Check both department and departmentAssigned fields to be safe
      sql += ' WHERE (i.department = ? OR i.departmentAssigned = ?)';
      params.push(req.user.department, req.user.department);
    } else if (req.user.role === 'staff') {
      // Staff users see only their own submitted issues
      sql += ' WHERE i.userId = ?';
      params.push(req.user.id);
    }
    // Admin and manager can see all issues (no WHERE clause added)

    sql += ' ORDER BY i.createdAt DESC';

    const issues = await dbAll(sql, params);
    
    res.json({
      success: true,
      data: issues
    });

  } catch (error) {
    console.error('Get issues error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get issues by user ID
app.get('/api/issues/user/:userId', authenticateToken, async (req, res) => {
  try {
    const userId = req.params.userId;
    
    // Users can only view their own issues unless they're admin/manager
    if (req.user.role !== 'admin' && req.user.role !== 'manager' && req.user.id !== parseInt(userId)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const issues = await dbAll(`
      SELECT i.*, u.username, u.firstName, u.lastName, u.department as userDepartment
      FROM issues i 
      JOIN users u ON i.userId = u.id 
      WHERE i.userId = ? 
      ORDER BY i.createdAt DESC
    `, [userId]);
    
    res.json({
      success: true,
      data: issues
    });

  } catch (error) {
    console.error('Get issues by user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new issue
app.post('/api/issues', authenticateToken, async (req, res) => {
  try {
    const { title, description, department, priority, roomNumber } = req.body;

    if (!title || !description || !department || !priority) {
      return res.status(400).json({ error: 'Title, description, department, and priority are required' });
    }

    // Validate priority
    const validPriorities = ['Low', 'Medium', 'High', 'Critical'];
    if (!validPriorities.includes(priority)) {
      return res.status(400).json({ error: 'Invalid priority level' });
    }

    const result = await dbRun(
      `INSERT INTO issues (userId, title, description, department, priority, roomNumber, status, category, createdAt, updatedAt) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      [req.user.id, title, description, department, priority, roomNumber || null, 'open', 'Technical']
    );

    // Get the created issue with user details
    const newIssue = await dbGet(`
      SELECT i.*, u.username, u.email, u.firstName, u.lastName, u.department as userDepartment 
      FROM issues i 
      JOIN users u ON i.userId = u.id 
      WHERE i.id = ?
    `, [result.lastID]);

    res.json({
      success: true,
      message: 'Issue created successfully',
      issue: newIssue,
      issueId: result.lastID
    });

  } catch (error) {
    console.error('Create issue error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update issue status
app.patch('/api/issues/:id/status', authenticateToken, async (req, res) => {
  try {
    const issueId = req.params.id;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const validStatuses = ['open', 'in-progress', 'resolved', 'closed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const result = await dbRun('UPDATE issues SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [status, issueId]);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    res.json({
      success: true,
      message: 'Issue status updated successfully'
    });

  } catch (error) {
    console.error('Update issue status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete issue
app.delete('/api/issues/:id', authenticateToken, async (req, res) => {
  try {
    const issueId = req.params.id;
    
    // Check if user owns the issue or is admin
    const issue = await dbGet('SELECT userId FROM issues WHERE id = ?', [issueId]);
    
    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    if (req.user.role !== 'admin' && req.user.id !== issue.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await dbRun('DELETE FROM issues WHERE id = ?', [issueId]);

    res.json({
      success: true,
      message: 'Issue deleted successfully'
    });

  } catch (error) {
    console.error('Delete issue error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`ZRA API Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err);
    } else {
      console.log('Database connection closed.');
    }
    process.exit(0);
  });
});
