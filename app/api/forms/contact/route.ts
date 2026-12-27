import { NextResponse } from "next/server";
import { z } from "zod";
import { passesCaptcha } from "@/lib/captcha/verify";
import { adminClient } from "@/lib/supabase/admin";

const ContactSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name is too long"),
  email: z.string().email("Must be a valid email").max(254, "Email is too long"),
  subject: z.string().min(1, "Subject is required").max(200, "Subject is too long"),
  message: z.string().min(1, "Message is required").max(5000, "Message is too long"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ContactSchema.parse(body);

    if (!(await passesCaptcha(body.captchaToken))) {
      return NextResponse.json(
        { success: false, error: "Captcha verification failed. Please try again." },
        { status: 403 }
      );
    }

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