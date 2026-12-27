import { NextResponse } from "next/server";
import { z } from "zod";
import { adminClient } from "@/lib/supabase/admin";

const ContactSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Must be a valid email"),
  subject: z.string().min(1, "Subject is required"),
  message: z.string().min(1, "Message is required"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ContactSchema.parse(body);

   const supabase = adminClient;

    if (!supabase) {
      return NextResponse.json(
        {
          success: false,
          error: "Supabase is not configured.",
        },
        { status: 500 }
      );
    }

    const { error } = await supabase.from("form_submissions").insert({
      form_type: "contact",
      submitted_by: null,
      payload: {
        name: parsed.name,
        email: parsed.email,
        subject: parsed.subject,
        message: parsed.message,
      },
      status: "pending",
    });

    if (error) {
      console.error("[contact] insert error:", error.message);
      return NextResponse.json(
        {
          success: false,
          error: "Your message could not be sent. Please try again.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Message submitted successfully.",
      },
      { status: 200 }
    );
  } catch (err) {
    console.error(err);

    if (err instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: err.errors.map((e) => e.message),
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: "Internal Server Error",
      },
      { status: 500 }
    );
  }
}