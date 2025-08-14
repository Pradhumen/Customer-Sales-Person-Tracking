-- Create users table for authentication and roles
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) CHECK (role IN ('admin', 'sales')) NOT NULL DEFAULT 'sales',
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create contacts table for Google Sheets data
CREATE TABLE contacts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  company VARCHAR(255),
  position VARCHAR(255),
  address TEXT,
  notes TEXT,
  status VARCHAR(20) CHECK (status IN ('new', 'contacted', 'interested', 'not_interested', 'callback')) DEFAULT 'new',
  google_sheet_row_id INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create contact_interactions table to track which salesperson accessed which contact
CREATE TABLE contact_interactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  contact_id UUID REFERENCES contacts(id) ON DELETE CASCADE,
  action VARCHAR(50) NOT NULL, -- 'viewed', 'called', 'updated'
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_contacts_status ON contacts(status);
CREATE INDEX idx_contact_interactions_user_id ON contact_interactions(user_id);
CREATE INDEX idx_contact_interactions_contact_id ON contact_interactions(contact_id);
CREATE INDEX idx_contact_interactions_created_at ON contact_interactions(created_at);

-- Insert sample admin user (password: admin123)
INSERT INTO users (email, password_hash, role, name) VALUES 
('admin@company.com', '$2b$10$rOz8vQQ9mK5P8xJ1mJ5Q5eF5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q', 'admin', 'Admin User');

-- Insert sample sales users (password: sales123)
INSERT INTO users (email, password_hash, role, name) VALUES 
('sales1@company.com', '$2b$10$rOz8vQQ9mK5P8xJ1mJ5Q5eF5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5S', 'sales', 'Sales Person 1'),
('sales2@company.com', '$2b$10$rOz8vQQ9mK5P8xJ1mJ5Q5eF5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5T', 'sales', 'Sales Person 2');

-- Insert sample contact data
INSERT INTO contacts (name, email, phone, company, position, address, status, google_sheet_row_id) VALUES 
('John Doe', 'john@example.com', '+1234567890', 'Tech Corp', 'Manager', '123 Main St, City', 'new', 1),
('Jane Smith', 'jane@example.com', '+1234567891', 'Business Inc', 'Director', '456 Oak Ave, Town', 'new', 2),
('Bob Johnson', 'bob@example.com', '+1234567892', 'Sales Ltd', 'VP Sales', '789 Pine Rd, Village', 'new', 3),
('Alice Brown', 'alice@example.com', '+1234567893', 'Marketing Co', 'CMO', '321 Elm St, City', 'new', 4),
('Charlie Wilson', 'charlie@example.com', '+1234567894', 'Finance LLC', 'CFO', '654 Maple Dr, Town', 'new', 5);

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_interactions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Users can only see their own profile
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid()::text = id::text);

-- Admins can see all contacts, sales people can see all contacts
CREATE POLICY "All authenticated users can view contacts" ON contacts
  FOR SELECT USING (true);

-- All authenticated users can update contacts
CREATE POLICY "All authenticated users can update contacts" ON contacts
  FOR UPDATE USING (true);

-- Users can view their own interactions, admins can view all
CREATE POLICY "Users can view interactions" ON contact_interactions
  FOR SELECT USING (
    auth.uid()::text = user_id::text OR 
    EXISTS (SELECT 1 FROM users WHERE users.id::text = auth.uid()::text AND role = 'admin')
  );

-- Users can insert their own interactions
CREATE POLICY "Users can insert interactions" ON contact_interactions
  FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);