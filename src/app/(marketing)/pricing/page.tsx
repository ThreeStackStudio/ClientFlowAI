import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const plans = [
  {
    name: "Starter",
    price: "$49",
    description: "For solo operators",
    features: ["Up to 2 staff", "Online bookings", "AI FAQ assistant"]
  },
  {
    name: "Growth",
    price: "$129",
    description: "For scaling teams",
    features: ["Up to 15 staff", "Automation workflows", "Conversation inbox", "Insights panel"]
  },
  {
    name: "Scale",
    price: "$299",
    description: "For multi-service operators",
    features: ["Unlimited staff", "Advanced automation", "Priority support", "Custom integrations"]
  }
];

export default function PricingPage() {
  return (
    <main className="section-container py-20">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-semibold">Simple pricing for local businesses</h1>
        <p className="mt-4 text-muted-foreground">Start free for 14 days. Upgrade when your bookings and automation volume grow.</p>
      </div>
      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        {plans.map((plan) => (
          <Card key={plan.name} className="glass">
            <CardHeader>
              <CardTitle>{plan.name}</CardTitle>
              <p className="text-3xl font-semibold">{plan.price}<span className="text-sm text-muted-foreground"> /mo</span></p>
              <p className="text-sm text-muted-foreground">{plan.description}</p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                {plan.features.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
              <Button className="mt-6 w-full" asChild><Link href="/signup">Choose {plan.name}</Link></Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
