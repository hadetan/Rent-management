# Rental Property Management System

## Core Features

### Property Management (P0)

- Property listing with status (Rented/Vacant)
- Property details (location, amenities, rent amount)
- Vacancy duration tracking
- Property maintenance records

### Tenant Management (P0)

- Tenant profiles and contact information
- Lease period tracking (start and end dates)
- Document storage (agreements, ID proofs)
- Tenant history

### Payment Tracking (P0)

- Monthly rent payment status
- Payment mode recording (Cash/Online)
- Payment history
- Outstanding payment alerts
- Receipt generation

## Screens/Views

### 1. Dashboard (P0)

- Properties overview (Total/Rented/Vacant)
- This month's collection status
- Upcoming lease endings
- Payment dues summary
- Quick actions menu

### 2. Properties Screen (P0)

- List view of all properties
- Status indicators
- Quick filters (All/Rented/Vacant)
- Property details view
- Add/Edit property functionality

### 3. Tenants Screen (P0)

- Active tenants list
- Tenant details view
- Lease information
- Payment history
- Add/Edit tenant functionality

### 4. Payments Screen (P0)

- Monthly payment tracking
- Payment collection form
- Payment history view
- Payment mode selection
- Receipt management

### 5. Reports Section (P1)

- Monthly collection reports
- Vacancy reports
- Tenant history reports
- Payment mode analysis

## Key Metrics (P1)

- Total revenue per month
- Vacancy rate
- Payment collection rate
- Average tenant duration
- Property utilization rate

## Notifications (P2)

- Rent due reminders
- Lease ending alerts
- Payment received confirmations
- Vacant property alerts

## Fields

### Property Management (P0)

- Property listing with status (Rented/Vacant)
- Property fields:
  * Property ID (auto-generated)
  * Property name
  * Address (Breakup not needed)
  * Property type (Apartment/House/Commercial)
  * Floor/Unit number
  * Area
  * Planned rent amount
  * Available amenities (checklist)
  * Current status (Rented/Vacant)
  * Date added
  * Additional notes

### Tenant Management (P0)

- Tenant fields:
  * Tenant ID (auto-generated)
  * Full name
  * Contact details
    - Phone number
    - Email address (optional)
    - Emergency contact
  * Aadhar No
  * PAN
  * Start date
  * End date
  * Monthly rent
  * Security deposit paid
  * Payment due date
  * Assigned property ID
  * Status (Active/Inactive)
  * Notes

### Payments (P0)

- Bill fields:
  * Bill ID (auto-generated)
  * Month (MMM-YYYY format)
  * Status (Due/Completed/Cancelled)
  * Tenant ID
  * Property ID
  * Amount
  * Due Date
  * Payment Date
- Payment fields:
  * Payment ID (auto-generated)
  * Bill ID
  * Tenant ID
  * Property ID
  * Total amount
  * GST amount
  * Payment date
  * Payment mode (Cash/Online/Other)
  * Payment to (Ahamad/Rehan/Irfan/Salman/Asad/Other)
  * Notes