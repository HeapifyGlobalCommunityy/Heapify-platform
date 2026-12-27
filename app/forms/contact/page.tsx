"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { TurnstileWidget } from "@/components/captcha/turnstile-widget";
import { CTAComponent, SectionWrapper } from "@/components/site/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const captchaEnabled = !!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export default function Page() {
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaKey, setCaptchaKey] = useState(0);
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [isLoading, setIsLoading] = useState(false);

  const [status, setStatus] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    setIsLoading(true);
    setStatus(null);

    try {
      const res = await fetch("/api/forms/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...form, captchaToken }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Submission failed");
      }

      setStatus({
        ok: true,
        message: data.message,
      });

      setForm({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (err) {
      setStatus({
        ok: false,
        message:
          err instanceof Error
            ? err.message
            : "Something went wrong.",
      });
    } finally {
      setIsLoading(false);
      // Each captcha answer works once, so ask for a new one
      setCaptchaToken(null);
      setCaptchaKey((key) => key + 1);
    }
  };

  return (
    <>
      <SectionWrapper page
        title="Get in touch"
        description="Questions, ideas, or a partnership in mind? Send a message and we will get back to you."
      >
        <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="grid gap-6">
            {status && (
              <div
                className={
                  status.ok
                    ? "rounded-md bg-green-500/10 p-3 text-sm text-green-600"
                    : "rounded-md bg-red-500/10 p-3 text-sm text-red-600"
                }
              >
                {status.message}
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>

                <Input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your Name"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>

                <Input
                  id="email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="subject">Subject</Label>

              <Input
                id="subject"
                name="subject"
                value={form.subject}
                onChange={handleChange}
                placeholder="Subject"
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="message">Message</Label>

              <textarea
                id="message"
                name="message"
                rows={6}
                value={form.message}
                onChange={handleChange}
                placeholder="Write your message..."
                required
                className="flex min-h-[120px] w-full rounded-lg border border-foreground/25 bg-card px-3.5 py-2.5 text-base transition-colors placeholder:text-muted-foreground focus-visible:border-primary-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-ink"
              />
            </div>

            {captchaEnabled && <TurnstileWidget key={captchaKey} action="contact" onTokenChange={setCaptchaToken} />}

            <div className="flex items-center justify-between gap-4">
              <Button
                type="submit"
                disabled={isLoading || (captchaEnabled && !captchaToken)}
                className="w-full sm:w-auto"
              >
                {isLoading ? "Sending..." : "Send Message"}
              </Button>

              <p className="text-sm text-muted-foreground">
                We typically respond within 24-48 hours.
              </p>
            </div>
          </form>
        </div>
      </SectionWrapper>

      <CTAComponent
        title="Want to get more involved?"
        description="Explore sponsorship opportunities or become part of the Heapify community."
        actions={[
          {
            label: "Become a sponsor",
            href: "/sponsor",
          },
          {
            label: "Join the community",
            href: "/forms",
            variant: "ghost",
          },
        ]}
      />
    </>
  );
}