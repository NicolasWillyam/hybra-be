"use client";

import * as React from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/presentation/components/ui/button";
import { Card } from "@/presentation/components/ui/Card";

const PLANS = [
  {
    name: "Free",
    tagline: "For small teams getting started",
    monthlyPrice: 0,
    annualPrice: 0,
    unit: "Free forever for up to 10 users",
    cta: "Get started",
    highlighted: false,
    features: [
      "Up to 10 team members",
      "Unlimited projects & tasks",
      "Kanban & List views",
      "Basic progress tracking",
      "Community support",
    ],
  },
  {
    name: "Standard",
    tagline: "For growing teams collaborating daily",
    monthlyPrice: 8.15,
    annualPrice: 6.75,
    unit: "per user / month",
    cta: "Start free trial",
    highlighted: true,
    features: [
      "Up to 50,000 users",
      "Custom roles & permissions (RBAC)",
      "Timeline & dependency views",
      "Audit logs & session management",
      "99.9% uptime SLA",
    ],
  },
  {
    name: "Premium",
    tagline: "For organizations scaling across teams",
    monthlyPrice: 16,
    annualPrice: 13.5,
    unit: "per user / month",
    cta: "Start free trial",
    highlighted: false,
    features: [
      "Everything in Standard",
      "Cross-project roadmaps & insights",
      "API keys & webhook integrations",
      "Advanced security & device controls",
      "24/7 priority support",
    ],
  },
] as const;

export function PricingSection() {
  const [annual, setAnnual] = React.useState(true);

  return (
    <section
      id="pricing"
      className="scroll-mt-14 border-t border-[#ebecf0] bg-[#f7f8f9] px-4 py-20 text-[#172b4d]"
    >
      <div className="mx-auto max-w-[1160px]">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold tracking-wider text-[#0c66e4] uppercase">
            PRICING
          </span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-4xl">
            Simple, transparent pricing for teams of every size
          </h2>

          <div className="mt-6 inline-flex items-center rounded-full border border-[#dcdfe4] bg-white p-1">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                !annual ? "bg-[#0c66e4] text-white" : "text-[#44546f]"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                annual ? "bg-[#0c66e4] text-white" : "text-[#44546f]"
              }`}
            >
              Annual (Save 17%)
            </button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {PLANS.map((plan) => {
            const price = annual ? plan.annualPrice : plan.monthlyPrice;
            return (
              <Card
                key={plan.name}
                className={`relative flex flex-col justify-between rounded-xl bg-white p-6 ${
                  plan.highlighted
                    ? "border-2 border-[#0c66e4] shadow-lg"
                    : "border-[#dcdfe4]"
                }`}
              >
                {plan.highlighted && (
                  <span className="absolute -top-3 left-6 rounded-full bg-[#0c66e4] px-3 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
                    MOST POPULAR
                  </span>
                )}

                <div>
                  <h3 className="text-lg font-bold text-[#172b4d]">
                    {plan.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#626f86]">{plan.tagline}</p>

                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-[#172b4d]">
                      ${price === 0 ? "0" : price.toFixed(2)}
                    </span>
                    <span className="text-xs text-[#626f86]">USD</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#626f86]">{plan.unit}</p>

                  <div className="mt-6">
                    <Button
                      asChild
                      variant={plan.highlighted ? "default" : "outline"}
                      className="w-full font-semibold"
                    >
                      <Link href="/onboarding">{plan.cta}</Link>
                    </Button>
                  </div>

                  <ul className="mt-6 space-y-2.5 border-t border-[#ebecf0] pt-5">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 text-xs text-[#172b4d]"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0c66e4]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
