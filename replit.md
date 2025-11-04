# FeedConnect - Bilingual Animal Feed Platform for Kenyan Farmers

## Overview
FeedConnect is a comprehensive web platform connecting peri-urban farmers in Kenya with affordable animal feed suppliers. The platform features full bilingual support (English/Kiswahili), M-Pesa payment integration, role-based dashboards, and a USSD mockup for feature phone users.

## Tech Stack
- **Frontend**: React 18, TypeScript, Vite, Wouter (routing), TailwindCSS, Shadcn/UI
- **Backend**: Express, PostgreSQL (via Neon), Drizzle ORM
- **Authentication**: Replit Auth with role-based access control
- **State Management**: TanStack Query v5
- **Design**: Poppins (headings), Inter (body), green agricultural theme

## User Roles
1. **Farmer**: Browse/compare feed, place orders, track deliveries, M-Pesa payments
2. **Supplier**: Manage feed products, view orders, sales analytics
3. **Delivery Partner**: View assigned deliveries, update status, delivery tracking
4. **Administrator**: User management, platform analytics, approvals, reports

## Database Schema
Located in `shared/schema.ts`:
- **users**: id (serial), oidcId, role (farmer/supplier/delivery_partner/admin), email, name, phoneNumber, location, status (pending/approved/rejected)
- **feed_products**: id (serial), supplierId, name, nameKiswahili, description, descriptionKiswahili, pricePerKg, unit, stockQuantity, category, nutritionalInfo, imageUrl
- **orders**: id (varchar UUID), farmerId, supplierId, status (pending/confirmed/in_transit/delivered/cancelled), totalAmount, deliveryAddress, createdAt, updatedAt
- **order_items**: id (serial), orderId, productId, quantity, pricePerKg
- **payments**: id (serial), orderId, amount, mpesaReceiptNumber, phoneNumber, status (pending/completed/failed), transactionDate
- **deliveries**: id (serial), orderId, deliveryPartnerId, status (assigned/picked_up/in_transit/delivered), estimatedDeliveryDate, actualDeliveryDate, currentLocation

## Key Features
### Bilingual Support (English/Kiswahili)
- Complete translation system in `client/src/lib/i18n.ts` and `client/src/contexts/LanguageContext.tsx`
- All UI strings use `t()` function
- Product names and descriptions stored bilingually in database
- Language switcher persists preference in localStorage

### M-Pesa Payment Integration
- Simulated Daraja API flow (STK push)
- Payment modal in `client/src/components/MpesaPaymentModal.tsx`
- Backend creates payment record, simulates confirmation after 3 seconds
- Polls payment status and updates order accordingly
- Invalidates TanStack Query caches on completion

### Role-Based Dashboards
#### Farmer Dashboard (`client/src/pages/farmer-dashboard.tsx`)
- Feed catalog with search/filter
- Side-by-side feed comparison (up to 3 products)
- Quick order with M-Pesa payment
- Recent orders with status tracking
- Stats cards: Total Spent, Active Orders, Completed Orders

#### Supplier Dashboard (`client/src/pages/supplier-dashboard.tsx`)
- Product management (CRUD operations)
- Order management with status updates
- Sales analytics charts (trend, product performance)
- Stats cards: Total Sales, Pending Orders, Products Listed

#### Delivery Dashboard (`client/src/pages/delivery-dashboard.tsx`)
- Assigned deliveries list
- Status updates (assigned → picked_up → in_transit → delivered)
- Delivery route map mockup
- Stats cards: Assigned, In Transit, Delivered

#### Admin Dashboard (`client/src/pages/admin-dashboard.tsx`)
- User approval workflow (pending suppliers/delivery partners)
- Platform analytics (user distribution, monthly orders)
- System reports (total users, transactions, success rate, revenue)
- Stats cards: Total Users, Total Transactions, Platform Revenue

### USSD Mockup
- Feature phone interface simulation in `client/src/components/UssdMockup.tsx`
- Displays alongside web UI on desktop
- Menu-driven navigation mockup

## API Endpoints
Located in `server/routes.ts`:

### Authentication
- `GET /api/auth/user` - Get current authenticated user
- `POST /api/auth/logout` - Logout user

### Products
- `GET /api/feeds` - List all feed products
- `POST /api/feeds` - Create new product (supplier only)
- `PATCH /api/feeds/:id` - Update product (supplier only)
- `DELETE /api/feeds/:id` - Delete product (supplier only)

### Orders
- `POST /api/orders` - Create new order (farmer only)
- `GET /api/orders/my-orders` - Get farmer's orders
- `GET /api/orders/supplier-orders` - Get supplier's orders
- `PATCH /api/orders/:id/status` - Update order status

### Payments
- `POST /api/payments/mpesa` - Initiate M-Pesa payment
- `GET /api/payments/order/:orderId` - Get payment by order ID

### Deliveries
- `GET /api/deliveries/assigned` - Get deliveries for delivery partner
- `PATCH /api/deliveries/:id/status` - Update delivery status

### Admin
- `GET /api/admin/pending-users` - Get users pending approval
- `PATCH /api/admin/approve-user/:id` - Approve user
- `PATCH /api/admin/reject-user/:id` - Reject user
- `GET /api/admin/users` - Get all users
- `GET /api/admin/orders` - Get all orders

## Development Workflow
1. Run `npm run dev` to start the application (already configured in workflow)
2. Database schema changes: Update `shared/schema.ts`, then run `npm run db:push --force`
3. Seed data: Run `npm run db:seed` to populate with sample products and supplier users

## Current State
✅ Complete database schema with all tables and relations
✅ Full bilingual support (English/Kiswahili) throughout UI
✅ Replit Auth integration with role-based access control
✅ All dashboards implemented with real API data
✅ M-Pesa payment flow wired to backend with polling
✅ USSD mockup for feature phone access
✅ Responsive mobile-first design with Tailwind/Shadcn
✅ Comprehensive translation system with no hard-coded English
✅ Seeded database with initial products and supplier users

## Known Limitations
- Supplier analytics charts use some mock data (salesData, productPerformance) - pending real aggregation queries
- M-Pesa integration is simulated (not connected to real Daraja API)
- USSD is a mockup for demonstration purposes
- Map visualization is placeholder (route optimization coming soon)

## Future Enhancements
- Real-time delivery tracking with actual GPS integration
- SMS notifications for order updates
- Advanced analytics with date range filters
- Export reports to PDF/CSV
- Multi-currency support
- Product reviews and ratings
- Bulk order discounts
