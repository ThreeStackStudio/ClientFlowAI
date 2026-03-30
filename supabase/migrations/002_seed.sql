-- Demo seed businesses
insert into businesses (id, name, slug, type, timezone, brand_primary, brand_secondary, cancellation_policy)
values
  ('11111111-1111-1111-1111-111111111111', 'Aster Luxe Salon', 'aster-luxe-salon', 'salon', 'America/Toronto', '#6d28d9', '#db2777', 'Cancel at least 24 hours before appointment.'),
  ('22222222-2222-2222-2222-222222222222', 'IronDistrict Studio', 'irondistrict-studio', 'gym', 'America/New_York', '#0f766e', '#0ea5e9', 'Class cancellation cutoff is 12 hours.'),
  ('33333333-3333-3333-3333-333333333333', 'Lumiere Modern Bistro', 'lumiere-modern-bistro', 'restaurant', 'America/Los_Angeles', '#f97316', '#0ea5e9', 'Reservations can be changed up to 2 hours prior.');

insert into staff (id, business_id, full_name, email, role_title)
values
  ('11111111-aaaa-1111-aaaa-111111111111', '11111111-1111-1111-1111-111111111111', 'Nora Blake', 'nora@aster.demo', 'Master Stylist'),
  ('11111111-bbbb-1111-bbbb-111111111111', '11111111-1111-1111-1111-111111111111', 'Evan Cruz', 'evan@aster.demo', 'Color Specialist'),
  ('22222222-aaaa-2222-aaaa-222222222222', '22222222-2222-2222-2222-222222222222', 'Maya Ortiz', 'maya@iron.demo', 'Head Coach'),
  ('22222222-bbbb-2222-bbbb-222222222222', '22222222-2222-2222-2222-222222222222', 'Kai Rhodes', 'kai@iron.demo', 'Performance Coach'),
  ('33333333-aaaa-3333-aaaa-333333333333', '33333333-3333-3333-3333-333333333333', 'Liam Park', 'liam@lumiere.demo', 'Reservation Manager');

insert into services (id, business_id, name, description, duration_min, price_cents, buffer_min)
values
  ('aaa11111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Signature Cut', 'Precision cut + finish', 60, 9000, 10),
  ('aaa11111-2222-1111-2222-111111111111', '11111111-1111-1111-1111-111111111111', 'Balayage Refresh', 'Color refresh session', 120, 18000, 15),
  ('bbb22222-1111-2222-1111-222222222222', '22222222-2222-2222-2222-222222222222', 'HIIT Group Class', '45-minute high intensity class', 45, 2500, 10),
  ('bbb22222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', 'Strength Assessment', '1:1 onboarding session', 60, 6500, 10),
  ('ccc33333-1111-3333-1111-333333333333', '33333333-3333-3333-3333-333333333333', 'Dinner Reservation', 'Table reservation', 90, 0, 0),
  ('ccc33333-2222-3333-2222-333333333333', '33333333-3333-3333-3333-333333333333', 'Chef Tasting Reservation', 'Multi-course reservation', 120, 15000, 0);

insert into business_hours (business_id, weekday, opens_at, closes_at, is_closed)
select id, w.weekday, w.opens_at, w.closes_at, w.is_closed
from businesses b
cross join (values
  (0, '10:00'::time, '16:00'::time, true),
  (1, '09:00'::time, '19:00'::time, false),
  (2, '09:00'::time, '19:00'::time, false),
  (3, '09:00'::time, '19:00'::time, false),
  (4, '09:00'::time, '19:00'::time, false),
  (5, '09:00'::time, '20:00'::time, false),
  (6, '10:00'::time, '17:00'::time, false)
) as w(weekday, opens_at, closes_at, is_closed);

insert into customers (id, business_id, full_name, email, phone, tags, total_visits, total_spend_cents)
values
  ('c1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Sophia Reed', 'sophia@example.com', '+1 416 555 0001', '{vip,repeat}', 7, 72000),
  ('c2222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', 'Marcus Hill', 'marcus@example.com', '+1 718 555 0002', '{athlete}', 10, 25000),
  ('c3333333-3333-3333-3333-333333333333', '33333333-3333-3333-3333-333333333333', 'Ariana Kim', 'ariana@example.com', '+1 310 555 0003', '{weekend}', 4, 30000);

insert into bookings (id, business_id, service_id, staff_id, customer_id, starts_at, ends_at, status, total_cents, notes)
values
  ('b1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'aaa11111-1111-1111-1111-111111111111', '11111111-aaaa-1111-aaaa-111111111111', 'c1111111-1111-1111-1111-111111111111', now() + interval '3 hour', now() + interval '4 hour', 'confirmed', 9000, 'Prefers layered finish'),
  ('b2222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', 'bbb22222-1111-2222-1111-222222222222', '22222222-aaaa-2222-aaaa-222222222222', 'c2222222-2222-2222-2222-222222222222', now() + interval '1 day', now() + interval '1 day 45 minutes', 'confirmed', 2500, null),
  ('b3333333-3333-3333-3333-333333333333', '33333333-3333-3333-3333-333333333333', 'ccc33333-1111-3333-1111-333333333333', '33333333-aaaa-3333-aaaa-333333333333', 'c3333333-3333-3333-3333-333333333333', now() + interval '5 hour', now() + interval '6 hour 30 minutes', 'confirmed', 0, 'Window seat preferred');

insert into faqs (business_id, question, answer, sort_order)
values
  ('11111111-1111-1111-1111-111111111111', 'Do you take walk-ins?', 'We prioritize bookings, but walk-ins are accepted based on stylist availability.', 1),
  ('11111111-1111-1111-1111-111111111111', 'What products do you use?', 'We use premium sulfate-free and cruelty-free product lines.', 2),
  ('22222222-2222-2222-2222-222222222222', 'Are beginner classes available?', 'Yes, beginner-friendly classes run every weekday at 6:00 PM.', 1),
  ('33333333-3333-3333-3333-333333333333', 'Do you support dietary restrictions?', 'Yes, we offer vegetarian and gluten-conscious options.', 1);

insert into ai_settings (business_id, tone, greeting, escalation_threshold, allowed_actions)
values
  ('11111111-1111-1111-1111-111111111111', 'friendly', 'Welcome to Aster Luxe Salon! Ask me about services, pricing, or timeslots.', 2, '{faq,booking_guide,handoff}'),
  ('22222222-2222-2222-2222-222222222222', 'professional', 'Welcome to IronDistrict. I can help with classes, schedules, and membership questions.', 2, '{faq,booking_guide,handoff}'),
  ('33333333-3333-3333-3333-333333333333', 'friendly', 'Welcome to Lumiere Bistro. I can help with reservations, hours, and menu questions.', 2, '{faq,booking_guide,handoff}');

insert into automation_rules (id, business_id, name, event_type, action_type, config, active)
values
  ('a1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Booking confirmation email', 'booking_created', 'send_email', '{"subject":"Your appointment is confirmed"}', true),
  ('a2222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', 'Post-class review request', 'booking_completed', 'send_email', '{"subject":"How was your class?"}', true),
  ('a3333333-3333-3333-3333-333333333333', '33333333-3333-3333-3333-333333333333', 'Escalation alert', 'chatbot_escalation', 'notify_dashboard', '{"priority":"high"}', true);

insert into conversations (id, business_id, customer_id, status, handoff_state, internal_notes)
values
  ('v1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111', 'open', 'ai', null),
  ('v2222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', 'c2222222-2222-2222-2222-222222222222', 'escalated', 'needs_human', 'Membership billing clarification needed');

insert into messages (conversation_id, sender_type, content)
values
  ('v1111111-1111-1111-1111-111111111111', 'customer', 'Can I book a balayage for next Friday?'),
  ('v1111111-1111-1111-1111-111111111111', 'ai', 'Absolutely. Choose Balayage Refresh and I can help find a slot.'),
  ('v2222222-2222-2222-2222-222222222222', 'customer', 'Can I pause my membership for 1 month?'),
  ('v2222222-2222-2222-2222-222222222222', 'ai', 'I do not know your account policy. I will escalate this to a coach.');

insert into tenant_usage_metrics (business_id, metric_date, bookings_count, messages_count, automation_runs_count, ai_tokens_used)
values
  ('11111111-1111-1111-1111-111111111111', current_date, 12, 20, 6, 9200),
  ('22222222-2222-2222-2222-222222222222', current_date, 18, 15, 9, 8400),
  ('33333333-3333-3333-3333-333333333333', current_date, 9, 7, 4, 4800);
