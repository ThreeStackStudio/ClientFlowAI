import Link from "next/link";
import { ArrowRight, Bot, CalendarCheck, Sparkles, Workflow, ShieldCheck } from "lucide-react";

import { LiveChatDemo } from "@/components/marketing/live-chat-demo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    title: "Smart booking engine",
    icon: CalendarCheck,
    description: "Tenant-safe scheduling with buffers, blackout dates, and no double booking conflicts."
  },
  {
    title: "AI support chatbot",
    icon: Bot,
    description: "Business-grounded assistant for FAQs and booking guidance with human escalation."
  },
  {
    title: "Workflow automations",
    icon: Workflow,
    description: "Trigger confirmations, reminders, follow-ups, and internal alerts from events."
  },
  {
    title: "Tenant security",
    icon: ShieldCheck,
    description: "Row-level access control ensures every business sees only its own records."
  },
  {
    title: "Insights panel",
    icon: Sparkles,
    description: "Monitor peak times, repeat customers, no-show rates, and support trends."
  }
];

export default function HomePage() {
  return (
    <main>
      <section className="section-container py-16 md:py-20">
        <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="animate-fade-up">
            <Badge className="mb-4 bg-cyan-300/25 text-cyan-100">Built for local service businesses</Badge>
            <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl">
              Run bookings, support, and operations with <span className="text-cyan-300">LocalFlowAI</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-cyan-100/85">
              One modern platform for salons, gyms, restaurants, clinics, and service teams.
              Automate repetitive work while keeping every tenant isolated and secure.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" className="bg-cyan-400 text-slate-900 hover:bg-cyan-300" asChild>
                <Link href="/signup">Start free trial <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
              <Button variant="outline" size="lg" className="border-cyan-200/45 bg-[#18457f]/65 text-white hover:bg-[#18457f]" asChild>
                <Link href="/dashboard">View demo dashboard</Link>
              </Button>
            </div>
          </div>

          <LiveChatDemo />
        </div>
      </section>

      <section id="features" className="section-container py-10 md:py-14">
        <h2 className="text-3xl font-semibold text-white">Everything you need in one flow</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} className="glass border-cyan-200/25 bg-[#153d72]/65 transition hover:-translate-y-1">
                <CardContent className="p-6">
                  <span className="mb-4 inline-flex rounded-lg bg-cyan-300/20 p-2 text-cyan-200"><Icon className="h-5 w-5" /></span>
                  <h3 className="text-lg font-semibold text-white">{feature.title}</h3>
                  <p className="mt-2 text-sm text-cyan-100/80">{feature.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section id="faq" className="section-container py-10 md:py-14">
        <h2 className="text-3xl font-semibold text-white">FAQ</h2>
        <div className="mt-6 grid gap-3">
          <Card className="glass border-cyan-200/25 bg-[#153d72]/60"><CardContent className="p-6"><p className="font-medium text-white">Can I manage multiple locations?</p><p className="mt-2 text-sm text-cyan-100/80">Yes. Start with one business tenant now and extend to multi-location structures with the same model.</p></CardContent></Card>
          <Card className="glass border-cyan-200/25 bg-[#153d72]/60"><CardContent className="p-6"><p className="font-medium text-white">Is there a typeable AI chatbot demo?</p><p className="mt-2 text-sm text-cyan-100/80">Yes. The Live AI Demo on this page is interactive and responds in real time.</p></CardContent></Card>
          <Card className="glass border-cyan-200/25 bg-[#153d72]/60"><CardContent className="p-6"><p className="font-medium text-white">Can I customize branding?</p><p className="mt-2 text-sm text-cyan-100/80">Each business can set brand colors, logo, and booking page identity in settings.</p></CardContent></Card>
        </div>
      </section>

      <section className="section-container py-10">
        <div className="rounded-2xl border border-[#7bd0dc]/60 bg-gradient-to-r from-[#4466ad] via-[#5e8ebf] to-[#67bbb9] p-8 text-white shadow-xl shadow-cyan-900/20">
          <h2 className="text-3xl font-semibold">Launch your AI operations stack this week</h2>
          <p className="mt-2 max-w-xl text-cyan-50/95">Onboard your business, activate your chatbot, and automate workflows in one platform.</p>
          <Button variant="secondary" className="mt-6 bg-white text-[#27497e] hover:bg-slate-100" asChild><Link href="/signup">Create account</Link></Button>
        </div>
      </section>
    </main>
  );
}
