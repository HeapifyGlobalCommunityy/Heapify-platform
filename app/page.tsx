import { SITE_TIME_ZONE } from "@/lib/dates";
import { Suspense } from "react";
import Link from "next/link";
import { brand, gemmaSprintDate, whatWeDo } from "@/lib/site-content";
import { CommunityJourney } from "@/components/site/CommunityJourney";
import { CTAComponent, EventCardWide, SectionWrapper, StatsComponent } from "@/components/site/ui";
import { Hero } from "@/components/site/hero";
import { RevealPhoto, RevealText, ScrollRise, Stagger, StaggerItem } from "@/components/site/motion";
import AnnouncementsSection from "@/components/site/AnnouncementsSection";
import { createClient } from "@/lib/supabase/server";
import { getEvents, getSiteStats } from "@/lib/supabase/queries";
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

  let latestEvent = null;
  if (isSupabaseConfigured) {
    try {
      const { data: dbEvents, error: eventsError } = await getEvents(0, 5);
      if (!eventsError && dbEvents && dbEvents.length > 0) {
        const ev = dbEvents[0];
        latestEvent = {
          slug: ev.slug,
          title: ev.title,
          category: formatCategory(ev.category),
          status: computeEventStatus(ev.status, ev.start_at, ev.end_at),
          date: formatDate(ev.start_at),
          time: "",
          location: ev.location || (ev.is_virtual ? "Virtual" : "TBD"),
          format: ev.is_virtual ? "Virtual" : "In-Person",
          description: ev.description || "",
        };
      }
    } catch { /* fallback */ }
  }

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
        <div className="mx-auto grid max-w-[76rem] gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <h2 className="font-display text-display-md font-medium text-foreground">
                <RevealText text="A community built around action" />
              </h2>
              <p className="mt-4 max-w-md text-lg leading-8 text-muted-foreground">
                Everything Heapify does is about builders: people who learn, ship, and create.
              </p>
            </div>
          </div>
          <Stagger className="border-b border-border lg:col-span-7">
            {whatWeDo.map((item) => (
              <StaggerItem key={item.title} className="border-t border-border py-7">
                <h3 className="font-display text-2xl font-medium tracking-tight text-foreground">{item.title}</h3>
                <p className="mt-2 max-w-xl text-base leading-7 text-muted-foreground">{item.description}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ── Flagship event ── */}
      <SectionWrapper>
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <RevealPhoto
            src="/images/explainingproj2.jpg"
            alt="A team explaining their project during the Build with Gemma sprint"
            className="aspect-[4/3] rounded-xl lg:col-span-7"
            sizes="(max-width: 1024px) 100vw, 720px"
          />
          <ScrollRise className="lg:col-span-5">
            <p className="text-base font-semibold text-primary-ink">Our flagship event</p>
            <h2 className="mt-2 font-display text-display-md font-medium text-foreground">
              Build with Gemma: Bengaluru AI Sprint
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Heapify&apos;s first flagship hackathon brought students and developers to MSRIT for one
              offline sprint, building with Google&apos;s Gemma ecosystem. It was just the beginning.
            </p>
            <dl className="mt-8 grid grid-cols-3 gap-4 border-y border-border py-5">
              {[
                { label: "Date", value: gemmaSprintDate },
                { label: "Builders", value: "~250" },
                { label: "Prize pool", value: "$1,000" },
              ].map((item) => (
                <div key={item.label}>
                  <dt className="text-sm text-muted-foreground">{item.label}</dt>
                  <dd className="mt-1 font-display text-lg font-medium text-foreground sm:text-xl">{item.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/events/build-with-gemma">Event details</Link>
              </Button>
              <Button variant="ghost" asChild>
                <a href="https://www.instagram.com/heapify_/reel/DbgUmHlSW0p/" target="_blank" rel="noopener noreferrer">
                  Watch the reel <ArrowUpRight className="h-4 w-4" />
                </a>
              </Button>
            </div>
          </ScrollRise>
        </div>
      </SectionWrapper>

      {/* ── Latest event and announcements ── */}
      <SectionWrapper className="pt-0 md:pt-0">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-display text-display-sm font-medium text-foreground">
                <RevealText text="Where builders show up" />
              </h2>
              <Link href="/events" className="ink-underline pb-0.5 text-base font-semibold text-primary-ink">
                See all events
              </Link>
            </div>
            {latestEvent ? (
              <ScrollRise>
                <EventCardWide event={latestEvent} />
              </ScrollRise>
            ) : (
              <p className="border-t border-border py-6 text-base text-muted-foreground">
                No upcoming events right now. Check back soon.
              </p>
            )}
          </div>
          <div className="lg:col-span-5">
            <h2 className="mb-8 font-display text-display-sm font-medium text-foreground">
              <RevealText text="What's happening" />
            </h2>
            <Suspense
              fallback={
                <div className="animate-pulse space-y-3 border-t border-border py-6">
                  <div className="h-5 w-2/3 rounded bg-muted" />
                  <div className="h-4 w-full rounded bg-muted" />
                  <div className="h-4 w-5/6 rounded bg-muted" />
                </div>
              }
            >
              <AnnouncementsSection />
            </Suspense>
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
