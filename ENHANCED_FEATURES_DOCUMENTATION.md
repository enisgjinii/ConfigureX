# Enhanced ConfigureX Features Documentation

## Overview

This document describes all the enhancements made to the ConfigureX application, including comprehensive Firebase security rules, enhanced user settings pages, and expanded Stripe integration.

## Table of Contents

1. [Firebase Security Rules](#firebase-security-rules)
2. [User Settings Pages](#user-settings-pages)
3. [Stripe Integration](#stripe-integration)
4. [API Endpoints](#api-endpoints)
5. [Environment Variables](#environment-variables)

---

## Firebase Security Rules

### Overview

Comprehensive security rules have been implemented to protect all Firebase collections with proper access controls.

### Collections Covered

#### 1. Users Collection

- **Path**: `/users/{userId}`
- **Read**: Owner or Admin
- **Write**: Owner only
- **Create**: Any authenticated user
- **Sub-collections**:
  - `subscription/` - User subscription data
  - `activity/` - User activity logs

#### 2. Models Collection

- **Path**: `/models/{modelId}`
- **Read**: Public models or owner or admin
- **Create**: Authenticated users with valid tier
- **Update/Delete**: Owner or admin
- **Sub-collections**:
  - `versions/` - Model version history

#### 3. Contacts Collection

- **Path**: `/contacts/{contactId}`
- **Read**: Admin only
- **Create**: Anyone (for contact form submissions)
- **Update/Delete**: Admin only

#### 4. Projects Collection

- **Path**: `/projects/{projectId}`
- **Read/Write**: Owner or admin
- **Create**: Authenticated users with valid tier
- **Sub-collections**:
  - `configurations/` - Project configurations

#### 5. Clients Collection

- **Path**: `/clients/{clientId}`
- **Read**: Authenticated users
- **Create**: Authenticated users with valid tier
- **Update/Delete**: Owner or admin
- **Sub-collections**:
  - `analytics/` - Client analytics (public writes for tracking)

#### 6. Billing Collection

- **Path**: `/billing/{userId}`
- **Read**: Owner or admin
- **Write**: Admin only (managed by webhooks)
- **Sub-collections**:
  - `invoices/` - User invoices
  - `payment_methods/` - User payment methods

#### 7. Subscriptions Collection

- **Path**: `/subscriptions/{subscriptionId}`
- **Read**: Owner or admin
- **Write**: Admin only (managed by Stripe webhooks)

#### 8. Additional Collections

- `analytics/` - Admin only
- `notifications/` - User can read/update their own
- `feature_flags/` - Read by authenticated, write by admin
- `templates/` - Public read, admin write

### Helper Functions

```typescript
isAuthenticated(); // Checks if user is logged in
isOwner(userId); // Checks if user owns the resource
isAdmin(); // Checks if user has admin role
hasValidTier(); // Checks if user has a valid subscription tier
```

---

## User Settings Pages

### Layout Structure

**Path**: `/app/(dashboard)/settings/layout.tsx`

A comprehensive settings layout with:

- Sidebar navigation
- User profile display
- Quick links to all settings pages
- Responsive design

### Navigation Items

1. **Profile** - Personal information management
2. **Appearance** - UI customization
3. **Billing & Plans** - Subscription and payment management
4. **Security** - Coming soon
5. **Notifications** - Coming soon

---

### 1. Profile Page

**Path**: `/app/(dashboard)/settings/profile/page.tsx`

#### Features

**Profile Picture**

- Upload avatar (JPG, PNG, GIF)
- Max size: 2MB
- Stored in Firebase Storage
- Real-time preview

**Basic Information**

- Display Name (required)
- Email (read-only)
- Bio (500 character limit)
- Company
- Location
- Website

**Account Information**

- Current subscription tier with badge
- Member since date
- Plan pricing display

**Functionality**

- Auto-save with feedback
- Real-time validation
- Firebase Firestore sync
- Firebase Auth profile update

---

### 2. Appearance Page

**Path**: `/app/(dashboard)/settings/appearance/page.tsx`

#### Features

**Theme Selection**

- Light mode
- Dark mode
- System (follows OS preference)
- Visual preview cards

**Accent Colors** (Coming Soon)

- 6 color options
- Live preview

**Display Preferences**

- Font size (Small/Medium/Large)
- Compact mode toggle
- High contrast mode
- Show grid lines toggle
- Backdrop blur effects toggle

**Animation Preferences**

- Animation level (Reduced/Normal/Enhanced)
- Reduce motion accessibility toggle

**Persistence**

- All preferences saved to Firestore
- Applied across all sessions

---

### 3. Billing & Plans Page

**Path**: `/app/(dashboard)/settings/billing/page.tsx`

#### Features

**Current Plan Display**

- Tier badge with color coding
- Monthly price
- AI credits usage with progress bar
- Next renewal date
- Cancellation status alerts
- Demo mode indicator

**Plan Management**

- Upgrade to higher tiers
- View available upgrade options
- Manage payment methods
- Cancel subscription
- Reactivate canceled subscription

**Plan Features**

- List of included features
- Tier comparison

**Invoice History**

- Table of all invoices
- Date, amount, status
- Download PDF receipts
- View hosted invoice page
- Last 10 invoices displayed

**Payment Management**

- Stripe Customer Portal integration
- Update payment method
- View billing history
- Manage subscriptions

**Upgrade Flow**

- Modal with all available upgrades
- Feature comparison
- Direct checkout initiation
- Success/cancel handling

---

## Stripe Integration

### Overview

Comprehensive Stripe integration with webhooks, customer portal, and subscription management.

### Components

#### 1. Checkout API

**Path**: `/app/api/stripe/checkout/route.ts`

**Features**:

- Creates Stripe Checkout sessions
- Handles existing customers
- Stores userId in customer metadata
- Supports promotion codes
- Returns checkout URL

**Request Body**:

```json
{
  "tier": "pro|business|enterprise",
  "customerEmail": "user@example.com",
  "userId": "firebase-user-id",
  "successUrl": "/settings/billing?success=true",
  "cancelUrl": "/settings/billing?canceled=true"
}
```

#### 2. Webhook Handler

**Path**: `/app/api/webhooks/stripe/route.ts`

**Handled Events**:

- `checkout.session.completed` - New subscription
- `customer.subscription.created` - Subscription created
- `customer.subscription.updated` - Subscription changed
- `customer.subscription.deleted` - Subscription canceled
- `invoice.paid` - Payment successful
- `invoice.payment_failed` - Payment failed
- `customer.created` - Customer created
- `customer.updated` - Customer updated

**Actions**:

- Updates user tier in Firestore
- Stores subscription details
- Records invoice history
- Creates notifications for failed payments
- Handles cancellations

#### 3. Customer Portal

**Path**: `/app/api/stripe/create-portal-session/route.ts`

**Features**:

- Creates Stripe Customer Portal session
- Allows users to manage payment methods
- View billing history
- Update subscription

**Request Body**:

```json
{
  "customerId": "cus_xxxxx",
  "returnUrl": "/settings/billing"
}
```

#### 4. Cancel Subscription

**Path**: `/app/api/stripe/cancel-subscription/route.ts`

**Features**:

- Cancels at period end (doesn't immediately terminate)
- Stores cancellation reason and feedback
- Returns cancellation details

**Request Body**:

```json
{
  "subscriptionId": "sub_xxxxx",
  "cancelReason": "too_expensive",
  "feedback": "Optional feedback text"
}
```

#### 5. Reactivate Subscription

**Path**: `/app/api/stripe/reactivate-subscription/route.ts`

**Features**:

- Removes cancel_at_period_end flag
- Continues subscription

**Request Body**:

```json
{
  "subscriptionId": "sub_xxxxx"
}
```

#### 6. Sync Subscription

**Path**: `/app/api/stripe/sync/route.ts`

**Features**:

- Finds customer by email
- Locates active subscriptions
- Returns tier information
- Helpful for account recovery

---

## API Endpoints

### Stripe Endpoints

| Endpoint                              | Method | Description                |
| ------------------------------------- | ------ | -------------------------- |
| `/api/stripe/checkout`                | POST   | Create checkout session    |
| `/api/stripe/checkout`                | GET    | Get pricing information    |
| `/api/stripe/sync`                    | POST   | Sync subscription by email |
| `/api/stripe/create-portal-session`   | POST   | Open customer portal       |
| `/api/stripe/cancel-subscription`     | POST   | Cancel subscription        |
| `/api/stripe/reactivate-subscription` | POST   | Reactivate subscription    |
| `/api/webhooks/stripe`                | POST   | Handle Stripe webhooks     |

### Other Endpoints

| Endpoint                | Method  | Description              |
| ----------------------- | ------- | ------------------------ |
| `/api/contact`          | POST    | Submit contact form      |
| `/api/ai/*`             | Various | AI-related endpoints     |
| `/api/models/*`         | Various | 3D model management      |
| `/api/configurations/*` | Various | Configuration management |

---

## Environment Variables

### Required Variables

```env
# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Stripe
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Stripe Price IDs

Update in `/lib/stripe-config.ts`:

```typescript
export const STRIPE_PRICES = {
  pro: {
    priceId: "price_xxxxx", // Your Pro price ID
    price: 59,
    features: [...]
  },
  business: {
    priceId: "price_xxxxx", // Your Business price ID
    price: 99,
    features: [...]
  },
  enterprise: {
    priceId: "", // Contact sales
    price: null,
    features: [...]
  }
};
```

---

## Setup Instructions

### 1. Deploy Firebase Rules

```bash
firebase deploy --only firestore:rules
```

### 2. Configure Stripe Webhook

1. Go to Stripe Dashboard > Developers > Webhooks
2. Add endpoint: `https://yourdomain.com/api/webhooks/stripe`
3. Select events:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`
   - `customer.created`
   - `customer.updated`
4. Copy webhook secret to `.env.local`

### 3. Configure Stripe Customer Portal

1. Go to Stripe Dashboard > Settings > Customer Portal
2. Enable portal
3. Configure allowed actions:
   - Update payment method
   - View invoices
   - Cancel subscription
4. Set branding and messaging

### 4. Test Stripe Integration

Use Stripe test cards:

- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- 3D Secure: `4000 0025 0000 3155`

Use Stripe CLI to test webhooks locally:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

---

## Security Considerations

### Firebase

- All sensitive operations require authentication
- Admin actions require admin role in user document
- Write operations to billing/subscriptions are admin-only
- Webhooks update data via admin SDK or secure rules

### Stripe

- Webhook signature verification is mandatory
- Customer metadata includes userId for user mapping
- All API calls are server-side only
- Never expose secret key client-side

### User Data

- Passwords managed by Firebase Auth
- PII stored in Firestore with proper access control
- Payment data stored only in Stripe
- Avatars stored in Firebase Storage with access rules

---

## Troubleshooting

### Webhook Not Working

1. Check webhook secret in environment variables
2. Verify webhook signature in Stripe dashboard
3. Check logs: `firebase functions:log`
4. Test with Stripe CLI

### Subscription Not Syncing

1. Verify userId in customer metadata
2. Check Firestore rules allow webhook writes
3. Verify price IDs in config match Stripe
4. Check user document exists in Firestore

### Portal Session Fails

1. Verify customer has valid subscription
2. Check customer portal is enabled in Stripe
3. Verify return URL is correct
4. Check customerId is correct

### Invoice Not Showing

1. Verify invoice webhook was received
2. Check billing collection structure
3. Verify user has permission to read billing data
4. Check invoice was marked as paid in Stripe

---

## Future Enhancements

### Planned Features

- [ ] Team subscriptions
- [ ] Annual billing discount
- [ ] Usage-based pricing
- [ ] Multiple payment methods
- [ ] Tax calculation
- [ ] Subscription pausing
- [ ] Seat management for team plans
- [ ] Revenue analytics dashboard

### Improvements

- [ ] Email notifications for payment failures
- [ ] Proration handling for upgrades/downgrades
- [ ] Trial period management
- [ ] Referral program
- [ ] Coupon management UI

---

## Support

For issues or questions:

- Check error logs in Firebase Console
- Review Stripe Dashboard for payment issues
- Contact support through `/contact` page
- Refer to Firebase and Stripe documentation

---

**Last Updated**: 2024
**Version**: 2.0.0
