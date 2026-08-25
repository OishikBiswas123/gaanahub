import Link from "next/link";
import { Check, Music, Globe, BarChart3, Headphones } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: "₹0",
    period: "forever",
    description: "Perfect for getting started",
    features: [
      "Up to 5 track uploads",
      "Basic analytics dashboard",
      "Standard distribution",
      "Email support",
    ],
    cta: "Get Started Free",
    href: "/register",
    highlight: false,
  },
  {
    name: "Starter",
    price: "₹499",
    period: "/month",
    description: "For independent artists",
    features: [
      "Unlimited track uploads",
      "Advanced analytics",
      "All 150+ platforms",
      "Priority distribution",
      "Custom ISRC codes",
      "YouTube Content ID",
      "Email & chat support",
    ],
    cta: "Start Starter Plan",
    href: "/register",
    highlight: true,
  },
  {
    name: "Pro",
    price: "₹1,999",
    period: "/month",
    description: "For labels & serious artists",
    features: [
      "Everything in Starter",
      "Multiple artist profiles",
      "Team collaboration",
      "Advanced royalty splits",
      "Release scheduling",
      "Detailed revenue reports",
      "Dedicated account manager",
      "API access",
    ],
    cta: "Start Pro Plan",
    href: "/register",
    highlight: false,
  },
];

export default function PricingPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          Simple, <span className="text-red-400">Transparent</span> Pricing
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          No hidden fees. No commission on your earnings. Choose the plan that fits your needs.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-xl p-8 border ${
              plan.highlight
                ? "bg-red-600/10 border-red-500 relative"
                : "bg-gray-800/50 border-gray-700"
            }`}
          >
            {plan.highlight && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-red-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                Most Popular
              </div>
            )}
            <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
            <div className="mb-4">
              <span className="text-4xl font-bold">{plan.price}</span>
              <span className="text-gray-400">{plan.period}</span>
            </div>
            <p className="text-gray-400 mb-6">{plan.description}</p>
            <ul className="space-y-3 mb-8">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
                  <span className="text-gray-300">{feature}</span>
                </li>
              ))}
            </ul>
            <Link
              href={plan.href}
              className={`block text-center py-3 rounded-lg font-medium transition ${
                plan.highlight
                  ? "bg-red-600 hover:bg-red-700 text-white"
                  : "bg-gray-700 hover:bg-gray-600 text-white"
              }`}
            >
              {plan.cta}
            </Link>
          </div>
        ))}
      </div>

      <div className="text-center">
        <h2 className="text-2xl font-bold mb-8">All Plans Include</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
          <div className="text-center p-4">
            <Music className="w-8 h-8 text-red-400 mx-auto mb-3" />
            <h3 className="font-medium mb-1">Original Music</h3>
            <p className="text-gray-400 text-sm">Distribute your original songs worldwide</p>
          </div>
          <div className="text-center p-4">
            <Globe className="w-8 h-8 text-red-400 mx-auto mb-3" />
            <h3 className="font-medium mb-1">150+ Platforms</h3>
            <p className="text-gray-400 text-sm">Spotify, Apple Music, YouTube Music & more</p>
          </div>
          <div className="text-center p-4">
            <BarChart3 className="w-8 h-8 text-red-400 mx-auto mb-3" />
            <h3 className="font-medium mb-1">Real-time Analytics</h3>
            <p className="text-gray-400 text-sm">Track streams, downloads, and revenue</p>
          </div>
          <div className="text-center p-4">
            <Headphones className="w-8 h-8 text-red-400 mx-auto mb-3" />
            <h3 className="font-medium mb-1">24/7 Support</h3>
            <p className="text-gray-400 text-sm">Get help whenever you need it</p>
          </div>
        </div>
      </div>
    </div>
  );
}
