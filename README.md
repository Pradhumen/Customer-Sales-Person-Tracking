# Sales Management System

A Next.js application for managing sales contacts with role-based access for admins and sales personnel.

## Features

- **Authentication System**: Login/Signup with JWT tokens
- **Role-Based Access**: Admin and Sales person roles
- **Sales Dashboard**: One-at-a-time contact display for sales calls
- **Admin Dashboard**: Complete analytics and activity tracking
- **Contact Management**: Status tracking (new, contacted, interested, etc.)
- **Activity Logging**: Track all interactions between sales people and contacts

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Authentication**: JWT + bcrypt
- **Notifications**: React Hot Toast

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Create a `.env.local` file in the root directory and fill in your Supabase credentials:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Google Sheets API (for future integration)
GOOGLE_SHEETS_API_KEY=your_google_sheets_api_key_here
GOOGLE_SHEET_ID=your_google_sheet_id_here

# JWT Secret for authentication
JWT_SECRET=your_super_secret_jwt_key_here_min_32_chars

# App Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret_here

# Environment
NODE_ENV=development
```

### 3. Database Setup

1. Create a new Supabase project
2. Copy the SQL schema from the provided file and run it in your Supabase SQL editor
3. The schema includes sample data for testing

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Demo Credentials

**Admin Account:**
- Email: admin@company.com
- Password: admin123

**Sales Account:**
- Email: sales1@company.com
- Password: sales123

## Project Structure

```
├── lib/
│   ├── auth.ts          # Authentication utilities
│   └── supabase.ts      # Supabase client and types
├── pages/
│   ├── api/
│   │   ├── auth/        # Authentication endpoints
│   │   ├── contacts/    # Contact management endpoints
│   │   └── admin/       # Admin-only endpoints
│   ├── admin.tsx        # Admin dashboard
│   ├── sales.tsx        # Sales dashboard
│   ├── login.tsx        # Login page
│   ├── signup.tsx       # Signup page
│   └── index.tsx        # Home/redirect page
└── styles/
    └── globals.css      # Global styles with Tailwind
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration

### Contacts
- `GET /api/contacts` - Get all contacts
- `GET /api/contacts/next` - Get next contact for sales person
- `PUT /api/contacts/[id]` - Update contact status

### Admin
- `GET /api/admin/analytics` - Get analytics data for admin

## Database Schema

The application uses the following main tables:

- **users**: Store user accounts with roles
- **contacts**: Store contact information from Google Sheets
- **contact_interactions**: Track all interactions between users and contacts

## Features Breakdown

### For Sales Personnel:
- Clean, focused interface showing one contact at a time
- Action buttons to mark contact status (Called, Interested, Not Interested, Callback)
- Automatic progression through contact list
- No access to other sales person's activities

### For Admins:
- Complete overview of all sales activities
- Real-time statistics on contact statuses
- Detailed activity log with timestamps
- Sales person performance tracking

## Future Enhancements

- Google Sheets API integration for real-time contact sync
- Email templates and automated follow-ups
- Advanced reporting and analytics
- Call scheduling and reminder system
- Mobile-responsive improvements
- Bulk contact import/export

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Row Level Security (RLS) in Supabase
- Role-based access control
- Secure API endpoints with authentication middleware

## Development

To modify the application:

1. Update database schema in Supabase if needed
2. Modify API endpoints in `/pages/api/`
3. Update frontend components in `/pages/`
4. Add new types in `/lib/supabase.ts`

## Deployment

The application can be deployed on Vercel, Netlify, or any other Next.js-compatible platform. Make sure to:

1. Set up environment variables in your hosting platform
2. Update the database connection settings
3. Configure any necessary CORS settings
4. Test all functionality in production environment

## Support

For issues or questions, please refer to the documentation or create an issue in the project repository.


Developer Note: DB have only two tables first is users and second one is contacts and just assign the contact list to sales person he can call and then after call select any button what customer said this is customer outbound call system tracker.