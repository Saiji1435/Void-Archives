const YOUTUBE_URL = "https://youtube.com/@saiji1435";
const PORTFOLIO_URL = "https://ruzben-portfolio-iota.vercel.app";

export function TopBar() {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-border">
      <h1 className="font-heading text-lg tracking-[0.15em]">VOID ARCHIVES</h1>
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <a
          href={YOUTUBE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-primary transition-colors"
        >
          YouTube
        </a>
        <span className="text-border">/</span>
        <a
          href={PORTFOLIO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-primary transition-colors"
        >
          Portfolio
        </a>
      </div>
    </header>
  );
}
