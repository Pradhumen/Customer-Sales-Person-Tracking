# Database Migration Instructions

## Adding Lead Assignment Functionality

To enable the enhanced admin dashboard with lead assignment tracking, you need to run the following database migration:

### Step 1: Run the Migration SQL

Execute the SQL commands in `migrations/add_assigned_to_column.sql` in your Supabase SQL editor:

```sql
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
```

### Step 2: Verify the Migration

After running the migration, verify that:

1. The `assigned_to` column has been added to the `contacts` table
2. Existing contacts have been assigned to sales users
3. The new RLS policy is active

### Step 3: Test the Enhanced Dashboard

1. Login as an admin user (admin@company.com / admin123)
2. Navigate to the admin dashboard
3. Check the "Sales Performance" section to see detailed lead assignment data
4. Verify that the sidebar navigation works correctly

## New Features Added

### Enhanced Admin Dashboard
- **Sidebar Navigation**: Easy navigation between different sections
- **Sales Performance Overview**: Detailed table showing lead assignments and conversion rates
- **Lead Tracking**: Visual representation of lead conversion rates
- **Activity Summary**: Aggregated statistics across all sales personnel

### Improved Analytics API
- Enhanced `/api/admin/analytics` endpoint with detailed sales person statistics
- Lead assignment tracking
- Conversion rate calculations
- Better data organization for dashboard consumption

### Database Schema Updates
- Added `assigned_to` column to `contacts` table
- Updated TypeScript types to include lead assignment
- Enhanced RLS policies for better security

## Usage

The enhanced admin dashboard now provides:

1. **Dashboard**: Overview with summary cards and charts
2. **Sales Performance**: Detailed performance metrics for each sales person
3. **Lead Tracking**: Visual tracking of lead assignments and responses
4. **Activity Log**: Detailed interaction history
5. **Reports**: Summary reports and analytics

Each section is accessible through the sidebar and provides comprehensive insights into sales team performance and lead management.