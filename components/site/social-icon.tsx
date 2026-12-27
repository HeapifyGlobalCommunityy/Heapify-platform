import { Github, Globe, MessageCircle, Send, Youtube } from "lucide-react";

/** Icon for any platform in lib/social-platforms.ts. Uses the current text colour. */
export function SocialIcon({ platform, className }: { platform: string; className?: string }) {
  switch (platform) {
    case "whatsapp":
      return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
        <path d="M12.012 2c-5.506 0-9.988 4.482-9.988 9.988 0 1.758.459 3.473 1.332 4.975L2 22l5.241-1.373a9.921 9.921 0 0 0 4.771 1.22c5.506 0 9.99-4.484 9.99-9.99 0-2.658-1.037-5.16-2.92-7.047C17.172 3.033 14.67 2 12.012 2zM12 4c2.138 0 4.148.832 5.66 2.344a7.94 7.94 0 0 1 2.34 5.656c0 4.41-3.59 8-8 8a7.95 7.95 0 0 1-4.062-1.111l-.292-.174-3.02.791.805-2.943-.191-.303A7.952 7.952 0 0 1 4 12c0-4.41 3.59-8 8-8zm-2.484 4.542c-.145-.32-.298-.328-.438-.334l-.372-.008c-.128 0-.336.048-.512.24-.176.192-.672.656-.672 1.6s.688 1.856.784 2c.096.144 1.353 2.067 3.28 2.898.458.198.816.316 1.096.406.46.146.88.125 1.212.076.37-.056 1.139-.465 1.3-.913.16-.448.16-.833.112-.913-.048-.08-.176-.128-.368-.224-.192-.096-1.139-.562-1.315-.626-.176-.064-.304-.096-.432.096-.128.192-.496.626-.608.754-.112.128-.224.144-.416.048-.192-.096-.81-.299-1.543-.953-.57-.508-.954-1.137-1.066-1.329-.112-.192-.012-.296.084-.391.087-.086.192-.224.288-.336.096-.112.128-.192.192-.32.064-.128.032-.24-.016-.336-.048-.096-.438-1.056-.601-1.448z"/>
      </svg>
      );
    case "instagram":
      return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
      );
    case "x":
      return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
      );
    case "linkedin":
      return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
      </svg>
      );
    case "github":
      return <Github className={className} aria-hidden />;
    case "youtube":
      return <Youtube className={className} aria-hidden />;
    case "discord":
      return <MessageCircle className={className} aria-hidden />;
    case "telegram":
      return <Send className={className} aria-hidden />;
    default:
      return <Globe className={className} aria-hidden />;
  }
}
