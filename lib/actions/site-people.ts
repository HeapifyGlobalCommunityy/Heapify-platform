"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth/authorization";
import { PLATFORM_KEYS } from "@/lib/social-platforms";
import { adminClient } from "@/lib/supabase/admin";

type Table = "team_members" | "social_links";
export type SaveResult = { success: true } | { success: false; error: string };

const webUrl = z
  .string()
  .trim()
  .url("Enter a full link, starting with https://")
  .regex(/^https?:\/\//i, "Links must start with https://");

const memberSchema = z.object({
  display_name: z.string().trim().min(1, "Name is required.").max(80, "Name is too long."),
  role: z.string().trim().min(1, "Role is required.").max(80, "Role is too long."),
  section: z.string().trim().min(1, "Section is required.").max(40, "Section is too long."),
  bio: z.string().trim().max(400, "Keep the bio under 400 characters."),
  photo_url: webUrl.nullable(),
  links: z.array(z.object({ platform: z.enum(PLATFORM_KEYS), url: webUrl })).max(6, "Use up to 6 links."),
});

const socialSchema = z.object({
  platform: z.enum(PLATFORM_KEYS),
  url: webUrl,
  description: z.string().trim().max(200, "Keep the description under 200 characters."),
});

export type MemberInput = z.input<typeof memberSchema>;
export type SocialInput = z.input<typeof socialSchema>;

// Every write checks the role first, then uses the service-role client: the
// tables have no client write policy (migration 016).
async function getWriter() {
  await requireRole(["core_team", "super_admin"]);
  return adminClient;
}

function refresh() {
  // The footer shows social links on every page.
  revalidatePath("/", "layout");
}

const UNAVAILABLE: SaveResult = { success: false, error: "Admin service is unavailable." };

async function save(table: Table, id: string | null, values: Record<string, unknown>): Promise<SaveResult> {
  const db = await getWriter();
  if (!db) return UNAVAILABLE;

  if (id) {
    const { data, error } = await db.from(table).update(values).eq("id", id).select("id").maybeSingle();
    if (error || !data) {
      console.error(`[${table}] update error:`, error?.message ?? "row not found");
      return { success: false, error: "Could not save. Refresh the page and try again." };
    }
  } else {
    const { data: last } = await db
      .from(table)
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    const { error } = await db.from(table).insert({ ...values, sort_order: (last?.sort_order ?? 0) + 1 });
    if (error) {
      console.error(`[${table}] insert error:`, error.message);
      return { success: false, error: "Could not add this. Please try again." };
    }
  }

  refresh();
  return { success: true };
}

export async function saveTeamMember(id: string | null, input: MemberInput): Promise<SaveResult> {
  const parsed = memberSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  return save("team_members", id, parsed.data);
}

export async function saveSocialLink(id: string | null, input: SocialInput): Promise<SaveResult> {
  const parsed = socialSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  return save("social_links", id, parsed.data);
}

async function remove(table: Table, id: string): Promise<SaveResult> {
  const db = await getWriter();
  if (!db) return UNAVAILABLE;
  const { error } = await db.from(table).delete().eq("id", id);
  if (error) {
    console.error(`[${table}] delete error:`, error.message);
    return { success: false, error: "Could not remove this. Please try again." };
  }
  refresh();
  return { success: true };
}

export async function removeTeamMember(id: string) {
  return remove("team_members", id);
}

export async function removeSocialLink(id: string) {
  return remove("social_links", id);
}

/** Swaps the positions of two rows. */
async function swap(table: Table, firstId: string, secondId: string): Promise<SaveResult> {
  const db = await getWriter();
  if (!db) return UNAVAILABLE;

  const { data: rows } = await db.from(table).select("id, sort_order").order("sort_order").order("id");
  const ids = (rows ?? []).map((row) => row.id as string);
  const first = ids.indexOf(firstId);
  const second = ids.indexOf(secondId);
  if (!rows || first < 0 || second < 0) {
    return { success: false, error: "The list has changed. Refresh the page and try again." };
  }

  [ids[first], ids[second]] = [ids[second], ids[first]];
  // Renumber from 1 so rows that share a position still end up in order.
  const current = new Map(rows.map((row) => [row.id, row.sort_order]));
  const results = await Promise.all(
    ids.flatMap((id, index) =>
      current.get(id) === index + 1 ? [] : [db.from(table).update({ sort_order: index + 1 }).eq("id", id)]
    )
  );
  if (results.some((result) => result.error)) {
    return { success: false, error: "Could not change the order. Please try again." };
  }
  refresh();
  return { success: true };
}

export async function swapTeamMembers(firstId: string, secondId: string) {
  return swap("team_members", firstId, secondId);
}

export async function swapSocialLinks(firstId: string, secondId: string) {
  return swap("social_links", firstId, secondId);
}
