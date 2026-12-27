import Link from "next/link";
import { Pencil } from "lucide-react";
import { cn } from "@/lib/utils";

/** Pencil shown to admins on public pages. Opens the matching editor with the current details filled in. */
export function EditLink({ href, name, className }: { href: string; name: string; className?: string }) {
  return (
    <Link
      href={href}
      aria-label={`Edit ${name}`}
      title={`Edit ${name}`}
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-foreground/20 bg-card text-foreground transition-colors duration-200 hover:border-primary-ink hover:text-primary-ink",
        className
      )}
    >
      <Pencil className="h-4 w-4" />
    </Link>
  );
}
