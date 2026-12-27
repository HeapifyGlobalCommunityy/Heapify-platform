"use client";

// app/forms/[type]/DynamicForm.tsx
// Config-driven form client component.
// - Renders fields from the config (text, email, number, textarea, select, multi_select).
// - Client-side required field highlighting (independent of server validation).
// - submit button disabled while in-flight to prevent duplicate submissions.
// - Shows a success confirmation or an error banner based on server action result.

import { useState, useTransition } from "react";
import { TurnstileWidget } from "@/components/captcha/turnstile-widget";
import { submitForm } from "@/lib/actions/forms";
import type { FieldOption, FormConfig } from "./page";
import { Button } from "@/components/ui/button";
import { CheckCircle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const captchaEnabled = !!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

interface Props {
  formType: string;
  config: FormConfig;
}

export default function DynamicForm({ formType, config }: Props) {
  const [isPending, startTransition] = useTransition();
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaKey, setCaptchaKey] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [values, setValues] = useState<Record<string, string | string[]>>(() => {
    const init: Record<string, string | string[]> = {};
    for (const field of config.fields) {
      init[field.name] = field.type === "multi_select" ? [] : "";
    }
    return init;
  });

  function handleChange(name: string, value: string, selectedLabel?: string, labelField?: string) {
    setValues((prev) => ({
      ...prev,
      [name]: value,
      ...(selectedLabel && labelField ? { [labelField]: selectedLabel } : {}),
    }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function optionValue(option: FieldOption): string {
    return typeof option === "string" ? option.toLowerCase().replace(/\s+/g, "_") : option.value;
  }

  function optionLabel(option: FieldOption): string {
    return typeof option === "string" ? option : option.label;
  }

  function handleMultiChange(name: string, option: string) {
    setValues((prev) => {
      const current = (prev[name] as string[]) ?? [];
      const updated = current.includes(option)
        ? current.filter((v) => v !== option)
        : [...current, option];
      return { ...prev, [name]: updated };
    });
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setGlobalError(null);
    setFieldErrors({});

    startTransition(async () => {
      const result = await submitForm(formType, values as Record<string, unknown>, captchaToken);
      if (result.success) {
        setSubmitted(true);
      } else {
        setGlobalError(result.error);
        // Each captcha answer works once, so ask for a new one
        setCaptchaToken(null);
        setCaptchaKey((key) => key + 1);
        if ("fieldErrors" in result && result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
      }
    });
  }

  // ── Success confirmation ──────────────────────────────────────────────────
  if (submitted) {
    return (
      <div className="rounded-xl border border-primary/30 bg-primary/5 p-10 text-center space-y-4 animate-fade-in">
        <CheckCircle className="mx-auto h-10 w-10 text-primary-ink" />
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Submission Received
        </h2>
        <p className="text-sm text-muted-foreground leading-7 max-w-md mx-auto">
          Your <span className="text-foreground font-medium capitalize">{formType.replace(/_/g, " ")}</span> submission
          is currently pending review. We will reach out to you shortly - keep
          an eye on your inbox.
        </p>
      </div>
    );
  }

  // ── Form ──────────────────────────────────────────────────────────────────
  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-7">
      {/* Global error banner */}
      {globalError && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{globalError}</span>
        </div>
      )}

      {config.fields.map((field) => {
        const error = fieldErrors[field.name];
        const baseInputClass = cn(
          "w-full rounded-xl border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors",
          "focus:ring-2 focus:ring-primary/40",
          error ? "border-red-500/60" : "border-border focus:border-primary/60"
        );

        return (
          <div key={field.name} className="space-y-2">
            <label
              htmlFor={field.name}
              className="text-sm font-medium text-foreground"
            >
              {field.label}
              {field.required && (
                <span className="ml-1 text-primary-ink" aria-hidden>*</span>
              )}
            </label>

            {/* text / email / number */}
            {(field.type === "text" ||
              field.type === "email" ||
              field.type === "number") && (
              <input
                id={field.name}
                type={field.type}
                name={field.name}
                value={values[field.name] as string}
                onChange={(e) => {
                  const selected = field.options?.find(
                    (option) => optionValue(option) === e.target.value
                  );
                  handleChange(
                    field.name,
                    e.target.value,
                    selected ? optionLabel(selected) : undefined,
                    field.submitLabelAs
                  );
                }}
                placeholder={field.placeholder}
                required={field.required}
                className={baseInputClass}
              />
            )}

            {/* textarea */}
            {field.type === "textarea" && (
              <textarea
                id={field.name}
                name={field.name}
                value={values[field.name] as string}
                onChange={(e) => handleChange(field.name, e.target.value)}
                placeholder={field.placeholder}
                required={field.required}
                rows={4}
                className={cn(baseInputClass, "resize-none")}
              />
            )}

            {/* single-select dropdown */}
            {field.type === "select" && (
              <select
                id={field.name}
                name={field.name}
                value={values[field.name] as string}
                onChange={(e) => handleChange(field.name, e.target.value)}
                required={field.required}
                className={cn(baseInputClass, "cursor-pointer")}
              >
                <option value="" disabled className="bg-background text-foreground">
                  - Select one -
                </option>
                {field.options?.map((opt) => (
                  <option key={optionValue(opt)} value={optionValue(opt)} className="bg-background text-foreground">
                    {optionLabel(opt)}
                  </option>
                ))}
              </select>
            )}

            {/* multi-select checkbox group */}
            {field.type === "multi_select" && (
              <div
                className={cn(
                  "rounded-xl border p-4 space-y-2",
                  error ? "border-red-500/60" : "border-border"
                )}
              >
                <p className="text-xs text-muted-foreground mb-3">
                  Select all that apply
                </p>
                {field.options?.map((opt) => {
                  const val = optionValue(opt);
                  const checked = (values[field.name] as string[]).includes(val);
                  return (
                    <label
                      key={val}
                      className="flex items-center gap-3 cursor-pointer group"
                    >
                      <div
                        className={cn(
                          "h-4 w-4 shrink-0 rounded border transition-colors",
                          checked
                            ? "bg-primary border-primary"
                            : "bg-transparent border-border group-hover:border-foreground/40"
                        )}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={checked}
                          onChange={() => handleMultiChange(field.name, val)}
                        />
                        {checked && (
                          <svg
                            className="h-full w-full text-black"
                            viewBox="0 0 16 16"
                            fill="currentColor"
                          >
                            <path d="M13.485 3.515a.75.75 0 010 1.06l-7 7a.75.75 0 01-1.06 0l-3-3a.75.75 0 111.06-1.06L6 9.94l6.424-6.425a.75.75 0 011.06 0z" />
                          </svg>
                        )}
                      </div>
                      <span className="text-sm text-foreground/80 group-hover:text-foreground transition-colors">
                        {optionLabel(opt)}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}

            {/* Inline field error */}
            {error && (
              <p className="text-xs text-red-700 flex items-center gap-1">
                <AlertCircle className="h-3 w-3 shrink-0" />
                {error}
              </p>
            )}
          </div>
        );
      })}

      {captchaEnabled && <TurnstileWidget key={captchaKey} action="form" onTokenChange={setCaptchaToken} />}

      {/* Submit */}
      <Button
        type="submit"
        disabled={isPending || (captchaEnabled && !captchaToken)}
        className="w-full mt-2"
        size="lg"
      >
        {isPending ? "Submitting…" : "Submit"}
      </Button>
    </form>
  );
}
