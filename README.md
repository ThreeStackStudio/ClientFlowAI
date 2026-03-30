# LocalFlowAI

Production-style multi-tenant SaaS for local service businesses (restaurants, salons, gyms, and general services) to manage bookings, AI customer support, conversations, and workflow automations.

## Architecture (Implemented)
- **Frontend:** Next.js App Router + TypeScript + Tailwind + shadcn-style component system
- **Backend:** Next route handlers + Server Actions + typed service layer
- **Data/Auth/Storage:** Supabase (Auth, Postgres, Storage, RLS)
- **AI:** OpenAI Responses API (`/api/chat`) with business-grounded context and hallucination guardrails
- **Multi-tenant isolation:** strict `business_id` scoping + RLS policies + role checks

## Key Product Areas Included
- Marketing site (`/`, `/pricing`)
- Auth flows (`/login`, `/signup`, `/forgot-password`)
- Business onboarding (`/onboarding`)
- Tenant dashboard (`/dashboard` and feature subroutes)
- Public booking flow (`/book/[businessSlug]`)
- AI chatbot (embedded + transcript persistence)
- Trigger/action automation engine
- Conversation inbox
- Per-business settings and AI settings
- Platform admin dashboard (`/admin`) with tenant suspension

## Route Map
- `/`
- `/pricing`
- `/login`
- `/signup`
- `/forgot-password`
- `/onboarding`
- `/dashboard`
- `/dashboard/bookings`
- `/dashboard/calendar`
- `/dashboard/customers`
- `/dashboard/services`
- `/dashboard/staff`
- `/dashboard/conversations`
- `/dashboard/automations`
- `/dashboard/ai-settings`
- `/dashboard/settings`
- `/book/[businessSlug]`
- `/admin`

## Database Schema + Security
Migrations are in `supabase/migrations`:
- `001_init.sql`: normalized schema, enums, indexes, triggers, RLS policies, storage bucket
- `002_seed.sql`: demo tenants + services + staff + bookings + FAQs + automations + conversations

### Core tables
- `profiles`
- `businesses`
- `business_members`
- `staff`
- `services`
- `business_hours`
- `blackout_dates`
- `customers`
- `bookings`
- `booking_events`
- `conversations`
- `messages`
- `faqs`
- `ai_settings`
- `automation_rules`
- `automation_runs`
- `notifications`
- `tenant_usage_metrics`
- `platform_admins`

### Tenant Isolation Strategy
- Every business-owned table has `business_id`
- RLS policies enforce `is_member_of_business(auth.uid(), business_id)`
- Platform admins are explicitly controlled through `platform_admins`
- Business dashboards only query scoped records
- Public booking and FAQ access is read-only and restricted to intended public data

## AI Context Pipeline
`src/lib/services/ai-service.ts`
1. Load business context from DB (`businesses`, `services`, `faqs`, `ai_settings`)
2. Build constrained system instructions:
   - only use provided context
   - never invent prices/hours/policies
   - answer "I do not know" when missing data
3. Call OpenAI Responses API
4. Persist conversation + messages
5. Auto-escalate to human state when low confidence / unable to answer
6. Trigger automation for escalation events

## Booking Engine
`src/lib/services/booking-service.ts`
- Time slot generation from business hours + service duration + buffers
- Blackout date exclusion
- Overlap detection to prevent double booking
- Booking creation + event logging
- Public booking API + customer upsert

## Automation Engine
`src/lib/services/automation-service.ts`
- Trigger-based rules (`booking_created`, `booking_completed`, `chatbot_escalation`, etc.)
- Action handlers (`send_email` mock, create task, update tag, dashboard notify)
- Run persistence in `automation_runs`
- Designed so external integrations can be plugged in later

## Setup
### 1) Install
```bash
npm install
```

### 2) Configure env
Copy `.env.example` to `.env.local` and fill:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `OPENAI_API_KEY`
- `NEXT_PUBLIC_APP_URL`

### 3) Start Supabase locally
```bash
supabase start
supabase db reset
```
This applies schema + seed migrations.

### 4) Run app
```bash
npm run dev
```
Open `http://localhost:3000`.

## Demo Businesses (Seeded)
- Aster Luxe Salon (`/book/aster-luxe-salon`)
- IronDistrict Studio (`/book/irondistrict-studio`)
- Lumiere Modern Bistro (`/book/lumiere-modern-bistro`)

## Notes for Production Integrations
- **Email/SMS providers:** swap mock action handler in `automation-service.ts` with Resend/Twilio/etc.
- **File uploads:** `storage-service.ts` already targets Supabase `business-logos` bucket
- **Stripe-ready placeholder:** `billing-service.ts` contains plan metadata and price ID placeholders
- **Analytics/export:** build on `tenant_usage_metrics` and add CSV API route from bookings table

## Scripts
- `npm run dev` - start development server
- `npm run build` - production build
- `npm run typecheck` - TypeScript checks
- `npm run seed` - seed guidance helper

## Important Security Notes
- Keep service role key server-only
- Never call OpenAI from client components
- Keep route handlers auth-aware for tenant-owned operations
- Use RLS as the final enforcement layer for isolation
