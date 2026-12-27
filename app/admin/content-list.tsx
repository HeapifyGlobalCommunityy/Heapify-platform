"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowUp, Pencil, Trash2 } from "lucide-react";
import type { SaveResult } from "@/lib/actions/site-people";

/** Runs a save action, keeps its error, and reloads the page data on success. */
export function useSave() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(action: () => Promise<SaveResult>, onSuccess?: () => void) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (!result.success) {
          setError(result.error);
          return;
        }
        onSuccess?.();
        router.refresh();
      } catch {
        setError("Something went wrong. Check your connection and try again.");
      }
    });
  }

  return { pending, error, setError, run };
}

export function BackToAdmin() {
  return (
    <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
      <ArrowLeft className="h-4 w-4" />
      Back to admin
    </Link>
  );
}

export function SetupNotice() {
  return (
    <p className="mt-6 rounded-xl border border-primary/40 bg-primary/10 p-5 text-base leading-7 text-foreground">
      Editing is not set up yet. Run <code className="font-mono text-sm">supabase/migrations/016_team_and_social_links.sql</code> in
      the Supabase SQL Editor, then refresh this page. Until then the site shows its built-in content.
    </p>
  );
}

export function ErrorMessage({ children }: { children: string | null }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700">
      {children}
    </p>
  );
}

const iconButton =
  "flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30";

export function RowActions({
  name,
  disabled,
  onUp,
  onDown,
  onEdit,
  onRemove,
}: {
  name: string;
  disabled: boolean;
  onUp?: () => void;
  onDown?: () => void;
  onEdit: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex shrink-0 items-center">
      <button type="button" className={iconButton} disabled={disabled || !onUp} onClick={onUp} aria-label={`Move ${name} up`} title="Move up">
        <ArrowUp className="h-4 w-4" />
      </button>
      <button type="button" className={iconButton} disabled={disabled || !onDown} onClick={onDown} aria-label={`Move ${name} down`} title="Move down">
        <ArrowDown className="h-4 w-4" />
      </button>
      <button type="button" className={iconButton} disabled={disabled} onClick={onEdit} aria-label={`Edit ${name}`} title="Edit">
        <Pencil className="h-4 w-4" />
      </button>
      <button
        type="button"
        className={`${iconButton} hover:text-red-600`}
        disabled={disabled}
        onClick={() => window.confirm(`Remove ${name}? This cannot be undone.`) && onRemove()}
        aria-label={`Remove ${name}`}
        title="Remove"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
