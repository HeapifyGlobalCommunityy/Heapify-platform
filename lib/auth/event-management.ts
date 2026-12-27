import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Which events a user may manage. Mirrors can_manage_chapter() in
 * supabase/migrations/015_fix_live_database.sql - keep the two in step.
 *
 * - core_team / super_admin: every chapter, plus global events
 * - chapter lead (chapters.lead_id) or chapter_admin: their own chapter
 */
export async function getEventManager(supabase: SupabaseClient, userId: string) {
  const [{ data: profile }, { data: ledChapters }] = await Promise.all([
    supabase.from("profiles").select("role, chapter_id").eq("id", userId).maybeSingle(),
    supabase.from("chapters").select("id").eq("lead_id", userId).order("created_at"),
  ]);

  const isCoreTeam = profile?.role === "core_team" || profile?.role === "super_admin";
  const chapterIds: string[] = (ledChapters ?? []).map((chapter) => chapter.id);
  if (profile?.role === "chapter_admin" && profile.chapter_id && !chapterIds.includes(profile.chapter_id)) {
    chapterIds.push(profile.chapter_id);
  }

  return {
    canCreate: isCoreTeam || chapterIds.length > 0,
    // New events go to the user's own chapter; core team without one creates global events.
    defaultChapterId: chapterIds[0] ?? null,
    canManage: (chapterId: string | null) =>
      isCoreTeam || (chapterId !== null && chapterIds.includes(chapterId)),
  };
}
