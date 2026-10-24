import React from "react";
import { NavLink } from "react-router-dom";
import { Map, Compass } from "lucide-react";

// The two tabs of the Research Tool, shown at the top of both pages.
export default function ResearchTabs() {
  const tab = ({ isActive }) =>
    `inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium transition-all ${
      isActive ? "bg-foreground text-background shadow-sm" : "text-muted-foreground hover:text-foreground"
    }`;
  return (
    <div className="flex justify-center mb-8">
      <nav aria-label="Research tool" className="inline-flex rounded-full border border-border bg-card p-1">
        <NavLink to="/roadmap" className={tab}>
          <Map size={15} /> Roadmap
        </NavLink>
        <NavLink to="/explore" className={tab}>
          <Compass size={15} /> Explore ECs
        </NavLink>
      </nav>
    </div>
  );
}
