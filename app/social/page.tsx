import { ArrowUpRight } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/site/motion";
import { EditLink } from "@/components/site/edit-link";
import { SocialIcon } from "@/components/site/social-icon";
import { SectionWrapper } from "@/components/site/ui";
import { isSiteAdmin } from "@/lib/auth/authorization";
import { platformLabel } from "@/lib/social-platforms";
import { getSocialLinks } from "@/lib/supabase/site-people";

const iconColors: Record<string, string> = {
  whatsapp: "text-emerald-600",
  instagram: "text-pink-600",
  linkedin: "text-blue-600",
  youtube: "text-red-600",
  discord: "text-indigo-600",
  telegram: "text-sky-600",
};

export default async function SocialHubPage() {
  const [{ items: links }, admin] = await Promise.all([getSocialLinks(), isSiteAdmin()]);

  return (
    <SectionWrapper
      page
      title="Find us online"
      description="Event reminders, recaps, and conversations with other builders. Join wherever you already spend time."
      className="pb-24"
    >
      <Stagger className="grid gap-5 sm:grid-cols-2">
        {links.map((link) => (
          <StaggerItem key={link.id} className="relative">
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full flex-col rounded-xl border border-border bg-card p-7 transition-colors duration-300 hover:border-foreground/40 sm:p-8"
            >
              <span className="flex items-center justify-between">
                <SocialIcon platform={link.platform} className={`h-7 w-7 ${iconColors[link.platform] ?? "text-foreground"}`} />
                <ArrowUpRight className="h-5 w-5 text-primary-ink transition-transform duration-300 ease-brand group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
              <h2 className="mt-8 font-display text-3xl font-medium tracking-tight text-foreground">
                {platformLabel(link.platform)}
              </h2>
              <p className={`mt-2 text-base leading-7 text-muted-foreground ${admin ? "pr-12" : ""}`}>{link.description}</p>
            </a>
            {admin && (
              <EditLink
                href={`/admin/social?edit=${encodeURIComponent(link.id)}`}
                name={platformLabel(link.platform)}
                className="absolute bottom-5 right-5"
              />
            )}
          </StaggerItem>
        ))}
      </Stagger>
    </SectionWrapper>
  );
}
