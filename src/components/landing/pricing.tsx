import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

const pricingTiers = [
  {
    name: "Starter",
    price: "Free",
    description: "For individuals starting their growth journey.",
    features: ["10 AI coaching sessions/month", "Basic goal tracking", "Community access"],
    cta: "Get Started",
  },
  {
    name: "Pro",
    price: "$15",
    priceSuffix: "/ month",
    description: "For dedicated individuals seeking accelerated growth.",
    features: ["Unlimited AI coaching sessions", "Advanced goal analytics", "Priority support", "Voice note inputs"],
    cta: "Go Pro",
    popular: true,
  },
  {
    name: "Team",
    price: "Contact Us",
    description: "For organizations investing in their people.",
    features: ["All Pro features", "Team dashboards", "Dedicated account manager", "Custom integrations"],
    cta: "Contact Sales",
  },
];

const Pricing = () => {
  return (
    <section id="pricing" className="py-16 sm:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Find the Plan That's Right for You
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
            Start for free, then upgrade as you grow.
          </p>
        </div>
        <div className="mt-12 grid gap-8 md:grid-cols-1 lg:grid-cols-3">
          {pricingTiers.map((tier) => (
            <Card key={tier.name} className={`flex flex-col ${tier.popular ? 'border-primary shadow-2xl' : ''}`}>
              <CardHeader>
                <CardTitle>{tier.name}</CardTitle>
                <CardDescription>{tier.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="mb-6">
                  <span className="text-4xl font-bold">{tier.price}</span>
                  {tier.priceSuffix && <span className="text-muted-foreground">{tier.priceSuffix}</span>}
                </div>
                <ul className="space-y-4">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2">
                      <Check className="h-5 w-5 text-primary" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button className="w-full" variant={tier.popular ? 'default' : 'outline'}>
                  {tier.cta}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
