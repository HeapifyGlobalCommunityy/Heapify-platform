import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BentoCard, BentoGrid, CTAComponent, SectionWrapper } from "@/components/site/ui";

const tiers = [
  { title: "Launch", detail: "For single events and one-off activations.", features: ["1x Event Booth", "Social Shoutout", "Logo on Site"] },
  { title: "Growth", detail: "For ongoing visibility, workshops, and content.", features: ["Monthly Workshops", "Dedicated Newsletter", "Recruitment Access"] },
  { title: "Scale", detail: "For deep partnerships, chapters, and platform support.", features: ["Global Chapter Access", "Custom Hackathons", "Advisory Board Seat"] },
];

export default function SponsorPage() {
  return (
    <>
      <SectionWrapper page title="Partner with Heapify" description="Support a single event, run workshops through the year, or work with our chapters long term.">
        <BentoGrid className="md:grid-cols-3">
          {tiers.map((tier, index) => {
            const isScale = tier.title === "Scale";
            return (
              <BentoCard
                key={tier.title}
                index={index}
                className={isScale ? "border-primary-ink" : ""}
              >
                <h3 className="font-display text-3xl font-semibold">{tier.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground min-h-[60px]">{tier.detail}</p>
                <div className="mt-6 space-y-3 border-t border-border pt-6">
                  {tier.features.map((feature) => (
                    <div key={feature} className="flex items-center gap-3 text-sm text-foreground/80">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                      {feature}
                    </div>
                  ))}
                </div>
                <div className="mt-8">
                  <Button variant={isScale ? "primary" : "ghost"} className="w-full" asChild>
                    <Link href="/forms/sponsor">Inquire</Link>
                  </Button>
                </div>
              </BentoCard>
            );
          })}
        </BentoGrid>
      </SectionWrapper>

      <CTAComponent
        title="Let's plan something together"
        description="Tell us what you want to achieve and we will suggest a format that fits."
        actions={[
          { label: "Become a sponsor", href: "/forms/sponsor" },
          { label: "See events", href: "/events", variant: "ghost" },
        ]}
      />
    </>
  );
}
