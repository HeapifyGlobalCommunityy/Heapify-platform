import { createClient } from "@/lib/supabase/server";
import { adminClient } from "@/lib/supabase/admin";

/**
 * Seats taken for an event. Row level security only shows members their own
 * registration, so the count uses the service-role client. Server-side only.
 */
export async function countTakenSeats(eventId: string) {
  const client = adminClient ?? (await createClient());
  return client
    .from("event_registrations")
    .select("id", { count: "exact", head: true })
    .eq("event_id", eventId)
    .in("status", ["registered", "attended"]);
}
