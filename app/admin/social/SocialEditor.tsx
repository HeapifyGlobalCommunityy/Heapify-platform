"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { ErrorMessage, RowActions, useSave } from "@/app/admin/content-list";
import { SocialIcon } from "@/components/site/social-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { removeSocialLink, saveSocialLink, swapSocialLinks, type SocialInput } from "@/lib/actions/site-people";
import { PLATFORM_KEYS, SOCIAL_PLATFORMS, platformLabel, type SocialPlatform } from "@/lib/social-platforms";
import type { SocialLink } from "@/lib/supabase/site-people";

export function SocialEditor({ links }: { links: SocialLink[] }) {
  const [editing, setEditing] = useState<string | null>(null);
  const { pending, error, run } = useSave();

  return (
    <div className="mt-6 space-y-6">
      {editing === "new" ? (
        <SocialForm onClose={() => setEditing(null)} />
      ) : (
        <Button onClick={() => setEditing("new")}>
          <Plus className="h-4 w-4" />
          Add link
        </Button>
      )}

      <ErrorMessage>{error}</ErrorMessage>

      <ul className="divide-y divide-border rounded-xl border border-border bg-card">
        {links.map((link, i) => {
          const previous = links[i - 1];
          const next = links[i + 1];
          const name = platformLabel(link.platform);
          return (
            <li key={link.id} className="p-4 sm:px-5">
              {editing === link.id ? (
                <SocialForm link={link} onClose={() => setEditing(null)} />
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-4">
                    <SocialIcon platform={link.platform} className="h-5 w-5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-base font-semibold text-foreground">{name}</p>
                      <p className="mt-0.5 break-all text-sm text-muted-foreground">{link.url}</p>
                    </div>
                  </div>
                  <RowActions
                    name={name}
                    disabled={pending}
                    onUp={previous && (() => run(() => swapSocialLinks(link.id, previous.id)))}
                    onDown={next && (() => run(() => swapSocialLinks(link.id, next.id)))}
                    onEdit={() => setEditing(link.id)}
                    onRemove={() => run(() => removeSocialLink(link.id))}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SocialForm({ link, onClose }: { link?: SocialLink; onClose: () => void }) {
  const [values, setValues] = useState<SocialInput>({
    platform: (link?.platform as SocialPlatform) ?? "instagram",
    url: link?.url ?? "",
    description: link?.description ?? "",
  });
  const { pending, error, run } = useSave();
  const id = link?.id ?? "new";

  return (
    <form
      className="space-y-5 rounded-xl border border-border bg-card p-5 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        run(() => saveSocialLink(link?.id ?? null, values), onClose);
      }}
    >
      <div className="grid gap-5 sm:grid-cols-[12rem_1fr]">
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-platform`}>Platform</Label>
          <select
            id={`${id}-platform`}
            className="h-11 w-full rounded-lg border border-foreground/25 bg-card px-3.5 text-base focus-visible:border-primary-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-ink"
            value={values.platform}
            onChange={(e) => setValues({ ...values, platform: e.target.value as SocialPlatform })}
          >
            {PLATFORM_KEYS.map((key) => <option key={key} value={key}>{SOCIAL_PLATFORMS[key]}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-url`}>Link</Label>
          <Input id={`${id}-url`} type="url" required placeholder="https://" value={values.url} onChange={(e) => setValues({ ...values, url: e.target.value })} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-description`}>Description on the Social page</Label>
        <Input id={`${id}-description`} maxLength={200} value={values.description} onChange={(e) => setValues({ ...values, description: e.target.value })} />
      </div>

      <ErrorMessage>{error}</ErrorMessage>

      <div className="flex gap-3">
        <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Save"}</Button>
        <Button type="button" variant="ghost" disabled={pending} onClick={onClose}>Cancel</Button>
      </div>
    </form>
  );
}
