import { teamSections } from "@/lib/site-content";
import { SectionWrapper, TeamCard } from "@/components/site/ui";
import { Stagger } from "@/components/site/motion";

export default function TeamPage() {
  return (
    <div className="relative overflow-hidden">

      <SectionWrapper page
        title="The people behind Heapify"
        description="Builders, organizers, and open-source contributors who run the community."
        className="pb-20"
      >
        <div className="space-y-16">
          {teamSections.map((section) => (
            <div key={section.title} className="scroll-mt-32" id={section.title.toLowerCase().replace(" ", "-")}>
              <h2 className="font-display text-display-sm font-medium text-foreground">{section.title}</h2>
              <Stagger className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {section.members.map((member) => (
                  <TeamCard key={member.name} member={member} />
                ))}
              </Stagger>
            </div>
          ))}
        </div>
      </SectionWrapper>
    </div>
  );
}
