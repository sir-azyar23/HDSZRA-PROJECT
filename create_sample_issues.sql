-- Sample issues to populate the dashboard
INSERT INTO issues (user_id, title, description, department, priority, status, category, created_at)
VALUES 
-- Issues from staff user (user_id = 3)
(3, 'Network Connection Issue', 'Unable to connect to the network in office room 101. This has been ongoing for 2 days.', 'ICT', 'HIGH', 'OPEN', 'Technical', CURRENT_TIMESTAMP - INTERVAL '2 days'),

(3, 'Printer Not Working', 'The printer in the customs department is not responding. Need urgent fix.', 'ICT', 'MEDIUM', 'IN_PROGRESS', 'Technical', CURRENT_TIMESTAMP - INTERVAL '1 day'),

(3, 'Password Reset Request', 'Need to reset my password for the tax portal system.', 'ICT', 'LOW', 'RESOLVED', 'Technical', CURRENT_TIMESTAMP - INTERVAL '3 days'),

(3, 'Email Access Problem', 'Cannot access my official email account since yesterday.', 'ICT', 'HIGH', 'OPEN', 'Technical', CURRENT_TIMESTAMP - INTERVAL '1 day'),

(3, 'Software Installation', 'Need to install new accounting software on my workstation.', 'ICT', 'MEDIUM', 'OPEN', 'Software', CURRENT_TIMESTAMP - INTERVAL '6 hours'),

-- Issues for different departments
(1, 'Server Maintenance', 'Monthly server maintenance and backup verification required.', 'ICT', 'MEDIUM', 'IN_PROGRESS', 'Maintenance', CURRENT_TIMESTAMP - INTERVAL '5 hours'),

(1, 'Database Backup Issue', 'Daily backup process failed. Need to investigate immediately.', 'ICT', 'CRITICAL', 'OPEN', 'Technical', CURRENT_TIMESTAMP - INTERVAL '3 hours'),

(1, 'New User Account Setup', 'Create accounts for 5 new employees in HR department.', 'HR', 'MEDIUM', 'OPEN', 'Administrative', CURRENT_TIMESTAMP - INTERVAL '4 hours'),

(1, 'Payroll System Error', 'Payroll calculation showing incorrect values for some employees.', 'Finance', 'HIGH', 'IN_PROGRESS', 'Technical', CURRENT_TIMESTAMP - INTERVAL '8 hours'),

(1, 'Tax Filing Portal Bug', 'Citizens reporting errors when submitting tax returns online.', 'ICT', 'CRITICAL', 'OPEN', 'Technical', CURRENT_TIMESTAMP - INTERVAL '2 hours'),

(1, 'Office Equipment Request', 'Need replacement keyboards and mice for 10 workstations.', 'ICT', 'LOW', 'OPEN', 'Hardware', CURRENT_TIMESTAMP - INTERVAL '1 day'),

(1, 'Security System Update', 'Update firewall rules and security policies.', 'ICT', 'HIGH', 'RESOLVED', 'Security', CURRENT_TIMESTAMP - INTERVAL '2 days');
