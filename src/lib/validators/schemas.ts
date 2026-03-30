import { z } from "zod";

export const onboardingSchema = z.object({
  businessName: z.string().min(2),
  businessType: z.enum(["restaurant", "salon", "gym", "service"]),
  businessSlug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  timezone: z.string().min(2),
  primaryColor: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/),
  secondaryColor: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/),
  cancellationPolicy: z.string().min(10),
  services: z.array(
    z.object({
      name: z.string().min(2),
      durationMin: z.coerce.number().int().min(10).max(360),
      priceCents: z.coerce.number().int().min(0),
      bufferMin: z.coerce.number().int().min(0).max(120)
    })
  ),
  staff: z.array(
    z.object({
      fullName: z.string().min(2),
      email: z.string().email(),
      roleTitle: z.string().min(2)
    })
  )
});

export const createBookingSchema = z.object({
  businessSlug: z.string().min(2),
  serviceId: z.string().uuid(),
  staffId: z.string().uuid().nullable().optional(),
  date: z.string().date(),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(7),
  notes: z.string().max(1000).optional()
});

export const chatbotMessageSchema = z.object({
  conversationId: z.string().uuid().optional(),
  businessId: z.string().uuid(),
  message: z.string().min(1).max(2000)
});

export const automationRuleSchema = z.object({
  name: z.string().min(2),
  eventType: z.enum([
    "booking_created",
    "booking_cancelled",
    "booking_completed",
    "customer_inactive",
    "chatbot_escalation"
  ]),
  actionType: z.enum(["send_email", "create_task", "update_customer_tag", "notify_dashboard"]),
  config: z.record(z.any()),
  active: z.boolean()
});
