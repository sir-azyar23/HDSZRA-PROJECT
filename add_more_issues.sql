-- Add more comprehensive sample issues to populate dashboards
INSERT INTO issues (title, description, department, priority, status, created_by, assigned_to, created_at, updated_at) VALUES
('Network Performance Issues', 'Internet connectivity is very slow in the main office building, affecting productivity across all departments.', 'ICT', 'HIGH', 'OPEN', 1, 2, '2025-09-15 08:30:00', '2025-09-15 08:30:00'),
('Payroll System Update Required', 'Need to update the payroll system to handle new tax regulations and employee benefits calculations.', 'HR', 'MEDIUM', 'IN_PROGRESS', 2, 1, '2025-09-16 10:15:00', '2025-09-17 14:20:00'),
('Budget Approval Delays', 'Several departmental budgets are pending approval, causing delays in procurement and project implementation.', 'Finance', 'HIGH', 'OPEN', 1, 3, '2025-09-14 09:45:00', '2025-09-14 09:45:00'),
('Staff Training on New Regulations', 'All staff need training on the new tax regulations that came into effect this quarter.', 'HR', 'MEDIUM', 'OPEN', 2, 2, '2025-09-13 11:00:00', '2025-09-13 11:00:00'),
('Server Maintenance Scheduled', 'Monthly server maintenance needs to be scheduled to ensure optimal performance and security updates.', 'ICT', 'LOW', 'PENDING', 3, 1, '2025-09-12 16:30:00', '2025-09-12 16:30:00'),
('Tax Audit Preparation', 'Prepare documentation and systems for the upcoming quarterly tax audit by external auditors.', 'Finance', 'HIGH', 'IN_PROGRESS', 1, 3, '2025-09-11 07:20:00', '2025-09-16 13:45:00'),
('Employee Performance Reviews', 'Quarterly performance reviews need to be completed for all departments before month end.', 'HR', 'MEDIUM', 'IN_PROGRESS', 2, 2, '2025-09-10 08:00:00', '2025-09-15 16:10:00'),
('Database Backup Failure', 'Automated database backup failed last night. Need immediate investigation and resolution.', 'ICT', 'CRITICAL', 'OPEN', 3, 1, '2025-09-17 06:15:00', '2025-09-17 06:15:00'),
('Compliance Report Generation', 'Monthly compliance reports need to be generated and submitted to regulatory authorities.', 'Finance', 'HIGH', 'PENDING', 1, 3, '2025-09-09 14:30:00', '2025-09-09 14:30:00'),
('New Employee Onboarding', 'Five new employees starting next week need complete onboarding process including system access and training.', 'HR', 'MEDIUM', 'OPEN', 2, 2, '2025-09-08 12:45:00', '2025-09-08 12:45:00'),
('Firewall Configuration Update', 'Update firewall rules to allow new business applications while maintaining security standards.', 'ICT', 'MEDIUM', 'RESOLVED', 3, 1, '2025-09-07 10:20:00', '2025-09-16 17:30:00'),
('Expense Report Processing', 'Large backlog of expense reports needs processing before fiscal period closes.', 'Finance', 'MEDIUM', 'IN_PROGRESS', 1, 3, '2025-09-06 13:15:00', '2025-09-14 11:25:00'),
('Email System Migration', 'Migrate from old email system to new cloud-based solution for better reliability and features.', 'ICT', 'HIGH', 'PENDING', 3, 1, '2025-09-05 09:00:00', '2025-09-05 09:00:00'),
('Policy Documentation Update', 'Update all HR policies to reflect recent regulatory changes and best practices.', 'HR', 'LOW', 'OPEN', 2, 2, '2025-09-04 15:40:00', '2025-09-04 15:40:00'),
('Financial Reconciliation', 'Monthly financial reconciliation showing discrepancies that need investigation and resolution.', 'Finance', 'HIGH', 'OPEN', 1, 3, '2025-09-03 08:50:00', '2025-09-03 08:50:00');
