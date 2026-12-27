"use client";

// components/profile/EditProfileForm.tsx
// Client component for editing profile information.
// Form values are validated, submit button gets double-submit protection via useTransition,
// and the updateProfile server action is called.
// On success, redirects the user back to the profile page.

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Loader2, User, AtSign, Globe, Github, Linkedin, Twitter,
  Image as ImageIcon, AlignLeft, ArrowLeft, Save, AlertCircle, CheckCircle2
} from "lucide-react";
import { updateProfile, type ProfileUpdateData } from "@/lib/actions/profile";
import { Button } from "@/components/ui/button";
import { STORAGE_BUCKETS, uploadPublicImage } from "@/lib/storage/client";

interface Props {
  initialProfile: {
    username: string;
    full_name: string | null;
    avatar_url: string | null;
    bio: string | null;
    github_url: string | null;
    linkedin_url: string | null;
    twitter_url: string | null;
    website_url: string | null;
  };
}

export default function EditProfileForm({ initialProfile }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  // Form State
  const [formData, setFormData] = useState<ProfileUpdateData>({
    username: initialProfile.username || "",
    full_name: initialProfile.full_name || "",
    avatar_url: initialProfile.avatar_url || "",
    bio: initialProfile.bio || "",
    github_url: initialProfile.github_url || "",
    linkedin_url: initialProfile.linkedin_url || "",
    twitter_url: initialProfile.twitter_url || "",
    website_url: initialProfile.website_url || "",
  });

  const handleChange = (field: keyof ProfileUpdateData, value: string) => {
    setError(null);
    setSuccess(false);
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAvatarUpload = async (file: File | undefined) => {
    if (!file) return;

    setError(null);
    setIsUploadingAvatar(true);

    try {
      const avatarUrl = await uploadPublicImage(STORAGE_BUCKETS.avatars, file);
      handleChange("avatar_url", avatarUrl);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Avatar upload failed.");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPending || isUploadingAvatar) return;

    if (!formData.username.trim()) {
      setError("Username is required.");
      return;
    }

    startTransition(async () => {
      const result = await updateProfile(formData);
      if (result.success) {
        setSuccess(true);
        setTimeout(() => {
          router.push("/profile");
          router.refresh();
        }, 1000);
      } else {
        setError(result.error);
      }
    });
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-8 rounded-xl border border-border bg-card p-6 sm:p-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-xs text-primary-ink">Settings</p>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-[2.1rem]">
            Edit Profile Info
          </h1>
        </div>
        <Link
          href="/profile"
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:border-border hover:bg-card hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back</span>
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core fields grid */}
        <div className="grid gap-5 sm:grid-cols-2">
          {/* Username */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground">
              Username <span className="text-primary-ink">*</span>
            </label>
            <div className="flex items-center gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 transition-all focus-within:border-primary/70 focus-within:bg-white">
              <AtSign className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                type="text"
                value={formData.username}
                onChange={(e) => handleChange("username", e.target.value)}
                placeholder="username"
                disabled={isPending}
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none disabled:opacity-50"
                required
              />
            </div>
          </div>

          {/* Full Name */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground">Display Name</label>
            <div className="flex items-center gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 transition-all focus-within:border-primary/70 focus-within:bg-white">
              <User className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) => handleChange("full_name", e.target.value)}
                placeholder="Full Name"
                disabled={isPending}
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none disabled:opacity-50"
              />
            </div>
          </div>
        </div>

        {/* Avatar image */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">Avatar Image</label>
          <div className="rounded-xl border border-border bg-background px-3.5 py-2.5 transition-all focus-within:border-primary/70 focus-within:bg-white">
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => handleAvatarUpload(e.target.files?.[0])}
              disabled={isPending || isUploadingAvatar}
              className="block w-full cursor-pointer rounded-xl text-sm text-muted-foreground file:mr-4 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-2 file:text-sm file:font-medium file:text-foreground file:shadow-sm hover:file:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {isUploadingAvatar ? "Uploading avatar..." : "PNG, JPG, or WebP up to 5 MB."}
          </p>
          <div className="flex items-center gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 transition-all focus-within:border-primary/70 focus-within:bg-white">
            <ImageIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              type="url"
              value={formData.avatar_url}
              onChange={(e) => handleChange("avatar_url", e.target.value)}
              placeholder="Or paste an external image URL"
              disabled={isPending || isUploadingAvatar}
              className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none disabled:opacity-50"
            />
          </div>
        </div>

        {/* Bio */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">Bio</label>
          <div className="flex items-start gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 transition-all focus-within:border-primary/70 focus-within:bg-white">
            <AlignLeft className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />
            <textarea
              value={formData.bio}
              onChange={(e) => handleChange("bio", e.target.value)}
              placeholder="Tell the community about yourself..."
              disabled={isPending}
              rows={4}
              className="w-full resize-none bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none disabled:opacity-50"
            />
          </div>
        </div>

        {/* Social Links Section */}
        <div className="space-y-6 border-t border-border pt-6">
          <h2 className="text-sm font-medium text-muted-foreground">Social Profiles</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {/* GitHub */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-muted-foreground">GitHub URL</label>
              <div className="flex items-center gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 transition-all focus-within:border-primary/70 focus-within:bg-white">
                <Github className="h-4 w-4 shrink-0 text-muted-foreground" />
                <input
                  type="url"
                  value={formData.github_url}
                  onChange={(e) => handleChange("github_url", e.target.value)}
                  placeholder="https://github.com/username"
                  disabled={isPending}
                  className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none disabled:opacity-50"
                />
              </div>
            </div>

            {/* LinkedIn */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-muted-foreground">LinkedIn URL</label>
              <div className="flex items-center gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 transition-all focus-within:border-primary/70 focus-within:bg-white">
                <Linkedin className="h-4 w-4 shrink-0 text-muted-foreground" />
                <input
                  type="url"
                  value={formData.linkedin_url}
                  onChange={(e) => handleChange("linkedin_url", e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  disabled={isPending}
                  className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none disabled:opacity-50"
                />
              </div>
            </div>

            {/* Twitter */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-muted-foreground">Twitter URL</label>
              <div className="flex items-center gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 transition-all focus-within:border-primary/70 focus-within:bg-white">
                <Twitter className="h-4 w-4 shrink-0 text-muted-foreground" />
                <input
                  type="url"
                  value={formData.twitter_url}
                  onChange={(e) => handleChange("twitter_url", e.target.value)}
                  placeholder="https://twitter.com/username"
                  disabled={isPending}
                  className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none disabled:opacity-50"
                />
              </div>
            </div>

            {/* Personal Website */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-muted-foreground">Website URL</label>
              <div className="flex items-center gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 transition-all focus-within:border-primary/70 focus-within:bg-white">
                <Globe className="h-4 w-4 shrink-0 text-muted-foreground" />
                <input
                  type="url"
                  value={formData.website_url}
                  onChange={(e) => handleChange("website_url", e.target.value)}
                  placeholder="https://yourwebsite.com"
                  disabled={isPending}
                  className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none disabled:opacity-50"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Error / Success Messages */}
        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-600">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Changes saved successfully! Redirecting...</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-4 border-t border-border pt-6">
          <Button
            type="submit"
            disabled={isPending || success}
            className="flex-1 rounded-full"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving Changes...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
          <Button
            type="button"
            variant="ghost"
            asChild
            disabled={isPending}
            className="w-28 rounded-full"
          >
            <Link href="/profile">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
