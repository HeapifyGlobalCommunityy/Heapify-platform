import { openSourceHighlights, featuredProjects } from "@/lib/site-content";
import { CTAComponent, FeatureCard, ProjectCard, SectionWrapper } from "@/components/site/ui";
import { Stagger } from "@/components/site/motion";

export default function OpenSourcePage() {
  return (
    <div className="relative min-h-screen pb-16 overflow-hidden">

      <SectionWrapper page title="Open source projects" description="Community projects you can read, run, and contribute to." className="pb-12">
        <Stagger className="grid gap-5 lg:grid-cols-3">
          {featuredProjects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </Stagger>
      </SectionWrapper>

      <SectionWrapper title="Built to help new contributors move fast">
        <Stagger className="grid gap-x-8 gap-y-10 md:grid-cols-3">
          {openSourceHighlights.map((item) => (
            <FeatureCard key={item.title} title={item.title} description={item.description} />
          ))}
        </Stagger>
      </SectionWrapper>

      <CTAComponent
        title="Have a project to share?"
        description="Bring it to the community and find people who want to build it with you."
        actions={[
          { label: "Browse events", href: "/events" },
          { label: "Join community", href: "/forms", variant: "ghost" },
        ]}
      />
    </div>
  );
}
