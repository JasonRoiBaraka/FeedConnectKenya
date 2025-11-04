# FeedConnect Design Guidelines

## Design Approach
**Reference-Based + Custom System**: Drawing from agricultural fintech platforms (M-Pesa, Twiga Foods) combined with modern dashboard patterns (Linear, Notion) to create an accessible, trust-building interface for Kenyan farmers.

## Typography System

**Primary Font: Poppins** (Headings, CTAs, Navigation)
- Hero/H1: 48px (mobile: 32px) - SemiBold
- H2/Section Titles: 36px (mobile: 24px) - SemiBold  
- H3/Card Headers: 24px (mobile: 18px) - Medium
- Dashboard Titles: 20px - Medium

**Secondary Font: Inter** (Body, Forms, Data)
- Body Text: 16px - Regular
- Form Labels: 14px - Medium
- Table Data: 14px - Regular
- Captions/Meta: 12px - Regular

**Bilingual Considerations**: Maintain identical sizing for English/Kiswahili. Add 1.5x line-height for readability.

## Layout & Spacing System

**Tailwind Units**: Use consistent spacing primitives: 2, 4, 6, 8, 12, 16, 20, 24
- Component padding: p-6 (desktop), p-4 (mobile)
- Section spacing: py-20 (desktop), py-12 (mobile)
- Card gaps: gap-6 (desktop), gap-4 (mobile)
- Form field spacing: space-y-4

**Grid Patterns**:
- Feed catalog: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Dashboard stats: grid-cols-2 lg:grid-cols-4
- Comparison view: grid-cols-1 lg:grid-cols-2
- USSD mockup: Fixed width 360px alongside main content on desktop

## Component Library

### Buttons
**Primary** (Green from guide images): Rounded-lg (12px), px-6, py-3, font-medium, drop-shadow-sm
**Secondary** (White with green border): Same dimensions, border-2
**Danger** (Red for delete/cancel): Same structure
**Blur Background** (On hero images): backdrop-blur-md, bg-white/20, border border-white/30

### Cards
Rounded-2xl (16px), soft shadow (shadow-lg), bg-white, p-6
- Feed product cards: Image top, title, price, supplier badge, "Compare" + "Order" buttons
- Dashboard stats: Icon, value (large), label, trend indicator
- Order tracking: Timeline with animated progress dots

### Forms & Inputs
Rounded-xl (12px), border-gray-200, focus:border-green-500, px-4, py-3
- Bilingual labels positioned above inputs
- M-Pesa phone number: Kenya flag icon prefix (+254)
- Validation: Inline error messages in red, success in green

### Tables
Clean, minimal borders, alternating row backgrounds (gray-50/white)
- Sticky headers on scroll
- Action buttons (view/edit/delete) right-aligned
- Mobile: Convert to stacked cards

### Modals & Overlays
Centered, max-w-2xl, rounded-2xl, shadow-2xl, backdrop-blur-sm
- M-Pesa modal: Phone mockup illustration, STK push animation (pulsing circle), confirmation checkmark
- Close button: top-right, rounded-full, hover:bg-gray-100

### Charts (Order Analytics)
Use Chart.js with green color scheme from guide
- Line charts: Order trends over time
- Bar charts: Supplier performance comparison
- Donut charts: Feed type distribution

## Screen-Specific Layouts

### Landing Page
**Hero Section** (80vh): Full-width agricultural hero image (farmers with livestock), overlay with blurred-background CTAs, bilingual tagline
**Features Grid**: 3-column (desktop), icons + titles + descriptions
**How It Works**: Numbered steps with illustrations
**Testimonials**: 2-column farmer quotes with photos
**CTA Section**: Green background, white text, centered "Get Started" button

### Dashboards (All Roles)
**Sidebar Navigation** (240px desktop, collapsible mobile): Logo top, role-specific menu items, language switcher bottom
**Top Bar**: Breadcrumbs, search (farmers only), notifications, profile dropdown
**Main Content**: 24px padding, white background, cards with 16px gaps

**Farmer Dashboard**: Stats row (4 cards), feed catalog grid, recent orders table
**Supplier Dashboard**: Analytics charts, product management table, pending orders
**Delivery Dashboard**: Map mockup (embedded iframe or static image placeholder), delivery cards, status buttons
**Admin Dashboard**: 4-tab layout (Users, Reports, Approvals, Analytics), data tables with filters

### Feed Comparison
Side-by-side cards (max 3), sticky comparison table, highlight differences, "Add to Order" buttons

### M-Pesa Payment Flow
1. Order summary card
2. Phone number input with Kenya flag
3. "Send STK Push" button triggers modal
4. Modal: Phone illustration, pulsing animation, "Waiting for payment..." text
5. Success state: Green checkmark, order confirmation details

### USSD Mockup
Feature-phone frame (Nokia-style), green monochrome screen
Menu structure:
```
*123# FeedConnect
1. Register (Jisajili)
2. View Feed (Tazama Chakula)
3. Order (Agiza)
4. Track Order (Fuatilia)
```
Show 3-4 screen states with back/cancel navigation

## Responsive Behavior
**Mobile (<768px)**: Single column, hamburger menu, bottom navigation for dashboards, swipeable feed cards
**Tablet (768-1024px)**: 2-column grids, visible sidebar
**Desktop (>1024px)**: Full layouts, USSD mockup alongside main content

## Interactive Elements
- Hover states: Lift cards (translateY(-4px)), brighten buttons
- Order tracking: Animated progress line, pulsing active step
- Language switcher: Smooth fade transition between EN/KI
- Toast notifications: Slide from top-right, auto-dismiss (5s)
- Loading states: Skeleton screens for data tables/charts

## Images & Icons

**Hero Image**: Wide agricultural scene (farmers, livestock, feed sacks), warm natural lighting, authentic Kenyan setting

**Icons**: Heroicons via CDN - use outline style consistently
- Navigation: home, shopping-cart, truck, users, chart-bar
- Actions: plus, pencil, trash, check, x-mark
- Status: clock (pending), truck (in-transit), check-circle (delivered)

**Product Images**: Square ratio (1:1), rounded-lg, placeholder: Feed bags with visible branding/type

**Illustrations**: Simple line-art style for "How It Works" section, USSD phone mockup, M-Pesa payment flow

This comprehensive design system ensures a cohesive, accessible, and culturally appropriate platform that serves Kenyan farmers while maintaining modern web standards and bilingual excellence.