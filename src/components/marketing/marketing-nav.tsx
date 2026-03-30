import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

export function MarketingNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-cyan-200/30 bg-[#10356a]/80 backdrop-blur-xl">
      <div className="section-container flex h-16 items-center justify-between">
        <Link href="/" className="text-xl font-semibold text-white">LocalFlowAI</Link>
        <nav className="hidden items-center gap-6 text-sm md:flex">
          <Link href="/#features" className="text-cyan-50/85 transition hover:text-white">Features</Link>
          <Link href="/pricing" className="text-cyan-50/85 transition hover:text-white">Pricing</Link>
          <Link href="/#faq" className="text-cyan-50/85 transition hover:text-white">FAQ</Link>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="ghost" className="text-cyan-50 hover:bg-cyan-300/15 hover:text-white" asChild><Link href="/login">Log in</Link></Button>
          <Button className="bg-cyan-400 text-slate-900 hover:bg-cyan-300" asChild><Link href="/signup">Start free</Link></Button>
        </div>
      </div>
    </header>
  );
}
