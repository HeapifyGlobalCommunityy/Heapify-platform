import { resourceGroups } from "@/lib/site-content";
import { ResourcesExplorer, SectionWrapper } from "@/components/site/ui";

export default function ResourcesPage() {
  return (
    <>
      <SectionWrapper page
        title="Resources"
        description="Roadmaps, workshop recordings, and notes from the community."
        className="pb-12"
      >
        <ResourcesExplorer resources={resourceGroups} />
      </SectionWrapper>
    </>
  );
}
