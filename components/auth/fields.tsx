"use client";

import { useState } from "react";
import { Check, Circle, Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PASSWORD_RULES, isValidEmail, suggestEmail } from "@/lib/validation";
import { cn } from "@/lib/utils";

export function FormNotice({ tone, children }: { tone: "error" | "success"; children: string | null }) {
  if (!children) return null;
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-lg border px-4 py-3 text-sm",
        tone === "error" ? "border-red-500/30 bg-red-500/10 text-red-700" : "border-emerald-500/30 bg-emerald-500/10 text-emerald-800"
      )}
    >
      {children}
    </p>
  );
}

export function FieldError({ id, children }: { id: string; children: string | null }) {
  if (!children) return null;
  return <p id={id} className="text-sm text-red-700">{children}</p>;
}

type FieldProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export function EmailField({ value, onChange, disabled }: FieldProps) {
  const [touched, setTouched] = useState(false);
  const invalid = touched && value !== "" && !isValidEmail(value);
  const suggestion = suggestEmail(value);

  return (
    <div className="grid gap-2">
      <Label htmlFor="email">Email</Label>
      <Input
        id="email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => setTouched(true)}
        disabled={disabled}
        aria-invalid={invalid}
        aria-describedby={invalid ? "email-error" : undefined}
        className={cn(invalid && "border-red-600")}
        required
      />
      <FieldError id="email-error">{invalid ? "Enter a full email address, like you@example.com." : null}</FieldError>
      {suggestion && (
        <p className="text-sm text-muted-foreground">
          Did you mean{" "}
          <button type="button" onClick={() => onChange(suggestion)} className="font-semibold text-primary-ink underline underline-offset-4">
            {suggestion}
          </button>
          ?
        </p>
      )}
    </div>
  );
}

export function PasswordField({
  id = "password",
  label = "Password",
  isNew = false,
  error = null,
  action,
  value,
  onChange,
  disabled,
}: FieldProps & {
  id?: string;
  label?: string;
  /** Choosing a password (sign-up, reset) rather than entering an existing one. */
  isNew?: boolean;
  error?: string | null;
  action?: React.ReactNode;
}) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id}>{label}</Label>
        {action}
      </div>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={isNew ? "new-password" : "current-password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn("pr-12", error && "border-red-600")}
          required
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground"
        >
          <Icon className="h-4 w-4" />
        </button>
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

export function PasswordChecklist({ value }: { value: string }) {
  return (
    <ul className="grid gap-1.5 text-sm sm:grid-cols-2" aria-label="Password requirements">
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(value);
        const Icon = met ? Check : Circle;
        return (
          <li key={rule.label} className={cn("flex items-center gap-2 transition-colors", met ? "text-emerald-700" : "text-muted-foreground")}>
            <Icon className={cn("h-4 w-4 shrink-0", !met && "scale-50")} aria-hidden />
            {rule.label}
            <span className="sr-only">{met ? "(met)" : "(not met)"}</span>
          </li>
        );
      })}
    </ul>
  );
}
