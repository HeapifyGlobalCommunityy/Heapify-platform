import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { socialChannels, teamSections } from "@/lib/site-content";

export type TeamMember = {
  id: string;
  name: string;
  role: string;
  section: string;
  bio: string;
  photoUrl: string | null;
  links: Array<{ platform: string; url: string }>;
};

export type SocialLink = { id: string; platform: string; url: string; description: string };

type Loaded<T> = {
  items: T[];
  /** False when the tables from migration 016 are missing and built-in content is shown. */
  editable: boolean;
};

/** Team members in display order. Falls back to lib/site-content.ts if the database can't be read. */
export const getTeam = cache(async (): Promise<Loaded<TeamMember>> => {
  const supabase = await createClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("team_members")
      .select("id, display_name, role, section, bio, photo_url, links")
      .order("sort_order")
      .order("id");
    if (!error && data) {
      return {
        editable: true,
        items: data.map((row) => ({
          id: row.id,
          name: row.display_name,
          role: row.role,
          section: row.section,
          bio: row.bio ?? "",
          photoUrl: row.photo_url,
          links: row.links ?? [],
        })),
      };
    }
    console.error("[getTeam] using built-in team:", error?.message);
  }

  return {
    editable: false,
    items: teamSections.flatMap((section) =>
      section.members.map((member) => ({ ...member, id: member.name, section: section.title, photoUrl: null }))
    ),
  };
});

export const getSocialLinks = cache(async (): Promise<Loaded<SocialLink>> => {
  const supabase = await createClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("social_links")
      .select("id, platform, url, description")
      .order("sort_order")
      .order("id");
    if (!error && data) {
      return { editable: true, items: data.map((row) => ({ ...row, description: row.description ?? "" })) };
    }
    console.error("[getSocialLinks] using built-in links:", error?.message);
  }

  return { editable: false, items: socialChannels.map((link) => ({ ...link, id: link.platform })) };
});

/** Groups members by section, keeping the order in which sections first appear. */
export function groupBySection(members: TeamMember[]) {
  const sections = new Map<string, TeamMember[]>();
  for (const member of members) {
    sections.set(member.section, [...(sections.get(member.section) ?? []), member]);
  }
  return Array.from(sections, ([title, items]) => ({ title, members: items }));
}
