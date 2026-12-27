// Shared rules for the sign-in, sign-up, and reset-password forms.

export function isValidEmail(value: string) {
  const email = value.trim();
  return email.length <= 254 && /^[^\s@.]+(\.[^\s@.]+)*@([a-z0-9-]+\.)+[a-z]{2,}$/i.test(email);
}

const DOMAIN_TYPOS: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.in": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "hotmial.com": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "outlok.com": "outlook.com",
  "outlook.con": "outlook.com",
};

/** The address with a common domain typo fixed, or null if nothing looks wrong. */
export function suggestEmail(value: string) {
  const [name, domain] = value.trim().split("@");
  const fixed = DOMAIN_TYPOS[domain?.toLowerCase()];
  return fixed ? `${name}@${fixed}` : null;
}

export const PASSWORD_RULES = [
  { label: "At least 8 characters", test: (value: string) => value.length >= 8 },
  { label: "An uppercase letter", test: (value: string) => /[A-Z]/.test(value) },
  { label: "A lowercase letter", test: (value: string) => /[a-z]/.test(value) },
  { label: "A number", test: (value: string) => /[0-9]/.test(value) },
];

export function isStrongPassword(value: string) {
  return PASSWORD_RULES.every((rule) => rule.test(value));
}

/** Only allows redirects to a page on this site, so a crafted link can't send people elsewhere. */
export function safeNextPath(value: string | null, fallback = "/dashboard") {
  if (!value?.startsWith("/")) return fallback;
  try {
    const url = new URL(value, "http://site.invalid");
    const path = url.pathname + url.search + url.hash;
    return url.origin === "http://site.invalid" && !path.startsWith("//") ? path : fallback;
  } catch {
    return fallback;
  }
}
