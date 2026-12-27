import Link from "next/link";
import { BentoCard, BentoGrid, CTAComponent, SectionWrapper, StatusBadge } from "@/components/site/ui";

const roles = [
  { title: "Frontend Engineer", company: "Partner Studio", type: "Remote", stage: "Open", desc: "Build interactive dashboards for Web3 protocols." },
  { title: "Community Operations", company: "Global Platform", type: "Hybrid", stage: "Open", desc: "Manage event logistics and community moderation." },
  { title: "Design Intern", company: "Builder Tools", type: "Onsite", stage: "Soon", desc: "Assist with design systems and marketing assets." },
  { title: "Developer Relations", company: "Infra Partner", type: "Remote", stage: "Open", desc: "Write tutorials and build sample applications." },
];

export default function InternshipsPage() {
  return (
    <>
      <SectionWrapper page title="Internships" description="Roles with partners who want people that build.">
        <BentoGrid className="md:grid-cols-2">
          {roles.map((role, index) => (
            <BentoCard
              key={role.title}
              index={index}
              eyebrow={role.company}
              title={role.title}
              description={role.desc}
            >
              <div className="mt-4 flex items-center justify-between border-t border-border pt-5">
                <div className="flex items-center gap-2">
                  <StatusBadge status={role.stage} />
                  <span className="rounded-md border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
                    {role.type}
                  </span>
                </div>
                {role.stage === "Open" && (
                  <Link href="/forms/contact" className="ink-underline pb-0.5 text-base font-semibold text-primary-ink">
                    Ask about this role
                  </Link>
                )}
              </div>
            </BentoCard>
          ))}
        </BentoGrid>
      </SectionWrapper>

      <CTAComponent
        title="Hiring from the community?"
        description="Share a role with builders who already ship real projects."
        actions={[
          { label: "Share a role", href: "/forms/partnership" },
          { label: "Contact us", href: "/forms/contact", variant: "ghost" },
        ]}
      />
    </>
  );
}
