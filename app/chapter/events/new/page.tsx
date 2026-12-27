import { getEventManager } from "@/lib/auth/event-management";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { SectionWrapper } from "@/components/site/ui";
import { CreateEventForm } from "@/components/chapter/create-event-form";

export default async function NewEventPage() {
  const supabase = await createClient();
  
  if (!supabase) {
    redirect("/");
  }

  // 1. Authenticate user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  // 2. Only chapter staff and the core team may create events
  const manager = await getEventManager(supabase, user.id);
  if (!manager.canCreate) {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-background">
      <SectionWrapper page 
        title="Create New Event" 
        description="Schedule a new community event, workshop, or hackathon directly into the database."
        className="pb-12"
      >
        <div className="max-w-2xl mx-auto">
          <CreateEventForm />
        </div>
      </SectionWrapper>
    </div>
  );
}
