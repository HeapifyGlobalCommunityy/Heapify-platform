import { getEventManager } from "@/lib/auth/event-management";
import { adminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { SectionWrapper } from "@/components/site/ui";
import { EditEventForm } from "@/components/chapter/edit-event-form";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function EditEventPage({ params }: PageProps) {
  const { slug } = await params;
  
  const supabase = await createClient();
  
  if (!supabase) {
    redirect("/");
  }

  // 1. Authenticate user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  // 2. Fetch target event by slug. meeting_url is only readable with the
  //    service role; nothing is shown until the check in step 3 passes.
  const { data: event, error: eventError } = await (adminClient ?? supabase)
    .from("events")
    .select("id, title, description, banner_url, start_at, end_at, is_virtual, meeting_url, location, capacity, slug, chapter_id")
    .eq("slug", slug)
    .maybeSingle();

  if (eventError || !event) {
    redirect("/chapter");
  }

  // 3. Verify the user manages this event's chapter
  const manager = await getEventManager(supabase, user.id);
  if (!manager.canManage(event.chapter_id)) {
    redirect("/chapter");
  }

  return (
    <div className="min-h-screen bg-background">
      <SectionWrapper page 
        title="Edit Event" 
        description={`Update details for ${event.title}`}
        className="pb-12"
      >
        <div className="max-w-2xl mx-auto">
          <EditEventForm event={event} />
        </div>
      </SectionWrapper>
    </div>
  );
}
