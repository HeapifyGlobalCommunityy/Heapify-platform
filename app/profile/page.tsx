// app/profile/page.tsx
//
// ┌─ CRITICAL RENDERING NOTES ───────────────────────────────────────────────
// │ 1. export const dynamic = "force-dynamic"
// │    This route MUST never be statically cached or served from a shared
// │    Next.js cache. Each request is one user's private data - a shared
// │    cached response would expose one user's profile to another.
// │
// │ 2. Server-side auth check only.
// │    We call supabase.auth.getUser() here, server-side, and redirect()
// │    before any data fetch if there is no session. No data is fetched,
// │    no JSX is rendered, no client-side bounce - the response never
// │    leaves the server if the user is unauthenticated.
// └──────────────────────────────────────────────────────────────────────────

export const dynamic = "force-dynamic"; // ← prevents shared/static caching

import { SITE_TIME_ZONE } from "@/lib/dates";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SafeImage } from "@/components/ui/safe-image";
import {
  Github, Linkedin, Twitter, Globe, Zap, CalendarDays,
  Award, Star, ExternalLink, Pencil, Trophy,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  getProfile,
  getProfileBadges,
  getEventHistory,
  getMyChallengeSubmissions,
  EVENT_HISTORY_PAGE_SIZE,
} from "@/lib/supabase/queries";
import { SectionWrapper } from "@/components/site/ui";
import EventHistoryClient, { type EventHistoryRow } from "@/components/profile/EventHistoryClient";
import { LeaderboardBreakdown } from "@/components/profile/LeaderboardBreakdown";

// ─── Helpers ──────────────────────────────────────────────────────────────

function rolePillClass(role: string): string {
  const map: Record<string, string> = {
    super_admin: "border-amber-500/40 bg-amber-500/10 text-amber-700",
    core_team: "border-primary/40 bg-primary/10 text-primary-ink",
    chapter_admin: "border-blue-500/30 bg-blue-500/10 text-blue-400",
    mentor: "border-purple-500/30 bg-purple-500/10 text-purple-400",
    member: "border-border bg-muted text-muted-foreground",
  };
  return map[role] ?? map.member;
}

function formatMemberSince(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    timeZone: SITE_TIME_ZONE,
    month: "long", year: "numeric",
  });
}

function InitialsAvatar({ name }: { name: string }) {
  const safeName = name || "?";
  const initials = safeName
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div className="h-20 w-20 rounded-xl border border-primary/20 bg-primary/10 flex items-center justify-center shrink-0">
      <span className="font-display text-2xl font-semibold text-primary-ink">{initials}</span>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────

export default async function ProfilePage() {
  // ── Step 1: Auth check - server-side, blocks everything if no session ──
  const supabase = await createClient();

  if (!supabase) {
    // Supabase not configured - show a clear dev-mode message
    return (
      <SectionWrapper page title="Supabase not configured">
        <p className="text-sm text-muted-foreground">
          Set <code className="text-primary-ink">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code className="text-primary-ink">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in{" "}
          <code className="text-primary-ink">.env</code> to enable the profile page.
        </p>
      </SectionWrapper>
    );
  }

  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    // Hard server-side redirect - no data is fetched, no JSX rendered
    redirect("/login?next=/profile");
  }

  // ── Step 2: Fetch all profile data in parallel ─────────────────────────
  const [
    { data: profile, error: profileError },
    { data: badges, error: badgesError },
    { data: historyPage0, error: historyError },
    { data: mySubmissions, error: submissionsError },
  ] = await Promise.all([
    getProfile(user.id),
    getProfileBadges(user.id),
    getEventHistory(user.id, 0),
    getMyChallengeSubmissions(user.id),
  ]);

  // Profile is the critical fetch - surface a clear error if it fails,
  // or a setup form if the row simply doesn't exist yet.
  if (profileError) {
    return (
      <SectionWrapper page title="Couldn&apos;t load your profile">
        <p className="text-sm text-muted-foreground">
          {profileError?.message ?? "Something went wrong fetching your profile. Please try again."}
        </p>
      </SectionWrapper>
    );
  }

  // maybeSingle() returns null data (no error) when the row doesn't exist.
  // With the Supabase trigger this shouldn't happen, but handle it gracefully.
  if (!profile) {
    return (
      <SectionWrapper page title="Profile not found">
        <p className="text-sm text-muted-foreground">
          Your profile row doesn&apos;t exist yet. If you just signed up, try refreshing in a moment.
        </p>
      </SectionWrapper>
    );
  }

  // Non-critical failures - log, don't crash
  if (badgesError) console.error("[profile] badges error:", badgesError.message);
  if (historyError) console.error("[profile] history error:", historyError.message);
  if (submissionsError) console.error("[profile] submissions error:", submissionsError.message);

  const chapter = profile.chapter as unknown as { name: string; city: string | null; country: string | null } | null;
  const typedProfile = profile as unknown as {
    id: string;
    username: string;
    full_name: string | null;
    avatar_url: string | null;
    bio: string | null;
    role: string;
    contribution_score: number;
    github_url: string | null;
    linkedin_url: string | null;
    twitter_url: string | null;
    website_url: string | null;
    created_at: string;
    chapter: { id: string; name: string; city: string | null; country: string | null } | null;
    led_chapters: { id: string; name: string; city: string | null; country: string | null }[];
    team_members: { title: string; display_name: string }[];
    won_challenges: { id: string; title: string; status: string; end_at: string | null }[];
    project_maintainers: { project: { id: string; name: string; slug: string } }[];
    project_contributors: { project: { id: string; name: string; slug: string } }[];
    leaderboard_entries: { category: string; score: number; period: string }[];
  };

  const typedBadges = (badges ?? []) as unknown as {
    awarded_at: string;
    badge: { id: string; name: string; icon_url: string | null; description: string | null } | null;
  }[];
  const typedHistory = (historyPage0 ?? []) as unknown as EventHistoryRow[];
  const hasMoreHistory = typedHistory.length === EVENT_HISTORY_PAGE_SIZE;
  const typedSubmissions = (mySubmissions ?? []) as unknown as {
    id: string;
    submission_url: string | null;
    submitted_at: string;
    challenge: { id: string; title: string; status: string; end_at: string | null } | null;
  }[];

  const maintainedProjectIds = new Set(
    (typedProfile.project_maintainers ?? []).map((m) => m.project?.id).filter(Boolean)
  );

  const filteredContributors = (typedProfile.project_contributors ?? []).filter(
    (c) => c.project?.id && !maintainedProjectIds.has(c.project.id)
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ── Hero ── */}
      <SectionWrapper page title="" className="pb-0">
        <div className="mt-2 rounded-xl border border-border bg-card p-8">
          <div className="flex flex-col sm:flex-row items-start gap-6">
            {/* Avatar */}
            {typedProfile.avatar_url ? (
              <SafeImage
                src={typedProfile.avatar_url}
                alt={typedProfile.full_name ?? typedProfile.username}
                width={80}
                height={80}
                className="h-20 w-20 rounded-xl object-cover border border-primary/20"
                fallback={<InitialsAvatar name={typedProfile.full_name ?? typedProfile.username} />}
              />
            ) : (
              <InitialsAvatar name={typedProfile.full_name ?? typedProfile.username} />
            )}

            {/* Identity */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-display text-3xl font-semibold tracking-tight">
                  {typedProfile.full_name ?? typedProfile.username}
                </h1>
                <span className={`rounded-md border px-3 py-0.5 text-xs font-medium capitalize ${rolePillClass(typedProfile.role)}`}>
                  {typedProfile.role.replace("_", " ")}
                </span>
                {/* Team member title */}
                {typedProfile.team_members && typedProfile.team_members.length > 0 && (
                  <span className="rounded-md border border-purple-500/30 bg-purple-500/10 text-purple-400 px-3 py-0.5 text-xs font-medium capitalize">
                    {typedProfile.team_members[0].title.replace("_", " ")}
                  </span>
                )}
                <Link
                  href="/profile/edit"
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1 text-xs text-muted-foreground hover:text-foreground transition-colors hover:bg-muted"
                >
                  <Pencil className="h-3 w-3 text-primary-ink" />
                  <span>Edit Profile</span>
                </Link>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">@{typedProfile.username}</p>
              {typedProfile.bio && (
                <p className="mt-3 text-sm leading-7 text-muted-foreground max-w-2xl">
                  {typedProfile.bio}
                </p>
              )}

              {/* Meta row */}
              <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
                {chapter && (
                  <span className="flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5">
                    🌍 {chapter.name}
                    {chapter.city ? `, ${chapter.city}` : ""}
                    {chapter.country ? `, ${chapter.country}` : ""}
                  </span>
                )}
                {/* Chapter Lead badge */}
                {typedProfile.led_chapters && typedProfile.led_chapters.length > 0 && (
                  <span className="flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-amber-700">
                    👑 Lead, {typedProfile.led_chapters[0].name}
                  </span>
                )}
                <span className="flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5">
                  <CalendarDays className="h-3 w-3" />
                  Member since {formatMemberSince(typedProfile.created_at)}
                </span>
              </div>

              {/* Social links */}
              <div className="mt-4 flex flex-wrap gap-3">
                {typedProfile.github_url && (
                  <a href={typedProfile.github_url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
                    <Github className="h-3.5 w-3.5" /> GitHub
                  </a>
                )}
                {typedProfile.linkedin_url && (
                  <a href={typedProfile.linkedin_url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
                    <Linkedin className="h-3.5 w-3.5" /> LinkedIn
                  </a>
                )}
                {typedProfile.twitter_url && (
                  <a href={typedProfile.twitter_url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
                    <Twitter className="h-3.5 w-3.5" /> Twitter
                  </a>
                )}
                {typedProfile.website_url && (
                  <a href={typedProfile.website_url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
                    <Globe className="h-3.5 w-3.5" /> Website
                  </a>
                )}
              </div>
            </div>

            {/* Contribution score & breakdown */}
            <div className="w-full sm:w-[280px] shrink-0 text-center">
              <div className="rounded-xl border border-primary/20 bg-primary/8 px-6 py-5">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground justify-center">
                  <Zap className="h-3.5 w-3.5 text-primary-ink" /> Contribution
                </div>
                <div className="mt-2 font-display text-4xl font-semibold tracking-tight text-primary-ink">
                  {typedProfile.contribution_score}
                </div>
                <div className="text-xs text-muted-foreground">points</div>
              </div>
              
              {/* Leaderboard breakdown */}
              {typedProfile.leaderboard_entries && typedProfile.leaderboard_entries.length > 0 && (
                <LeaderboardBreakdown entries={typedProfile.leaderboard_entries} />
              )}
            </div>
          </div>
        </div>
      </SectionWrapper>

      {/* ── Badges & Achievements ── */}
      <SectionWrapper title="Achievements" className="pt-12 pb-0">
        {typedBadges.length === 0 && (!typedProfile.won_challenges || typedProfile.won_challenges.length === 0) ? (
          <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-5 text-muted-foreground sm:p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-primary-ink">
              <Award className="h-4 w-4 shrink-0" />
            </div>
            <span className="text-sm leading-6">No badges or awards yet - earn them by attending events, winning challenges, and contributing.</span>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            {/* Challenge Winners */}
            {typedProfile.won_challenges?.map((challenge) => (
              <div
                key={challenge.id}
                title={`Won Monthly Challenge: ${challenge.title}`}
                className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                  <Trophy className="h-4 w-4 shrink-0" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-amber-700">Challenge Winner</div>
                  {challenge.end_at && (
                    <div className="text-xs text-muted-foreground">
                      {new Date(challenge.end_at).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: SITE_TIME_ZONE })}
                    </div>
                  )}
                  <div className="mt-0.5 max-w-[150px] truncate text-xs text-muted-foreground">
                    {challenge.title}
                  </div>
                </div>
              </div>
            ))}

            {/* Badges */}
            {typedBadges.map(({ awarded_at, badge }) => {
              if (!badge) return null;
              return (
                <div
                  key={badge.id}
                  className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 text-primary-ink">
                    {badge.icon_url ? (
                      <SafeImage 
                        src={badge.icon_url} 
                        alt={badge.name} 
                        width={20}
                        height={20}
                        className="h-5 w-5 object-cover" 
                        fallback={<Star className="h-4 w-4 text-primary-ink" />}
                      />
                    ) : (
                      <Star className="h-4 w-4 text-primary-ink" />
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-foreground">{badge.name}</div>
                    {badge.description && (
                      <div className="max-w-[200px] text-xs leading-tight text-muted-foreground">
                        {badge.description}
                      </div>
                    )}
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {new Date(awarded_at).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: SITE_TIME_ZONE })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SectionWrapper>

      {/* ── Open Source Projects ── */}
      <SectionWrapper title="Projects &amp; Contributions" className="pt-12 pb-0">
        {(!typedProfile.project_maintainers || typedProfile.project_maintainers.length === 0) &&
        (filteredContributors.length === 0) ? (
          <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-5 text-muted-foreground sm:p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-background text-muted-foreground">
              <Award className="h-4 w-4 shrink-0" />
            </div>
            <span className="text-sm leading-6">No open-source project affiliations yet. Join or maintain projects on the platform!</span>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Maintaining */}
            {typedProfile.project_maintainers && typedProfile.project_maintainers.length > 0 && (
              <div className="space-y-3 rounded-xl border border-border bg-card p-5">
                <h4 className="flex items-center gap-1.5 text-xs text-primary-ink">
                  <Award className="h-4 w-4" /> Maintains
                </h4>
                <div className="flex flex-wrap gap-2">
                  {typedProfile.project_maintainers.map(({ project }) => (
                    <Link
                      key={project.id}
                      href={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1 rounded-md border border-border bg-orange-100/80 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-foreground/40 hover:bg-primary/10 hover:text-foreground"
                    >
                      {project.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Contributing */}
            {filteredContributors.length > 0 && (
              <div className="space-y-3 rounded-xl border border-border bg-card p-5">
                <h4 className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Globe className="h-4 w-4" /> Contributes to
                </h4>
                <div className="flex flex-wrap gap-2">
                  {filteredContributors.map(({ project }) => (
                    <Link
                      key={project.id}
                      href={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-border hover:bg-card hover:text-foreground"
                    >
                      {project.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </SectionWrapper>

      {/* ── My Challenges ── */}
      <SectionWrapper title="My submissions" className="pt-12 pb-0">
        {typedSubmissions.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-10 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-foreground">
              You haven&apos;t submitted to any challenges yet.
            </p>
            <p className="text-sm text-muted-foreground">
              Browse active challenges and ship your first entry.
            </p>
            <Link
              href="/challenges"
              className="inline-flex items-center gap-2 text-sm text-primary-ink hover:underline mt-2"
            >
              Browse Challenges <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {typedSubmissions.map((sub) => (
              <div
                key={sub.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-muted-foreground">
                    {sub.challenge?.status === "active" ? "Active" : "Past"} challenge
                  </div>
                  <div className="mt-1 font-semibold text-sm text-foreground truncate">
                    {sub.challenge?.title ?? "Unknown challenge"}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    Submitted {new Date(sub.submitted_at).toLocaleDateString("en-US", {
                      timeZone: SITE_TIME_ZONE,
                      month: "short", day: "numeric", year: "numeric",
                    })}
                  </div>
                </div>
                {sub.submission_url && (
                  <a
                    href={sub.submission_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 flex items-center gap-1.5 text-xs text-primary-ink hover:underline"
                  >
                    View <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </SectionWrapper>

      {/* ── Event History (paginated) ── */}
      <SectionWrapper title="Events attended &amp; registered" className="pt-12 pb-20">
        <EventHistoryClient
          initialRows={typedHistory}
          hasMoreInitially={hasMoreHistory}
          userId={user.id}
        />
      </SectionWrapper>
    </div>
  );
}
