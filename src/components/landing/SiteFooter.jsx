import React from "react";
import { Link } from "react-router-dom";

const LINKS = [
  { label: "Research Tool", to: "/#research" },
  { label: "Guides", to: "/guides" },
  { label: "My Roadmap", to: "/roadmap" },
  { label: "Progress", to: "/progress" },
  { label: "Privacy", to: "/#" },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background px-5 py-10 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">
        <div className="flex items-center gap-2.5">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" />
          <span className="text-[15px] font-semibold uppercase tracking-[0.2em] text-foreground">Pathway</span>
        </div>
        <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {LINKS.map((l) => (
            <Link key={l.label} to={l.to} className="text-sm text-foreground/70 transition-colors hover:text-foreground">
              {l.label}
            </Link>
          ))}
        </nav>
        <p className="text-xs text-muted-foreground">© 2026 Pathway. All rights reserved.</p>
      </div>
    </footer>
  );
}
