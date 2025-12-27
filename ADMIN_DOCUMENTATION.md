# Admin Panel Documentation

## Overview

The ConfigureX Admin Panel is a comprehensive dashboard for managing users, subscriptions, 3D models, contact inquiries, and platform analytics.

## Features

### 1. Dashboard (`/admin`)

- **Key Metrics Overview**
  - Total users, active users, revenue tracking
  - Pro/Business/Enterprise subscriber counts
  - Model library statistics
  - Contact inquiries tracking
- **Analytics Widgets**
  - Conversion rate tracking
  - User activity metrics
  - Quick stats summary
  - Revenue calculations (MRR)

- **Recent Activity Feed**
  - Latest user signups
  - Recent platform events
  - Quick actions panel

### 2. Users Management (`/admin/users`)

- **User List with Advanced Filtering**
  - Search by email or User ID
  - Filter by subscription tier
  - Filter by status (active, canceled, past_due)
  - Sort by multiple fields

- **Bulk Actions**
  - Select multiple users
  - Bulk tier updates
  - Clear selection

- **Individual User Actions**
  - View user details
  - Copy User ID / Email
  - Update subscription tier
  - View Stripe information

- **Export Functionality**
  - Export users to CSV
  - Includes all relevant data

### 3. Plans & Billing (`/admin/plans`)

- **Revenue Dashboard**
  - Monthly recurring revenue (MRR)
  - Annual revenue projections
  - Subscriber count by tier
  - Churn rate tracking

- **Subscription Analytics**
  - Distribution by tier
  - Revenue breakdown
  - Customer lifetime value (CLV)
  - Average revenue per user (ARPU)

- **Pricing Configuration**
  - View current Stripe pricing
  - Direct links to Stripe Dashboard
  - Integration instructions

### 4. Models Library (`/admin/models`)

- **3D Model Management**
  - Upload models (.glb, .gltf, .obj, .stl, .fbx)
  - Preview and download
  - Toggle public/private status
  - Delete models

- **Storage Management**
  - Track storage usage
  - Visual storage meter
  - Model statistics

- **Features**
  - Drag & drop upload
  - Search functionality
  - File type validation
  - Upload progress tracking

### 5. Contact Inquiries (`/admin/contacts`)

- **Message Management**
  - View all contact form submissions
  - Filter by status (unread, read, archived)
  - Priority management (low, medium, high)
  - Search messages

- **Message Actions**
  - Reply via email (opens mail client)
  - Mark as read
  - Archive messages
  - Delete messages
  - Update priority

- **Statistics**
  - Total messages count
  - Unread count
  - Read count
  - Archived count

### 6. Analytics (`/admin/analytics`)

- **Growth Trends**
  - User growth charts
  - Revenue growth tracking
  - Month-over-month comparisons

- **Feature Usage**
  - Most popular features
  - Usage percentages
  - Engagement metrics

- **User Activity**
  - Active vs inactive users
  - Weekly activity rates
  - Platform health indicators

- **Export Capabilities**
  - Export analytics to CSV
  - Historical data tracking

### 7. Settings (`/admin/settings`)

- **General Settings**
  - Site name and description
  - Contact email
  - Maintenance mode toggle
  - Analytics enablement

- **User Management**
  - Allow/disallow new signups
  - Email verification requirements
  - Admin access control

- **Integrations**
  - Stripe API configuration
  - Firebase settings
  - Slack webhook (optional)

- **Notifications**
  - Enable/disable notifications
  - Email notification preferences
  - Event configuration

## Access Control

### Admin Authentication

- Protected by Firebase Authentication
- Admin whitelist in `app/admin/layout.tsx`
- Currently configured emails:
  - `enisgjini@icloud.com`
  - `admin@configurex.io`

### Adding New Admins

1. Open `app/admin/layout.tsx`
2. Add email to `ADMIN_EMAILS` array:

```typescript
const ADMIN_EMAILS = [
  "enisgjini@icloud.com",
  "admin@configurex.io",
  "newadmin@example.com", // Add here
];
```

## Technical Stack

### Frontend

- **Framework**: Next.js 14 (App Router)
- **UI Components**: Shadcn/ui
- **Styling**: Tailwind CSS
- **State Management**: React Hooks
- **Forms**: React Hook Form
- **Notifications**: Sonner

### Backend

- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **Storage**: Firebase Storage (for models)
- **Payments**: Stripe

### Data Collections

#### users

- `id`: string (auto-generated)
- `email`: string
- `subscriptionTier`: 'free' | 'pro' | 'business' | 'enterprise'
- `credits`: number
- `subscriptionStatus`: string
- `stripeCustomerId`: string (optional)
- `stripeSubscriptionId`: string (optional)
- `lastActive`: timestamp
- `createdAt`: timestamp

#### models

- `id`: string
- `name`: string
- `type`: string (file extension)
- `size`: string (formatted)
- `sizeBytes`: number
- `uploadedAt`: timestamp
- `status`: 'public' | 'private'
- `category`: string (optional)
- `description`: string (optional)

#### contacts

- `id`: string
- `email`: string
- `firstName`: string (optional)
- `lastName`: string (optional)
- `projectType`: string (optional)
- `budget`: string (optional)
- `details`: string
- `status`: 'read' | 'unread' | 'archived'
- `priority`: 'low' | 'medium' | 'high'
- `createdAt`: timestamp

## Navigation Structure

```
/admin
├── / (Dashboard)
├── /users (User Management)
├── /plans (Plans & Billing)
├── /models (3D Models Library)
├── /contacts (Contact Inquiries)
├── /analytics (Analytics Dashboard)
└── /settings (Admin Settings)
```

## UI Features

### Responsive Design

- Mobile-friendly sidebar
- Collapsible navigation
- Responsive tables and cards
- Touch-friendly controls

### Theme Support

- Light/Dark mode compatible
- Consistent color scheme
- Accessible contrast ratios

### Performance

- Optimistic updates
- Loading states
- Error handling
- Toast notifications

## Common Tasks

### Update User Subscription

1. Navigate to `/admin/users`
2. Find user in table
3. Click three-dot menu
4. Select "Change Tier" → Choose tier

### Upload 3D Model

1. Navigate to `/admin/models`
2. Click "Upload Model" button
3. Select file (.glb, .gltf, .obj, .stl, .fbx)
4. Wait for upload completion

### Respond to Contact

1. Navigate to `/admin/contacts`
2. Find message
3. Click "Reply via Email"
4. Email client opens with pre-filled subject

### Export User Data

1. Navigate to `/admin/users`
2. Apply any filters (optional)
3. Click "Export CSV"
4. File downloads automatically

## Security Considerations

### Data Protection

- Admin routes protected by authentication
- Firebase security rules enforce access control
- Sensitive data (API keys) in environment variables

### Best Practices

- Regularly review admin access list
- Use environment variables for secrets
- Enable two-factor authentication
- Monitor admin activity logs

## Troubleshooting

### Can't Access Admin Panel

- Ensure you're logged in
- Verify your email is in `ADMIN_EMAILS`
- Check Firebase auth status
- Clear browser cache

### Data Not Loading

- Check Firebase connection
- Verify Firestore rules
- Check browser console for errors
- Ensure collections exist

### Upload Failing

- Check file size limits
- Verify file type is supported
- Check storage quotas
- Review Firebase Storage rules

## Future Enhancements

### Planned Features

- [ ] Advanced user search with filters
- [ ] Bulk email to users
- [ ] Custom report generation
- [ ] Activity audit logs
- [ ] Role-based permissions
- [ ] API key management
- [ ] Webhook configuration
- [ ] Data import/export tools

## Support

For issues or questions:

- Email: support@configurex.io
- Documentation: /docs
- GitHub Issues: [repository link]

## Version History

### v1.0.0 (Current)

- Initial admin panel release
- Complete user management
- Model library system
- Contact management
- Analytics dashboard
- Settings page
