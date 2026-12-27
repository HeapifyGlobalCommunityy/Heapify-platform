import { SITE_TIME_ZONE } from "@/lib/dates";
import Link from "next/link";
import { brand, gemmaSprintDate, whatWeDo } from "@/lib/site-content";
import { CommunityJourney } from "@/components/site/CommunityJourney";
import { CTAComponent, EventCardWide, FeatureCard, SectionWrapper, StatsComponent } from "@/components/site/ui";
import { Hero } from "@/components/site/hero";
import { RevealText, ScrollRise, Stagger } from "@/components/site/motion";
import AnnouncementsSection from "@/components/site/AnnouncementsSection";
import { createClient } from "@/lib/supabase/server";
import { getEvents, getPublicAnnouncements, getSiteStats } from "@/lib/supabase/queries";
import { getSocialLinks } from "@/lib/supabase/site-people";
import { platformLabel } from "@/lib/social-platforms";
import { PhotoStrip } from "@/components/site/photo-strip";
import { SocialIcon } from "@/components/site/social-icon";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CollaborationsField } from "@/components/site/collaborations-field";

// ─── Helpers ─────────────────────────────────────────────────────────────────
function formatCategory(cat: string): string {
  const map: Record<string, string> = {
    web3: "Web3", blockchain: "Blockchain", hackathon: "Hackathon",
    open_source: "Open Source", workshop: "Workshop", internship_session: "Internship Session",
  };
  return map[cat] ?? cat;
}

function computeEventStatus(db_status: string, start_at: string, end_at: string | null): string {
  if (db_status === "cancelled") return "Cancelled";
  const now = new Date();
  const start = new Date(start_at);
  const end = end_at ? new Date(end_at) : start;
  if (now > end) return "Past";
  if (now >= start && now <= end) return "Ongoing";
  return "Upcoming";
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: SITE_TIME_ZONE });
}

type HomeEventRow = {
  slug: string; title: string; category: string; status: string;
  start_at: string; end_at: string | null; location: string | null;
  is_virtual: boolean; description: string | null;
};

export default async function HomePage() {
  const supabase = await createClient();
  const isSupabaseConfigured = !!supabase;

  let isAuthenticated = false;
  if (isSupabaseConfigured) {
    const { data: { user } } = await supabase.auth.getUser();
    isAuthenticated = !!user;
  }

  const isProd = process.env.NEXT_PUBLIC_STAGE === "production" || process.env.NODE_ENV === "production";

  let statsData = [
    { label: "Community Members", value: 700, detail: "Students, developers, and builders in the network" },
    { label: "Events", value: 5, detail: "Hackathons, workshops, technical sessions, and builder initiatives" },
  ];

  if (isSupabaseConfigured) {
    try {
      const { data: dbStats, error: statsError } = await getSiteStats();
      if (!statsError && dbStats && dbStats.length > 0) {
        const statsDetailMap: Record<string, string> = {
          "Community Members": "Students, developers, and builders in the network",
          Events: "Hackathons, workshops, technical sessions, and builder initiatives",
        };
        statsData = dbStats.map((row) => ({
          label: row.label,
          value: row.value ?? 0,
          detail: statsDetailMap[row.label] ?? "",
        }));
      }
    } catch { /* fallback to default */ }
  }

  const [{ data: dbEvents }, { data: announcements }, { items: socialLinks }] = await Promise.all([
    getEvents(0, 50),
    getPublicAnnouncements(1),
    getSocialLinks(),
  ]);
  const hasAnnouncements = !!announcements?.length;

  // getEvents returns newest first. Open events read better soonest first.
  const allEvents = (dbEvents ?? []).map((ev: HomeEventRow) => ({
    slug: ev.slug,
    title: ev.title,
    category: formatCategory(ev.category),
    status: computeEventStatus(ev.status, ev.start_at, ev.end_at),
    date: formatDate(ev.start_at),
    time: "",
    location: ev.location || (ev.is_virtual ? "Virtual" : "TBD"),
    format: ev.is_virtual ? "Virtual" : "In-Person",
    description: ev.description || "",
  }));
  const openEvents = allEvents.filter((ev) => ev.status === "Upcoming" || ev.status === "Ongoing").reverse();
  const hasOpenEvents = openEvents.length > 0;
  const homeEvents = (hasOpenEvents ? openEvents : allEvents.filter((ev) => ev.status === "Past")).slice(0, 3);

  const joinHref = !isProd && isAuthenticated ? "/dashboard" : "/forms";

  return (
    <>
      <Hero
        title="Build with people who ship."
        tagline={`${brand.tagline}.`}
        description="A technology community where students, developers, and creators learn, collaborate, compete, and build things that get used."
        actions={[
          { label: !isProd && isAuthenticated ? "Go to dashboard" : "Join the community", href: joinHref },
          { label: "Explore events", href: "/events", variant: "ghost" },
        ]}
        photo={{
          src: "/images/picofallparticipants.jpg",
          alt: "A full auditorium of participants at the Build with Gemma sprint",
          caption: `Build with Gemma sprint at MSRIT, Bengaluru, ${gemmaSprintDate}`,
        }}
      />

      {/* ── Stats ── */}
      <SectionWrapper>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-display-md font-medium text-foreground">
              <RevealText text="A growing builder network" />
            </h2>
            <p className="mt-4 max-w-md text-lg leading-8 text-muted-foreground">
              Real numbers from a community built around action, not hype.
            </p>
          </div>
          <div className="lg:col-span-7">
            <StatsComponent stats={statsData} />
          </div>
        </div>
      </SectionWrapper>

      {/* ── What we do ── */}
      <section className="border-y border-border bg-card px-5 py-16 sm:px-8 md:py-24">
        <div className="mx-auto max-w-[76rem]">
          <h2 className="max-w-3xl font-display text-display-lg font-medium text-foreground">
            <RevealText text="Six ways to stop watching and start building" />
          </h2>
          <Stagger className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 md:mt-16 lg:grid-cols-3 lg:gap-y-14">
            {whatWeDo.map((item) => (
              <FeatureCard key={item.title} title={item.title} description={item.description} />
            ))}
          </Stagger>
        </div>
      </section>

      {/* ── Flagship event ── */}
      <section className="overflow-hidden bg-foreground py-16 text-white md:py-24">
        <div className="mx-auto grid max-w-[80rem] gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <p className="text-base font-semibold text-primary-glow">Our flagship event</p>
            <h2 className="mt-3 font-display text-display-lg font-medium">
              <RevealText text="Build with Gemma: Bengaluru AI Sprint" />
            </h2>
          </div>
          <ScrollRise className="lg:col-span-5">
            <p className="text-base leading-7 text-white/75 sm:text-lg sm:leading-8">
              Our first flagship hackathon brought students and developers to MSRIT for one offline
              sprint, building with Google&apos;s Gemma ecosystem. It was just the beginning.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/events/build-with-gemma">Event details</Link>
              </Button>
              <Button variant="ghost" className="border-white/30 text-white hover:border-white/70 hover:bg-white/10" asChild>
                <a href="https://www.instagram.com/heapify_/reel/DbgUmHlSW0p/" target="_blank" rel="noopener noreferrer">
                  Watch the reel <ArrowUpRight className="h-4 w-4" />
                </a>
              </Button>
            </div>
          </ScrollRise>
        </div>

        <div className="mt-12 md:mt-16">
          <PhotoStrip />
        </div>

        <dl className="mx-auto mt-12 grid max-w-[80rem] gap-8 px-5 sm:grid-cols-3 sm:px-8 md:mt-16">
          {[
            { label: "Date", value: gemmaSprintDate },
            { label: "Builders in the room", value: "~250" },
            { label: "Prize pool", value: "$1,000" },
          ].map((item) => (
            <div key={item.label} className="border-t border-white/25 pt-4">
              <dt className="text-base text-white/75">{item.label}</dt>
              <dd className="mt-1 font-display text-3xl font-medium">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── Events, with announcements or community channels beside them ── */}
      <SectionWrapper>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-display text-display-md font-medium text-foreground">
                <RevealText text={hasOpenEvents ? "Coming up" : "Recent events"} />
              </h2>
              <Link href="/events" className="ink-underline pb-0.5 text-base font-semibold text-primary-ink">
                See all events
              </Link>
            </div>
            {homeEvents.length > 0 ? (
              <ScrollRise>
                {homeEvents.map((event) => (
                  <EventCardWide key={event.slug} event={event} />
                ))}
              </ScrollRise>
            ) : (
              <p className="border-t border-border py-6 text-base text-muted-foreground">
                No events to show right now. Check back soon.
              </p>
            )}
          </div>
          <div className="lg:col-span-5">
            <h2 className="mb-8 font-display text-display-md font-medium text-foreground">
              <RevealText text={hasAnnouncements ? "What's happening" : "Join the conversation"} />
            </h2>
            {hasAnnouncements ? (
              <AnnouncementsSection />
            ) : (
              <ul className="border-b border-border">
                {socialLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-4 border-t border-border py-5 text-foreground transition-colors duration-300 hover:text-primary-ink"
                    >
                      <SocialIcon platform={link.platform} className="h-6 w-6 shrink-0" />
                      <span className="flex-1 font-display text-2xl font-medium tracking-tight">{platformLabel(link.platform)}</span>
                      <ArrowUpRight className="h-5 w-5 text-primary-ink transition-transform duration-300 ease-brand group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </SectionWrapper>

      <CommunityJourney />

      {/* ── Partners ── */}
      <SectionWrapper
        title="Partners who power progress"
        description="We work with communities and institutions to build places where creators can compete, learn, and ship."
      >
        <CollaborationsField />
      </SectionWrapper>

      <CTAComponent
        title="Ready to build something?"
        description="Join a community built for people who create, collaborate, and ship."
        actions={[
          { label: !isProd && isAuthenticated ? "Go to dashboard" : "Join Heapify", href: joinHref },
          { label: "Explore events", href: "/events", variant: "ghost" },
        ]}
      />
    </>
  );
}
