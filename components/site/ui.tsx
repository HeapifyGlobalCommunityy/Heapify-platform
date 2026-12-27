"use client";

import { SITE_TIME_ZONE } from "@/lib/dates";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { ArrowRight, ExternalLink, Search } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import Dropdown from "@/components/ui/dropdown";
import { EmptyState } from "@/components/ui/empty-state";
import { SafeImage } from "@/components/ui/safe-image";
import { EditLink } from "@/components/site/edit-link";
import { SocialIcon } from "@/components/site/social-icon";
import { platformLabel } from "@/lib/social-platforms";
import { EASE, RevealPhoto, RevealText, Stagger, StaggerItem } from "@/components/site/motion";
import { cn } from "@/lib/utils";

type Action = { label: string; href: string; variant?: "primary" | "ghost" };

/* ─── SlideArrow ─────────────────────────────────────────────── */
/** Arrow that is replaced by a second one from the left when its .group is hovered. */
export function SlideArrow({ className }: { className?: string }) {
  return (
    <span className={cn("relative block h-5 w-5 shrink-0 overflow-hidden text-primary-ink", className)} aria-hidden>
      <ArrowRight className="absolute inset-0 h-5 w-5 transition-transform duration-500 ease-brand group-hover:translate-x-full" />
      <ArrowRight className="absolute inset-0 h-5 w-5 -translate-x-full transition-transform duration-500 ease-brand group-hover:translate-x-0" />
    </span>
  );
}

/* ─── SectionWrapper ─────────────────────────────────────────── */
export function SectionWrapper({
  title,
  description,
  action,
  children,
  className,
  page = false,
}: {
  title?: string;
  description?: string;
  action?: Action;
  children?: React.ReactNode;
  className?: string;
  /** Marks the opening section of a page: larger title, rendered as the h1. */
  page?: boolean;
}) {
  const Heading = page ? "h1" : "h2";

  return (
    <section className={cn("px-5 sm:px-8", page ? "pb-16 pt-12 sm:pt-20" : "py-16 md:py-24", className)}>
      <div className="mx-auto w-full max-w-[76rem]">
        {(title || description || action) && (
          <div className="mb-10 flex flex-col gap-6 sm:mb-14 md:flex-row md:items-end md:justify-between">
            <div>
              {title && (
                <Heading
                  className={cn(
                    "max-w-4xl font-display font-medium text-foreground",
                    page ? "text-display-lg" : "text-display-md"
                  )}
                >
                  <RevealText text={title} onLoad={page} />
                </Heading>
              )}
              {description && (
                <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                  {description}
                </p>
              )}
            </div>
            {action && (
              <Button asChild variant={action.variant ?? "primary"} className="self-start md:self-auto">
                <Link href={action.href}>{action.label}</Link>
              </Button>
            )}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

/* ─── CTAComponent ───────────────────────────────────────────── */
export function CTAComponent({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions: Action[];
}) {
  return (
    <section className="px-5 py-12 sm:px-8 md:py-16">
      <div className="mx-auto grid max-w-[76rem] overflow-hidden rounded-2xl bg-primary-deep md:grid-cols-2">
        <div className="flex flex-col justify-center p-7 sm:p-12 lg:p-16">
          <h2 className="font-display text-display-md font-medium text-white">
            <RevealText text={title} />
          </h2>
          <p className="mt-4 max-w-md text-lg leading-8 text-white">{description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {actions.map((action) => (
              <Button
                key={action.href}
                size="lg"
                className={
                  action.variant === "ghost"
                    ? "border border-white/60 bg-transparent text-white hover:border-white hover:bg-white/10 focus-visible:ring-white"
                    : "bg-white text-foreground hover:bg-background focus-visible:ring-white"
                }
                asChild
              >
                <Link href={action.href}>{action.label}</Link>
              </Button>
            ))}
          </div>
        </div>
        <RevealPhoto
          src="/images/guygivingspeech.jpg"
          alt="A speaker presenting to the audience at a Heapify event"
          className="min-h-[260px] md:min-h-[420px]"
        />
      </div>
    </section>
  );
}

/* ─── AnimatedValue ──────────────────────────────────────────── */
function AnimatedValue({ value, suffix = "+" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "0px 0px -40px 0px" });
  const digits = value.toString().split("");

  return (
    <span ref={ref} className="inline-flex items-baseline">
      {digits.map((digit, idx) => {
        const num = parseInt(digit);
        const isNum = !isNaN(num);
        if (!isNum) return <span key={idx}>{digit}</span>;

        return (
          <span key={idx} className="inline-block overflow-hidden h-[1.12em] relative">
            <motion.span
              initial={{ y: "0%" }}
              animate={isInView ? { y: `-${num * 10}%` } : { y: "0%" }}
              transition={{
                duration: 1.2 + idx * 0.15,
                ease: EASE,
                delay: 0.1 + idx * 0.08,
              }}
              className="flex flex-col select-none"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <span key={n} className="h-[1.12em] flex items-center justify-center">
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
      <span>{suffix}</span>
    </span>
  );
}

/* ─── StatsComponent ─────────────────────────────────────────── */
export function StatsComponent({
  stats,
}: {
  stats: Array<{ label: string; value: number; detail: string; suffix?: string }>;
}) {
  return (
    <dl className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
      {stats.map((stat) => (
        <div key={stat.label} className="flex flex-col border-t border-foreground/20 pt-5">
          <dt className="order-2 mt-3 text-base font-semibold text-foreground">{stat.label}</dt>
          <dd className="order-1 font-display text-6xl font-medium tracking-tight text-foreground lg:text-7xl">
            <span className="sr-only">{`${stat.value}${stat.suffix ?? "+"}`}</span>
            <span aria-hidden>
              <AnimatedValue value={stat.value} suffix={stat.suffix ?? "+"} />
            </span>
          </dd>
          <dd className="order-3 mt-1 max-w-xs text-base leading-7 text-muted-foreground">{stat.detail}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ─── FeatureCard ────────────────────────────────────────────── */
/** Ruled title and text pair. Place inside <Stagger>. */
export function FeatureCard({ title, description }: { title: string; description: string }) {
  return (
    <StaggerItem className="border-t border-foreground/20 pt-5">
      <h3 className="font-display text-2xl font-medium tracking-tight text-foreground">{title}</h3>
      <p className="mt-2 text-base leading-7 text-muted-foreground">{description}</p>
    </StaggerItem>
  );
}

/* ─── EventCardWide ──────────────────────────────────────────── */
export function EventCardWide({
  event,
}: {
  event: {
    slug: string; title: string; category: string; status: string;
    date: string; time: string; location: string; format?: string;
    description?: string; summary?: string;
  };
}) {
  const status = event.status.toLowerCase();
  const isOpen = status === "upcoming" || status === "ongoing";

  return (
    <article>
      <Link
        href={`/events/${event.slug}`}
        className="group grid gap-x-8 gap-y-2 border-t border-border py-7 transition-colors duration-300 hover:border-foreground/40 md:grid-cols-[9rem_1fr_auto]"
      >
        <p className="text-base font-semibold tabular-nums text-foreground">{event.date}</p>
        <div className="min-w-0">
          <h3 className="font-display text-2xl font-medium tracking-tight text-foreground transition-colors duration-300 group-hover:text-primary-ink">
            {event.title}
          </h3>
          {(event.summary || event.description) && (
            <p className="mt-2 line-clamp-2 max-w-2xl text-base leading-7 text-muted-foreground">
              {event.summary ?? event.description}
            </p>
          )}
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
            {isOpen && <StatusBadge status={event.status} />}
            <span>{[event.category, event.format, event.location].filter((v, i, all) => v && all.indexOf(v) === i).join(", ")}</span>
          </p>
        </div>
        <SlideArrow className="mt-1.5 hidden md:block" />
      </Link>
    </article>
  );
}

/* ─── ProjectCard ────────────────────────────────────────────── */
export function ProjectCard({
  project,
}: {
  project: {
    slug: string; title: string; description: string;
    stack: string[]; impact: string; members: string;
  };
}) {
  return (
    <StaggerItem className="h-full">
      <Link
        href={`/open-source/${project.slug}`}
        className="group flex h-full flex-col rounded-xl border border-border bg-card p-6 transition-colors duration-300 hover:border-foreground/40 sm:p-7"
      >
        <span className="flex items-start justify-between gap-4">
          <h3 className="font-display text-2xl font-medium tracking-tight text-foreground">{project.title}</h3>
          <SlideArrow className="mt-1.5" />
        </span>
        <p className="mt-3 text-base leading-7 text-muted-foreground">{project.description}</p>
        <p className="mt-auto pt-6 text-sm text-foreground">{project.stack.join(", ")}</p>
        <p className="mt-1 text-sm text-muted-foreground">{project.members}</p>
      </Link>
    </StaggerItem>
  );
}

/* ─── TeamCard ───────────────────────────────────────────────── */
export function TeamCard({
  member,
  editHref,
}: {
  editHref?: string;
  member: {
    name: string; role: string; bio: string; photoUrl?: string | null;
    links: Array<{ platform: string; url: string }>;
  };
}) {
  const parts = member.name.replace(/\./g, "").split(" ").filter(Boolean);
  const initials = parts.slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const monogram = (
    <span
      aria-hidden
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-muted font-display text-xl font-medium text-foreground"
    >
      {initials}
    </span>
  );

  return (
    <StaggerItem className="flex h-full flex-col rounded-xl border border-border bg-card p-6">
      <div className="flex items-center gap-4">
        {member.photoUrl ? (
          <SafeImage
            src={member.photoUrl}
            alt=""
            loading="lazy"
            fallback={monogram}
            className="h-14 w-14 shrink-0 rounded-lg object-cover"
          />
        ) : (
          monogram
        )}
        <div>
          <h3 className="font-display text-xl font-medium leading-tight tracking-tight text-foreground">{member.name}</h3>
          <p className="mt-1 text-sm text-primary-ink">{member.role}</p>
        </div>
        {editHref && <EditLink href={editHref} name={member.name} className="ml-auto self-start" />}
      </div>
      <p className="mt-5 text-base leading-7 text-muted-foreground">{member.bio}</p>
      <div className="-ml-3 mt-auto flex items-center pt-4">
        {member.links.map((link) => (
          <a
            key={link.url}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${member.name} on ${platformLabel(link.platform)}`}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground"
          >
            <SocialIcon platform={link.platform} className="h-5 w-5" />
          </a>
        ))}
      </div>
    </StaggerItem>
  );
}

/* ─── FormCard ───────────────────────────────────────────────── */
export function FormCard({
  title,
  description,
  type,
}: {
  title: string;
  description: string;
  type: string;
}) {
  return (
    <StaggerItem>
      <Link
        href={`/forms/${type}`}
        className="group flex h-full items-start justify-between gap-6 border-t border-border py-7 transition-colors duration-300 hover:border-foreground/40"
      >
        <span>
          <span className="block font-display text-2xl font-medium tracking-tight text-foreground transition-colors duration-300 group-hover:text-primary-ink">
            {title}
          </span>
          <span className="mt-2 block max-w-md text-base leading-7 text-muted-foreground">{description}</span>
        </span>
        <SlideArrow className="mt-2" />
      </Link>
    </StaggerItem>
  );
}

/* ─── StatusBadge ────────────────────────────────────────────── */
export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const s = status.toLowerCase();
  const colors =
    s === "active" || s === "open" || s === "upcoming"
      ? "bg-primary/15 text-primary-ink"
      : s === "ongoing"
        ? "bg-emerald-600/10 text-emerald-800"
        : "bg-muted text-muted-foreground";

  return (
    <span className={cn("inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-sm font-medium", colors, className)}>
      {status}
    </span>
  );
}

/* ─── EventsExplorer ─────────────────────────────────────────── */
export function EventsExplorer({
  events,
  pastEvents = [],
  categories,
}: {
  events: Array<{ slug: string; title: string; category: string; status: string; date: string; time: string; format: string; location: string; description: string }>;
  pastEvents?: typeof events;
  categories: string[];
}) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeStatus, setActiveStatus] = useState("All");

  const filtered = useMemo(
    () =>
      events.filter((event) => {
        const q = [event.title, event.category, event.location, event.description].join(" ").toLowerCase();
        return (
          q.includes(query.toLowerCase()) &&
          (activeCategory === "All" || event.category === activeCategory) &&
          (activeStatus === "All" || event.status === activeStatus)
        );
      }),
    [activeCategory, activeStatus, events, query]
  );

  return (
    <div className="space-y-6">
      {/* Search & filter bar */}
      <div className="grid gap-3 md:grid-cols-[1.4fr_1fr]">
        <label className="flex items-center gap-2.5 rounded-lg border border-border bg-card px-4 py-2.5 text-sm transition-colors focus-within:border-foreground/50">
          <Search className="h-4 w-4 text-primary shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search events"
            placeholder="Search events, speakers, or locations…"
            className="w-full bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
          />
        </label>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Dropdown
            options={categories}
            value={activeCategory}
            onChange={setActiveCategory}
            buttonClassName="flex w-full items-center justify-between gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm text-foreground transition-colors hover:border-foreground/40"
          />
          <Dropdown
            options={["All", "Upcoming", "Ongoing", "Completed"]}
            value={activeStatus}
            onChange={setActiveStatus}
            buttonClassName="flex w-full items-center justify-between gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm text-foreground transition-colors hover:border-foreground/40"
          />
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        events.length === 0 ? (
          <p className="border-t border-border pt-6 text-base text-muted-foreground">
            Nothing on the calendar right now. New events are announced here first.
          </p>
        ) : (
          <EmptyState
            title="No events match"
            description="Try a different search or clear the filters."
            actionLabel="Clear filters"
            onAction={() => { setQuery(""); setActiveCategory("All"); setActiveStatus("All"); }}
          />
        )
      ) : (
        <Stagger className="border-b border-border">
          {filtered.map((event) => (
            <StaggerItem key={event.slug}>
              <EventCardWide event={event} />
            </StaggerItem>
          ))}
        </Stagger>
      )}

      {/* Past events */}
      {pastEvents.length > 0 && (
        <div className="pt-14">
          <h2 className="mb-6 font-display text-display-sm font-medium text-foreground">Past events</h2>
          <Stagger className="border-b border-border">
            {pastEvents.map((event) => (
              <StaggerItem key={event.slug}>
                <EventCardWide event={event} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      )}
    </div>
  );
}

/* ─── ResourcesExplorer ──────────────────────────────────────── */
export function ResourcesExplorer({
  resources,
}: {
  resources: Array<{ title: string; slug: string; description: string; meta: string }>;
}) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(
    () =>
      resources.filter((item) =>
        [item.title, item.description, item.meta].join(" ").toLowerCase().includes(query.toLowerCase())
      ),
    [query, resources]
  );

  return (
    <div className="space-y-6">
      <label className="flex items-center gap-2.5 rounded-lg border border-border bg-card px-4 py-3 text-sm transition-colors focus-within:border-foreground/50">
        <Search className="h-4 w-4 text-primary" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search resources"
          placeholder="Search blogs, roadmaps, recordings…"
          className="w-full bg-transparent outline-none placeholder:text-muted-foreground"
        />
      </label>
      {filtered.length === 0 && (
        <p className="text-base text-muted-foreground">No resources match that search.</p>
      )}
      <Stagger className="grid gap-x-12 md:grid-cols-2">
        {filtered.map((resource) => (
          <StaggerItem key={resource.title}>
            <Link
              href={`/resources/${resource.slug}`}
              className="group flex h-full items-start justify-between gap-6 border-t border-border py-7"
            >
              <span>
                <span className="block font-display text-2xl font-medium tracking-tight text-foreground">
                  {resource.title}
                </span>
                <span className="mt-2 block max-w-md text-base leading-7 text-muted-foreground">
                  {resource.description}
                </span>
              </span>
              <SlideArrow className="mt-2" />
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  );
}

/* ─── BentoGrid / BentoCard ──────────────────────────────────── */
export function BentoGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("grid gap-4 sm:gap-5", className)}>{children}</div>;
}

export function BentoCard({
  eyebrow,
  title,
  description,
  className,
  index = 0,
  children,
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  className?: string;
  index?: number;
  children?: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay: (index % 4) * 0.07, ease: EASE }}
      className={cn(
        "rounded-xl border border-border bg-card p-6 transition-colors duration-300 hover:border-foreground/40 sm:p-7",
        className
      )}
    >
      {eyebrow && <div className="mb-2 text-sm text-muted-foreground">{eyebrow}</div>}
      {title && <h3 className="font-display text-2xl font-medium tracking-tight text-foreground">{title}</h3>}
      {description && <p className="mt-2 text-base leading-7 text-muted-foreground">{description}</p>}
      {children && <div className="mt-4">{children}</div>}
    </motion.div>
  );
}

/* ─── CategoryResourcesClient ────────────────────────────────── */
export function CategoryResourcesClient({
  resources,
  hasNextPage,
  page,
  categoryTitle,
}: {
  resources: Array<{ title: string; url: string; tags: string[] | null; created_at: string }>;
  hasNextPage: boolean;
  page: number;
  categoryTitle: string;
}) {
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const allTags = useMemo(
    () => Array.from(new Set(resources.flatMap((r) => r.tags || []))),
    [resources]
  );
  const filteredResources = useMemo(
    () => (!activeTag ? resources : resources.filter((r) => r.tags?.includes(activeTag))),
    [resources, activeTag]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-2">
        <Link href="/resources" className="ink-underline pb-0.5 text-base font-semibold text-primary-ink">
          Back to resources
        </Link>
        <span className="eyebrow text-muted-foreground">Page {page}</span>
      </div>

      {allTags.length > 0 && (
        <div className="py-3 border-y border-border/50">
          <div className="eyebrow text-muted-foreground mb-2.5">Filter results</div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTag(null)}
              className={cn(
                "rounded-md border px-3.5 py-1 eyebrow transition-all duration-200",
                !activeTag ? "border-foreground bg-foreground text-background" : "border-border/60 bg-muted/30 text-muted-foreground hover:text-foreground"
              )}
            >
              All
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setActiveTag(tag === activeTag ? null : tag)}
                className={cn(
                  "rounded-md border px-3.5 py-1 eyebrow transition-all duration-200",
                  tag === activeTag ? "border-foreground bg-foreground text-background" : "border-border/60 bg-muted/30 text-muted-foreground hover:text-foreground"
                )}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {resources.length === 0 ? (
        <EmptyState title="No resources found" description={`No resources in ${categoryTitle} yet.`} />
      ) : filteredResources.length === 0 ? (
        <EmptyState
          title="No matching resources"
          description={`No resources tagged with "${activeTag}".`}
          actionLabel="Clear filter"
          onAction={() => setActiveTag(null)}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredResources.map((resource, index) => (
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              key={resource.url + index}
              className="group block rounded-xl border border-border bg-card p-5 transition-colors duration-300 hover:border-foreground/40"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="eyebrow text-muted-foreground">
                  {new Date(resource.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: SITE_TIME_ZONE })}
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary-ink transition-colors shrink-0" />
              </div>
              <h3 className="font-display text-base font-semibold tracking-tight text-foreground line-clamp-2 group-hover:text-primary-ink transition-colors mb-2">
                {resource.title}
              </h3>
              <p className="eyebrow text-primary-ink truncate">{resource.url}</p>
              {resource.tags && resource.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {resource.tags.map((tag) => (
                    <span key={tag} className="rounded-md border border-border/50 bg-muted/30 px-2 py-0.5 text-xs text-muted-foreground">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </a>
          ))}
        </div>
      )}

      {(page > 1 || hasNextPage) && (
        <div className="flex items-center justify-between pt-8 border-t border-border/50 mt-12">
          {page > 1 ? (
            <Button variant="ghost" size="sm" asChild>
              <Link href={`?page=${page - 1}`}>Previous</Link>
            </Button>
          ) : <div />}
          {hasNextPage ? (
            <Button size="sm" asChild>
              <Link href={`?page=${page + 1}`}>Next</Link>
            </Button>
          ) : <div />}
        </div>
      )}
    </div>
  );
}
