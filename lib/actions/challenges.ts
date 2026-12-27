// lib/actions/challenges.ts
// Server action for challenge submissions.
// Writes go through the submit_challenge_entry() database function, which takes
// the user from the session. Direct table writes are revoked (migration 012).

"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export type SubmitChallengeResult =
  | { success: true }
  | { success: false; error: string };

export async function submitChallengeEntry(
  challengeId: string,
  submissionUrl: string
): Promise<SubmitChallengeResult> {
  // 1. Get server-side session - never trust any client-supplied identity
  const supabase = await createClient();
  if (!supabase) {
    return { success: false, error: "Service unavailable. Please try again later." };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    // Redirect rather than return error - this is a hard auth boundary
    redirect("/login?next=/challenges");
  }

  // 2. Basic server-side validation
  if (!submissionUrl.trim()) {
    return { success: false, error: "Submission URL cannot be empty." };
  }

  try {
    new URL(submissionUrl); // throws if invalid URL
  } catch {
    return { success: false, error: "Please enter a valid URL (e.g. https://github.com/...)." };
  }

  if (!challengeId) {
    return { success: false, error: "Invalid challenge." };
  }

  // 3. Submit - the database derives the user from the session
  const { data, error: submitError } = await supabase.rpc("submit_challenge_entry", {
    p_challenge_id: challengeId,
    p_url: submissionUrl.trim(),
  });

  if (submitError) {
    console.error("[submitChallengeEntry] rpc error:", submitError.message);
    if (submitError.message.includes("closed")) {
      return { success: false, error: "Submissions are closed for this challenge." };
    }
    if (submitError.message.includes("must start with http")) {
      return { success: false, error: "The link must start with http:// or https://." };
    }
    return { success: false, error: "Failed to submit. Please try again." };
  }

  if (data?.changed === false) {
    return { success: false, error: "Your entry was already approved, so it can't be changed." };
  }

  return { success: true };
}
