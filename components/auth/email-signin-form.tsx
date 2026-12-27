"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmailField, FormNotice, PasswordChecklist, PasswordField } from "@/components/auth/fields";
import { isStrongPassword, isValidEmail, safeNextPath } from "@/lib/validation";

type EmailSignInFormProps = {
  mode?: "login" | "signup";
  captchaToken: string | null;
  onCaptchaReset: () => void;
};

export function EmailSignInForm({
  mode = "login",
  captchaToken,
  onCaptchaReset,
}: EmailSignInFormProps) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const [emailInput, setEmail] = useState("");
  const email = emailInput.trim();
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo");

  const captchaMissing = process.env.NODE_ENV !== "development" && !!siteKey && !captchaToken;
  // The button stays locked until every field is acceptable. Existing members may
  // have older, shorter passwords, so strength is only checked when signing up.
  const locked =
    isLoading ||
    captchaMissing ||
    !isValidEmail(email) ||
    (!isForgotPassword &&
      (mode === "signup" ? fullName.trim().length < 2 || !isStrongPassword(password) : !password));

  const handleAuth = async (action: "login" | "signup") => {
    if (locked) return;
    setIsLoading(true);
    setError(null);
    setMessage(null);

    const supabase = createClient();

    if (!supabase) {
      setError("Supabase client is not configured.");
      setIsLoading(false);
      return;
    }

    try {
      // Perform Turnstile captcha verification if configured and token is provided
      if (process.env.NODE_ENV !== "development" && siteKey && captchaToken) {
        try {
          const captchaResponse = await fetch("/api/captcha", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ token: captchaToken }),
          });

          const captchaResult = (await captchaResponse.json()) as {
            success: boolean;
            message?: string;
          };

          if (!captchaResponse.ok || !captchaResult.success) {
            setError(captchaResult.message ?? "Captcha verification failed. Please try again.");
            onCaptchaReset();
            setIsLoading(false);
            return;
          }
        } catch (captchaErr) {
          console.warn("[EmailSignInForm] Captcha check failed:", captchaErr);
        }
      }

      if (isForgotPassword) {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${location.origin}/auth/callback?next=/reset-password`,
        });

        if (resetError) {
          setError(resetError.message);
          onCaptchaReset();
        } else {
          setMessage("Password reset link sent to your email.");
          onCaptchaReset();
        }
      } else if (action === "signup") {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${location.origin}/auth/callback`,
            data: {
              full_name: fullName.trim(),
            },
          },
        });

        if (signUpError) {
          console.error("Signup error (not shown to user):", signUpError.message);
          setError(signUpError.code === "weak_password"
            ? "Choose a stronger password. This one is too easy to guess."
            : "If this email isn't already registered, check your inbox to confirm your account.");
          onCaptchaReset();
        } else {
          setMessage("If this email isn't already registered, check your inbox to confirm your account.");
          onCaptchaReset();
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) {
          setError(signInError.code === "email_not_confirmed"
            ? "Confirm your email first. We sent you a link when you signed up."
            : "Invalid email or password.");
          onCaptchaReset();
        } else {
          window.location.href = safeNextPath(redirectTo);
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unexpected error has occurred");
      onCaptchaReset();
    } finally {
      setIsLoading(false);
    }
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    handleAuth(mode);
  };

  const switchForm = (forgot: boolean) => {
    setIsForgotPassword(forgot);
    setError(null);
    setMessage(null);
  };

  if (isForgotPassword) {
    return (
      <form className="grid gap-4" onSubmit={submit} noValidate>
        <FormNotice tone="error">{error}</FormNotice>
        <FormNotice tone="success">{message}</FormNotice>
        <EmailField value={emailInput} onChange={setEmail} disabled={isLoading} />
        <Button type="submit" disabled={locked} className="mt-2 w-full">
          {isLoading ? "Sending..." : "Send reset link"}
        </Button>
        <button
          type="button"
          onClick={() => switchForm(false)}
          className="text-sm text-muted-foreground underline hover:text-foreground"
        >
          Back to sign in
        </button>
      </form>
    );
  }

  return (
    <form className="grid gap-4" onSubmit={submit} noValidate>
      <FormNotice tone="error">{error}</FormNotice>
      <FormNotice tone="success">{message}</FormNotice>

      {mode === "signup" && (
        <div className="grid gap-2">
          <Label htmlFor="fullName">Full name</Label>
          <Input
            id="fullName"
            autoComplete="name"
            maxLength={80}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            disabled={isLoading}
            required
          />
        </div>
      )}

      <EmailField value={emailInput} onChange={setEmail} disabled={isLoading} />

      <PasswordField
        isNew={mode === "signup"}
        value={password}
        onChange={setPassword}
        disabled={isLoading}
        action={
          mode === "login" && (
            <button
              type="button"
              onClick={() => switchForm(true)}
              className="text-sm text-muted-foreground underline transition-colors hover:text-foreground"
            >
              Forgot password?
            </button>
          )
        }
      />
      {mode === "signup" && <PasswordChecklist value={password} />}

      <Button type="submit" disabled={locked} className="mt-2 w-full">
        {isLoading ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        {mode === "login" ? "Don't have an account? " : "Already have an account? "}
        <a href={mode === "login" ? "/signup" : "/login"} className="underline hover:text-foreground">
          {mode === "login" ? "Sign up" : "Sign in"}
        </a>
      </p>
    </form>
  );
}
