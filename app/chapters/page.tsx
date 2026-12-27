import { getChapters } from "@/lib/supabase/queries";
import { BentoCard, BentoGrid, CTAComponent, SectionWrapper } from "@/components/site/ui";

function formatChapterType(type: string): string {
  const map: Record<string, string> = {
    city: "City Chapter",
    college: "College Chapter",
    regional: "Regional Chapter",
  };
  return map[type] ?? type;
}

export default async function ChaptersPage() {
  const { data: dbChapters } = await getChapters();

  const chaptersList = (dbChapters ?? []).map((c) => ({
      name: c.name,
      type: formatChapterType(c.type),
      members: `${c.member_count ?? 0} ${c.member_count === 1 ? "member" : "members"}`,
      desc: c.description || (c.city ? `Based in ${c.city}, ${c.country || ""}` : "Community chapter"),
    }));

  return (
    <div className="relative min-h-screen pb-16 overflow-hidden">

      <SectionWrapper page
        title="Chapters"
        description="City, campus, and regional groups that meet, learn, and build together."
      >
        {chaptersList.length === 0 && (
          <p className="border-t border-border pt-6 text-base text-muted-foreground">
            No chapters are listed yet. You could start the first one near you.
          </p>
        )}
        <BentoGrid className="md:grid-cols-2 xl:grid-cols-3">
          {chaptersList.map((chapter, index) => (
            <BentoCard
              key={chapter.name}
              index={index}
              eyebrow={chapter.type}
              title={chapter.name}
              description={chapter.desc}
            >
              <p className="border-t border-border pt-4 text-sm text-muted-foreground">{chapter.members}</p>
            </BentoCard>
          ))}
        </BentoGrid>
      </SectionWrapper>

      <CTAComponent
        title="Want to lead a chapter in your city or university?"
        description="We empower passionate community organizers with resources, event playbooks, and global support."
        actions={[
          { label: "Apply as chapter lead", href: "/forms/chapter_lead" },
          { label: "See team", href: "/team", variant: "ghost" },
        ]}
      />
    </div>
  );
}

