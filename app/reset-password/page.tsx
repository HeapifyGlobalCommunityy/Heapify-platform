"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { FormNotice, PasswordChecklist, PasswordField } from "@/components/auth/fields";
import { isStrongPassword } from "@/lib/validation";
import { HeapifyLogo } from "@/components/layout/logo";
import { AnimatedNetworkBackground } from "@/components/site/background";
import { motion } from "framer-motion";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const mismatch = confirmPassword !== "" && confirmPassword !== password;
  const locked = isLoading || !isStrongPassword(password) || confirmPassword !== password;

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (locked) return;
    setIsLoading(true);
    setError(null);

    const supabase = createClient();
    if (!supabase) {
      setError("Supabase client is not configured.");
      setIsLoading(false);
      return;
    }

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: password,
      });

      if (updateError) {
        setError(
          updateError.name === "AuthSessionMissingError"
            ? "This link has expired. Request a new one from the sign-in page."
            : updateError.message
        );
      } else {
        setSuccess(true);
        setTimeout(() => {
          router.push("/dashboard");
        }, 1500);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-screen flex-col items-center justify-center overflow-hidden px-6 py-24 bg-background">
      <AnimatedNetworkBackground />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 w-full max-w-[400px]"
      >
        <div className="flex flex-col items-center space-y-4 text-center mb-8">
          <HeapifyLogo className="h-12 w-12" />
          <div className="space-y-1">
            <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
              Reset Password
            </h1>
            <p className="text-sm text-muted-foreground">
              Enter your new password below.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-8 shadow-warm-lg">
          {success ? (
            <FormNotice tone="success">Password updated. Taking you to your dashboard...</FormNotice>
          ) : (
            <form onSubmit={handleResetPassword} className="grid gap-4" noValidate>
              <FormNotice tone="error">{error}</FormNotice>
              <PasswordField label="New password" isNew value={password} onChange={setPassword} disabled={isLoading} />
              <PasswordChecklist value={password} />
              <PasswordField
                id="confirmPassword"
                label="Confirm password"
                isNew
                value={confirmPassword}
                onChange={setConfirmPassword}
                disabled={isLoading}
                error={mismatch ? "The passwords do not match." : null}
              />
              <Button type="submit" disabled={locked} className="mt-2 w-full">
                {isLoading ? "Updating..." : "Update password"}
              </Button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
