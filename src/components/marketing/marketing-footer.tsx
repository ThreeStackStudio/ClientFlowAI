export function MarketingFooter() {
  return (
    <footer className="mt-24 border-t border-cyan-200/20 py-12 text-cyan-50/90">
      <div className="section-container grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-lg font-semibold text-white">LocalFlowAI</p>
          <p className="mt-2 text-sm text-cyan-100/75">AI-powered bookings, support, and workflows for local businesses.</p>
        </div>
        <div>
          <p className="font-medium text-white">Product</p>
          <ul className="mt-2 space-y-2 text-sm text-cyan-100/75"><li>Bookings</li><li>AI Chatbot</li><li>Automations</li></ul>
        </div>
        <div>
          <p className="font-medium text-white">Company</p>
          <ul className="mt-2 space-y-2 text-sm text-cyan-100/75"><li>Pricing</li><li>Roadmap</li><li>Security</li></ul>
        </div>
        <div>
          <p className="font-medium text-white">Support</p>
          <ul className="mt-2 space-y-2 text-sm text-cyan-100/75"><li>Docs</li><li>Email Support</li><li>Status</li></ul>
        </div>
      </div>
    </footer>
  );
}
