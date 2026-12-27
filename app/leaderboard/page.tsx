import { CTAComponent, SectionWrapper } from "@/components/site/ui";

export default function LeaderboardPage() {
  return (
    <>
      <SectionWrapper
        page
        title="Leaderboard"
        description="Points come from attending events, entering challenges, and contributing to projects."
      >
        <p className="border-t border-border pt-6 text-base text-muted-foreground">
          Rankings will appear here once the first points are awarded.
        </p>
      </SectionWrapper>

      <CTAComponent
        title="Get on the board"
        description="Join an event or take on a challenge to start earning points."
        actions={[
          { label: "Explore events", href: "/events" },
          { label: "Join the community", href: "/forms", variant: "ghost" },
        ]}
      />
    </>
  );
}
