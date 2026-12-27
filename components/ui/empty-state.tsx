import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  title = "Nothing here yet",
  description = "Try adjusting your search or filters.",
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "col-span-full flex min-h-[220px] flex-col items-center justify-center gap-5 rounded-xl border border-border bg-card p-8 text-center",
        className
      )}
    >
      <div className="space-y-2">
        <p className="font-display text-lg font-semibold tracking-tight">{title}</p>
        <p className="max-w-xs text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {actionLabel && onAction && (
        <Button variant="ghost" onClick={onAction} className="border border-border">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
