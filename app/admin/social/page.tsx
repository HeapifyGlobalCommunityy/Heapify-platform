import { BackToAdmin, SetupNotice } from "@/app/admin/content-list";
import { SectionWrapper } from "@/components/site/ui";
import { requireRole } from "@/lib/auth/authorization";
import { getSocialLinks } from "@/lib/supabase/site-people";
import { SocialEditor } from "./SocialEditor";

export default async function AdminSocialPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  await requireRole(["core_team", "super_admin"]);
  const { edit } = await searchParams;
  const { items, editable } = await getSocialLinks();

  return (
    <SectionWrapper page title="Social links" description="Shown on the Social page, the home page, and in the footer." className="pb-20">
      <BackToAdmin />
      {editable ? <SocialEditor key={edit} openId={edit} links={items} /> : <SetupNotice />}
    </SectionWrapper>
  );
}
