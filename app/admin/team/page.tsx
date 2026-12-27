import { BackToAdmin, SetupNotice } from "@/app/admin/content-list";
import { SectionWrapper } from "@/components/site/ui";
import { requireRole } from "@/lib/auth/authorization";
import { getTeam, groupBySection } from "@/lib/supabase/site-people";
import { TeamEditor } from "./TeamEditor";

export default async function AdminTeamPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  await requireRole(["core_team", "super_admin"]);
  const { edit } = await searchParams;
  const { items, editable } = await getTeam();

  return (
    <SectionWrapper page title="Team" description="Changes appear on the public Team page as soon as you save." className="pb-20">
      <BackToAdmin />
      {editable ? <TeamEditor key={edit} openId={edit} sections={groupBySection(items)} /> : <SetupNotice />}
    </SectionWrapper>
  );
}
