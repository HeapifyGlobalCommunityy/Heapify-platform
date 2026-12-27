// components/site/AnnouncementsSection.tsx
// Server component - reads from Supabase directly, no client state.
// Renders only audience='all' rows. Empty state is intentional and visible.

import { SITE_TIME_ZONE } from "@/lib/dates";
import { getPublicAnnouncements } from "@/lib/supabase/queries";
import { Stagger, StaggerItem } from "@/components/site/motion";

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: SITE_TIME_ZONE });
}

export default async function AnnouncementsSection() {
  const { data: announcements, error } = await getPublicAnnouncements(6);

  if (error) {
    return <p className="border-t border-border py-6 text-base text-muted-foreground">Announcements are temporarily unavailable.</p>;
  }

  if (!announcements || announcements.length === 0) {
    return (
      <p className="border-t border-border py-6 text-base leading-7 text-muted-foreground">
        Nothing to announce yet. Community updates will be posted here.
      </p>
    );
  }

  return (
    <Stagger>
      {announcements.map((a: { id: string; title: string; body: string | null; created_at: string }) => (
        <StaggerItem key={a.id}>
          <article className="border-t border-border py-6">
            <h3 className="font-display text-xl font-medium leading-snug tracking-tight text-foreground">{a.title}</h3>
            {a.body && <p className="mt-2 line-clamp-3 text-base leading-7 text-muted-foreground">{a.body}</p>}
            <p className="mt-2 text-sm text-muted-foreground">{timeAgo(a.created_at)}</p>
          </article>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
