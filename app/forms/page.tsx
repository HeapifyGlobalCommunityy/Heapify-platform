import { formEntries } from "@/lib/site-content";
import { FormCard, SectionWrapper } from "@/components/site/ui";
import { Stagger } from "@/components/site/motion";

export default function FormsPortalPage() {
  return (
    <div className="relative min-h-screen pb-24 overflow-hidden">

      <SectionWrapper page
        title="Get involved"
        description="Sponsor, speak, mentor, volunteer, or lead a chapter. Pick the path that fits you."
      >
        <Stagger className="grid gap-x-12 border-b border-border md:grid-cols-2">
          {formEntries.map((form) => (
            <FormCard
              key={form.title}
              title={form.title}
              description={form.description}
              type={form.type}
            />
          ))}
        </Stagger>
      </SectionWrapper>
    </div>
  );
}
