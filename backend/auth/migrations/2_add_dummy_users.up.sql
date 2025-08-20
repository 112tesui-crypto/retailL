-- Insert dummy users for testing
-- Password for all users is 'password123'
-- Hash generated using bcrypt with salt rounds 10

INSERT INTO users (email, password_hash, name, role, is_active) VALUES
('admin@library.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Library Administrator', 'admin', true),
('cashier@library.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Library Cashier', 'cashier', true),
('user@library.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Regular User', 'user', true);
