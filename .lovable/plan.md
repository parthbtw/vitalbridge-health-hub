

# VitalBridge AI - Implementation Plan

## Overview
A premium medical SaaS application with a "Dubai Medical Future" design aesthetic, featuring secure authentication, a sophisticated dashboard layout, and a polished overview page with mock health data.

---

## Phase 1: Design System & Theming

### Custom Color Palette
- **Backgrounds**: slate-50 for app, pure white for cards
- **Primary action**: teal-600 (clinical, calming)
- **Text**: slate-900 headings, slate-500 secondary
- **Dark mode**: Deep slate backgrounds with adjusted teal accent

### Visual Styling
- **Border radius**: rounded-xl for cards and buttons
- **Typography**: Inter font throughout
- **Shadows**: Subtle shadow-sm for cards
- **Transitions**: Smooth hover states and interactions

---

## Phase 2: Authentication System

### Database: Profiles Table
- Create `profiles` table linked to auth.users
- Fields: id, email, full_name, avatar_url, created_at
- RLS policies for user data security
- Trigger to auto-create profile on signup

### Auth Pages
- Split-screen layout:
  - **Left**: Abstract medical gradient/pattern
  - **Right**: Clean auth form (login + signup tabs)
- Email/password authentication
- Form validation with friendly error messages
- Automatic redirect after successful auth

### Protected Routing
- Auth context provider for session state
- Route guards redirecting unauthenticated users to /login
- Automatic session refresh handling

---

## Phase 3: Dashboard Layout Shell

### Collapsible Sidebar
- Default width: w-64 (256px)
- Collapsed: w-16 (mini mode with icons)
- Logo: "VitalBridge" branding with teal accent

### Navigation Items
| Label | Icon | Route |
|-------|------|-------|
| Overview | Home | /dashboard |
| My Vitals | Activity | /dashboard/vitals |
| Guardian AI | Bot | /dashboard/guardian |
| Settings | Cog | /dashboard/settings |

### Active State
- Light teal background (bg-teal-50)
- Teal text (text-teal-700)
- Smooth transitions between states

### Top Header
- **Left**: Breadcrumb navigation (Home > Overview)
- **Right**: User dropdown (email display + sign out)
- Minimalist, clean appearance

### Main Content Area
- Scrollable container with p-6 padding
- Responsive grid layouts

---

## Phase 4: Overview Dashboard Page

### Metric Cards Row (3 columns)
| Card | Icon | Mock Data |
|------|------|-----------|
| Heart Rate | Heart | 72 BPM |
| SpO2 | Droplet | 98% |
| Sleep Score | Moon | 85/100 |

- Status indicators (Normal, Good, etc.)
- Trend arrows (up/down from yesterday)
- Skeleton loading states

### Real-Time Trends Section
- Large card spanning full width
- Placeholder chart area
- "Live" indicator dot
- Mock trend line visualization

### Recent Alerts Section
- Wide card with alert list
- Empty state: "No alerts today"
- Ready for future alert integration

---

## Technical Implementation

### File Structure
```
src/
├── components/
│   ├── auth/
│   │   └── AuthForm.tsx
│   ├── dashboard/
│   │   ├── DashboardLayout.tsx
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   └── MetricCard.tsx
│   └── ui/ (existing shadcn components)
├── contexts/
│   └── AuthContext.tsx
├── hooks/
│   └── useAuth.ts
├── pages/
│   ├── Auth.tsx
│   ├── Dashboard.tsx
│   └── Index.tsx
```

### Routes
- `/` - Landing/redirect to dashboard or auth
- `/auth` - Login & Signup
- `/dashboard` - Main dashboard (protected)
- `/dashboard/vitals` - Vitals page (protected)
- `/dashboard/guardian` - Guardian AI (protected)
- `/dashboard/settings` - Settings (protected)

---

## Deliverables
✅ Custom design tokens (teal/slate palette)  
✅ Dark mode support  
✅ Profiles table with RLS  
✅ Polished split-screen auth page  
✅ Protected route system  
✅ Collapsible sidebar with mini mode  
✅ Breadcrumb navigation  
✅ User dropdown with sign out  
✅ Overview page with mock metrics  
✅ Skeleton loading states  
✅ Mobile responsive layout

