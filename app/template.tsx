/** Re-mounts on navigation, so every route change gets the same short fade. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
