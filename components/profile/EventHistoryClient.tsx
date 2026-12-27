"use client";

// components/profile/EventHistoryClient.tsx
// Client component for paginated Event History inside the profile page.
// Uses the server action pattern: "Load more" fetches the next page via
// a server action so pagination never exposes user_id on the client.
// Starts with page 0 data passed from the server component as props.

import { SITE_TIME_ZONE } from "@/lib/dates";
import { useState, useTransition } from "react";
import Link from "next/link";
import { CalendarDays, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

// Status pill colours
const statusColour: Record<string, string> = {
  upcoming: "border-primary/30 bg-primary/10 text-primary-ink",
  ongoing: "border-amber-500/30 bg-amber-500/10 text-amber-700",
  completed: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700",
  cancelled: "border-red-500/30 bg-red-500/10 text-red-700",
};

export interface EventHistoryRow {
  id: string;
  status: string;
  registered_at: string;
  event: {
    id: string;
    slug: string;
    title: string;
    category: string;
    start_at: string;
    end_at?: string | null;
    status: string;
  } | null;
}

interface Props {
  initialRows: EventHistoryRow[];
  hasMoreInitially: boolean;
  userId: string;
}

// Server action import - pagination fetch
import { loadMoreEventHistory } from "@/lib/actions/profile";

export default function EventHistoryClient({ initialRows, hasMoreInitially, userId }: Props) {
  const [rows, setRows] = useState<EventHistoryRow[]>(initialRows);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(hasMoreInitially);
  const [isPending, startTransition] = useTransition();

  function loadMore() {
    const nextPage = page + 1;
    startTransition(async () => {
      const { rows: newRows, hasMore: moreAvailable } = await loadMoreEventHistory(userId, nextPage);
      setRows((prev) => [...prev, ...newRows]);
      setPage(nextPage);
      setHasMore(moreAvailable);
    });
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-10 text-center space-y-3">
        <p className="font-display text-lg font-semibold text-foreground">No events in your history.</p>
        <p className="text-sm text-muted-foreground">Events you register for will appear here.</p>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/events">
            Explore Events <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {rows.map((row) => {
        const ev = row.event;
        if (!ev) return null;
        let computedStatus = "upcoming";
        if (ev.status === "cancelled") {
          computedStatus = "cancelled";
        } else {
          const now = new Date();
          const start = new Date(ev.start_at);
          const end = ev.end_at ? new Date(ev.end_at) : start;
          
          if (now > end) computedStatus = "completed";
          else if (now >= start && now <= end) computedStatus = "ongoing";
          else computedStatus = "upcoming";
        }

        return (
          <div
            key={row.id}
            className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-4"
          >
            <div className="flex-1 min-w-0">
              <div className="text-xs text-muted-foreground">
                {ev.category}
              </div>
              <div className="mt-1 font-semibold text-sm text-foreground truncate">{ev.title}</div>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <CalendarDays className="h-3 w-3" />
                {new Date(ev.start_at).toLocaleDateString("en-US", {
                  timeZone: SITE_TIME_ZONE,
                  month: "short", day: "numeric", year: "numeric",
                })}
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span
                className={`rounded-md border px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                  statusColour[computedStatus] ?? statusColour.upcoming
                }`}
              >
                {computedStatus}
              </span>
              <Link
                href={`/events/${ev.slug}`}
                className="text-primary-ink hover:underline"
                aria-label={`View ${ev.title}`}
              >
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        );
      })}

      {hasMore && (
        <Button
          variant="ghost"
          className="w-full"
          onClick={loadMore}
          disabled={isPending}
        >
          {isPending ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading...</>
          ) : (
            "Load more"
          )}
        </Button>
      )}
    </div>
  );
}
