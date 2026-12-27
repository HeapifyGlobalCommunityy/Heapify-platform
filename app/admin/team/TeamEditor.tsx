"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { CurrentValue, ErrorMessage, RowActions, SavedMessage, useOpenedForm, useSave } from "@/app/admin/content-list";
import { SocialIcon } from "@/components/site/social-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SafeImage } from "@/components/ui/safe-image";
import { removeTeamMember, saveTeamMember, swapTeamMembers, type MemberInput } from "@/lib/actions/site-people";
import { PLATFORM_KEYS, SOCIAL_PLATFORMS, type SocialPlatform } from "@/lib/social-platforms";
import { STORAGE_BUCKETS, uploadPublicImage } from "@/lib/storage/client";
import type { TeamMember } from "@/lib/supabase/site-people";

const field =
  "w-full rounded-lg border border-foreground/25 bg-card px-3.5 text-base focus-visible:border-primary-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-ink";

export function TeamEditor({
  sections,
  openId,
}: {
  sections: Array<{ title: string; members: TeamMember[] }>;
  /** Member to open for editing straight away, from the pencil on the public page. */
  openId?: string;
}) {
  // A member id, "new", or null when nothing is open
  const [editing, setEditing] = useState<string | null>(openId ?? null);
  const [saved, setSaved] = useState<string | null>(null);
  const { pending, error, run } = useSave();
  const sectionNames = sections.map((section) => section.title);

  const open = (id: string) => {
    setSaved(null);
    setEditing(id);
  };
  const close = (message?: string) => {
    setSaved(message ?? null);
    setEditing(null);
  };

  return (
    <div className="mt-6 space-y-10">
      {editing === "new" ? (
        <MemberForm sectionNames={sectionNames} onClose={close} />
      ) : (
        <Button onClick={() => open("new")}>
          <Plus className="h-4 w-4" />
          Add person
        </Button>
      )}

      <ErrorMessage>{error}</ErrorMessage>
      <SavedMessage href="/team">{saved}</SavedMessage>

      {sections.map((section) => (
        <section key={section.title}>
          <h2 className="font-display text-display-sm font-medium text-foreground">{section.title}</h2>
          <ul className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
            {section.members.map((member, i) => {
              const previous = section.members[i - 1];
              const next = section.members[i + 1];
              return (
                <li key={member.id} className="p-4 sm:px-5">
                  {editing === member.id ? (
                    <MemberForm member={member} sectionNames={sectionNames} onClose={close} />
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-base font-semibold text-foreground">{member.name}</p>
                        <p className="mt-0.5 flex items-center gap-2 text-sm text-muted-foreground">
                          {member.role}
                          {member.links.map((link) => (
                            <SocialIcon key={link.url} platform={link.platform} className="h-4 w-4" />
                          ))}
                        </p>
                      </div>
                      <RowActions
                        name={member.name}
                        disabled={pending}
                        onUp={previous && (() => run(() => swapTeamMembers(member.id, previous.id)))}
                        onDown={next && (() => run(() => swapTeamMembers(member.id, next.id)))}
                        onEdit={() => open(member.id)}
                        onRemove={() => run(() => removeTeamMember(member.id))}
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

function MemberForm({
  member,
  sectionNames,
  onClose,
}: {
  member?: TeamMember;
  sectionNames: string[];
  onClose: (message?: string) => void;
}) {
  const [initial] = useState<MemberInput>({
    display_name: member?.name ?? "",
    role: member?.role ?? "",
    section: member?.section ?? "",
    bio: member?.bio ?? "",
    photo_url: member?.photoUrl ?? null,
    links: (member?.links as MemberInput["links"]) ?? [{ platform: "linkedin", url: "" }],
  });
  const [values, setValues] = useState(initial);
  const unchanged = JSON.stringify(values) === JSON.stringify(initial);
  const formRef = useOpenedForm();
  const [uploading, setUploading] = useState(false);
  const { pending, error, setError, run } = useSave();
  const id = member?.id ?? "new";

  const update = (changes: Partial<MemberInput>) => setValues((current) => ({ ...current, ...changes }));
  const updateLink = (index: number, changes: Partial<MemberInput["links"][number]>) =>
    update({ links: values.links.map((link, i) => (i === index ? { ...link, ...changes } : link)) });

  async function upload(file: File | undefined) {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      update({ photo_url: await uploadPublicImage(STORAGE_BUCKETS.avatars, file) });
    } catch (err) {
      setError(err instanceof Error ? err.message : "The photo could not be uploaded.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form
      ref={formRef}
      className="space-y-5 rounded-xl border border-border bg-card p-5 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        const links = values.links.filter((link) => link.url.trim());
        run(() => saveTeamMember(member?.id ?? null, { ...values, links }), () =>
          onClose(member ? `${values.display_name} updated.` : `${values.display_name} added.`)
        );
      }}
    >
      <h3 className="font-display text-xl font-medium text-foreground">{member ? `Edit ${member.name}` : "Add person"}</h3>
      <div className="grid gap-5 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-name`}>Name</Label>
          <Input id={`${id}-name`} required maxLength={80} value={values.display_name} onChange={(e) => update({ display_name: e.target.value })} />
          <CurrentValue saved={member?.name} value={values.display_name} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-role`}>Role</Label>
          <Input id={`${id}-role`} required maxLength={80} placeholder="Tech Lead" value={values.role} onChange={(e) => update({ role: e.target.value })} />
          <CurrentValue saved={member?.role} value={values.role} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-section`}>Section</Label>
          <Input id={`${id}-section`} required maxLength={40} list={`${id}-sections`} placeholder="Pick one or type a new one" value={values.section} onChange={(e) => update({ section: e.target.value })} />
          <CurrentValue saved={member?.section} value={values.section} />
          <datalist id={`${id}-sections`}>
            {sectionNames.map((name) => <option key={name} value={name} />)}
          </datalist>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${id}-bio`}>Short bio</Label>
        <textarea id={`${id}-bio`} rows={3} maxLength={400} className={`${field} py-2.5`} value={values.bio} onChange={(e) => update({ bio: e.target.value })} />
        <CurrentValue saved={member?.bio} value={values.bio} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${id}-photo`}>Photo (optional, up to 5 MB)</Label>
        <div className="flex flex-wrap items-center gap-4">
          {values.photo_url && (
            <>
              <SafeImage src={values.photo_url} alt="Current photo" className="h-14 w-14 rounded-lg object-cover" />
              <Button type="button" variant="ghost" size="sm" onClick={() => update({ photo_url: null })}>Remove photo</Button>
            </>
          )}
          <input id={`${id}-photo`} type="file" accept="image/png,image/jpeg,image/webp" disabled={uploading} onChange={(e) => upload(e.target.files?.[0])} className="max-w-full text-sm" />
          {uploading && <span className="text-sm text-muted-foreground">Uploading...</span>}
        </div>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Links</legend>
        {values.links.map((link, i) => (
          <div key={i} className="flex flex-wrap gap-2 sm:flex-nowrap">
            <select aria-label={`Link ${i + 1} platform`} className={`${field} h-11 sm:w-44`} value={link.platform} onChange={(e) => updateLink(i, { platform: e.target.value as SocialPlatform })}>
              {PLATFORM_KEYS.map((key) => <option key={key} value={key}>{SOCIAL_PLATFORMS[key]}</option>)}
            </select>
            <Input type="url" aria-label={`Link ${i + 1} address`} placeholder="https://" value={link.url} onChange={(e) => updateLink(i, { url: e.target.value })} className="min-w-0 flex-1" />
            <Button type="button" variant="ghost" size="icon" className="h-11 w-11 shrink-0" aria-label={`Remove link ${i + 1}`} onClick={() => update({ links: values.links.filter((_, n) => n !== i) })}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        ))}
        {values.links.length < 6 && (
          <Button type="button" variant="ghost" size="sm" onClick={() => update({ links: [...values.links, { platform: "github", url: "" }] })}>
            <Plus className="h-4 w-4" />
            Add link
          </Button>
        )}
      </fieldset>

      <ErrorMessage>{error}</ErrorMessage>

      <div className="flex gap-3">
        <Button type="submit" disabled={pending || uploading || unchanged}>{pending ? "Saving..." : member ? "Update" : "Add person"}</Button>
        <Button type="button" variant="ghost" disabled={pending} onClick={() => onClose()}>Cancel</Button>
      </div>
    </form>
  );
}
