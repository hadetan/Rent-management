# Rental Property Management System - Architecture

## Technical Stack

- Frontend: React (Create React App)
- Styling: Custom CSS
- Backend/Database: Supabase
- Authentication: Supabase Auth

## Database Schema (Supabase)

### properties

- id: uuid (PK)
- name: text
- address: text
- property_type: enum (Apartment, House, Commercial)
- floor_unit: text
- area: numeric
- planned_rent: numeric
- amenities: jsonb
- status: enum (Rented, Vacant)
- date_added: timestamp
- notes: text
- created_at: timestamp
- updated_at: timestamp

### tenants

- id: uuid (PK)
- full_name: text
- phone: text
- email: text
- emergency_contact: text
- aadhar_no: text
- pan_no: text
- start_date: date
- end_date: date
- monthly_rent: numeric
- security_deposit: numeric
- payment_due_date: integer
- property_id: uuid (FK)
- status: enum (Active, Inactive)
- notes: text
- created_at: timestamp
- updated_at: timestamp

### bills

- id: uuid (PK)
- month: text
- status: enum (Due, Completed, Cancelled)
- tenant_id: uuid (FK)
- property_id: uuid (FK)
- amount: numeric
- due_date: date
- payment_date: date
- created_at: timestamp
- updated_at: timestamp

### payments

- id: uuid (PK)
- bill_id: uuid (FK)
- tenant_id: uuid (FK)
- property_id: uuid (FK)
- total_amount: numeric
- gst_amount: numeric
- payment_date: date
- payment_mode: enum (Cash, Online, Other)
- payment_to: enum (Ahamad, Rehan, Irfan, Salman, Asad, Other)
- notes: text
- created_at: timestamp
- updated_at: timestamp

## Frontend Architecture

### Directory Structure

```plaintext
src/
├── assets/              # Images, icons, etc.
├── components/          # React components
│   ├── auth/           # Authentication related components
│   ├── dashboard/      # Dashboard components
│   ├── properties/     # Property management components
│   ├── tenants/       # Tenant management components
│   └── shared/        # Shared/common components
├── contexts/          # React context providers
├── pages/            # Main page components
├── styles/           # CSS files
│   ├── components/   # Component-specific styles
│   └── global.css    # Global styles
├── services/         # API and Supabase services
├── utils/           # Utility functions
└── types/          # TypeScript interfaces
```

## Required Supabase Setup

1. Create new Supabase project
2. Run the following SQL to create tables:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enum types
CREATE TYPE property_type AS ENUM ('Apartment', 'House', 'Commercial');
CREATE TYPE property_status AS ENUM ('Rented', 'Vacant');
CREATE TYPE tenant_status AS ENUM ('Active', 'Inactive');
CREATE TYPE bill_status AS ENUM ('Due', 'Completed', 'Cancelled');
CREATE TYPE payment_mode AS ENUM ('Cash', 'Online', 'Other');
CREATE TYPE payment_to AS ENUM ('Ahamad', 'Rehan', 'Irfan', 'Salman', 'Asad', 'Other');

-- Create tables
[Previous table definitions remain unchanged]
```

## Authentication Flow

1. Users will sign in using Supabase Auth
2. Protected routes will check for valid session
3. Implement route guards using React Router
