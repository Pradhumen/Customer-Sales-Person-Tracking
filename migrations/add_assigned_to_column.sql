-- Add assigned_to column to contacts table for lead assignment tracking
ALTER TABLE contacts ADD COLUMN assigned_to UUID REFERENCES users(id) ON DELETE SET NULL;

-- Create index for better performance
CREATE INDEX idx_contacts_assigned_to ON contacts(assigned_to);

-- Update existing contacts to be assigned to sales users randomly for demo purposes
-- This is optional and can be removed in production
WITH sales_users AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY id) as rn
  FROM users WHERE role = 'sales'
),
contacts_with_rn AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY id) as rn
  FROM contacts
)
UPDATE contacts 
SET assigned_to = (
  SELECT su.id 
  FROM sales_users su 
  WHERE su.rn = ((contacts_with_rn.rn - 1) % (SELECT COUNT(*) FROM sales_users)) + 1
)
FROM contacts_with_rn 
WHERE contacts.id = contacts_with_rn.id;

-- Add RLS policy for assigned contacts
CREATE POLICY "Sales users can view assigned contacts" ON contacts
  FOR SELECT USING (
    assigned_to = auth.uid()::uuid OR 
    EXISTS (SELECT 1 FROM users WHERE users.id::text = auth.uid()::text AND role = 'admin')
  );