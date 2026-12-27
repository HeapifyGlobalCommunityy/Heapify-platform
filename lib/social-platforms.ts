export const SOCIAL_PLATFORMS = {
  whatsapp: "WhatsApp",
  instagram: "Instagram",
  x: "Twitter / X",
  linkedin: "LinkedIn",
  github: "GitHub",
  youtube: "YouTube",
  discord: "Discord",
  telegram: "Telegram",
  website: "Website",
} as const;

export type SocialPlatform = keyof typeof SOCIAL_PLATFORMS;

export const PLATFORM_KEYS = Object.keys(SOCIAL_PLATFORMS) as [SocialPlatform, ...SocialPlatform[]];

export function platformLabel(platform: string) {
  return SOCIAL_PLATFORMS[platform as SocialPlatform] ?? "Website";
}
