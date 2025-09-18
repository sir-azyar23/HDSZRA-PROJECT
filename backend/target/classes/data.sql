-- Initial data for ZRA Issue Management System

-- Insert default admin user (password: admin123)
INSERT INTO users (username, email, password, first_name, last_name, role, department, position, join_date, is_active)
VALUES 
('admin', 'admin@zra.gov.tz', '$2b$12$Hh6yBbzEais9Qs5kaooHoerOf5.kS7lheQJPZ303d.0/EjFsCoMTa', 'System', 'Administrator', 'ADMIN', 'Administration', 'System Administrator', CURRENT_DATE, TRUE)
ON CONFLICT (username) DO NOTHING;

-- Insert sample support user (password: support123)
INSERT INTO users (username, email, password, first_name, last_name, role, department, position, join_date, is_active)
VALUES 
('support', 'support@zra.gov.tz', '$2b$12$Hyajxl.2yFhWKdYixj8S4ei8ywPJUm0G.7QnP6ynSE3g3LOQYSSye', 'IT', 'Support', 'SUPPORT', 'IT Support', 'Support Agent', CURRENT_DATE, TRUE)
ON CONFLICT (username) DO NOTHING;

-- Insert sample staff user (password: staff123)
INSERT INTO users (username, email, password, first_name, last_name, role, department, position, join_date, is_active)
VALUES 
('staff', 'staff@zra.gov.tz', '$2b$12$189V1SPCoI4iF8bMt/O36eDj3W7jcdxjony9LiorY/hgwz37EmABu', 'John', 'Doe', 'STAFF', 'General', 'Staff Member', CURRENT_DATE, TRUE)
ON CONFLICT (username) DO NOTHING;

-- Insert sample issues
INSERT INTO issues (user_id, title, description, department, priority, status, category)
SELECT 
    (SELECT id FROM users WHERE username = 'staff'),
    'Network Connection Issue',
    'Unable to connect to the network in office room 101',
    'IT Support',
    'HIGH',
    'OPEN',
    'Technical'
WHERE NOT EXISTS (SELECT 1 FROM issues WHERE title = 'Network Connection Issue');

INSERT INTO issues (user_id, title, description, department, priority, status, category)
SELECT 
    (SELECT id FROM users WHERE username = 'staff'),
    'Printer Not Working',
    'The printer in the customs department is not responding',
    'IT Support',
    'MEDIUM',
    'OPEN',
    'Technical'
WHERE NOT EXISTS (SELECT 1 FROM issues WHERE title = 'Printer Not Working');
