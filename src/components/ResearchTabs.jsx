import React from "react";
import { NavLink } from "react-router-dom";

// The Research Tool tabs, shown at the top of each of its pages: a tinted pill with the
// current tab raised in white (founder's roadmap mockup, Nov 29, 2026). Course planner is
// a placeholder for the second roadmap type (coming later).
export default function ResearchTabs({ className = "mb-8", align = "center" }) {
  const tab = ({ isActive }) =>
    `inline-flex items-center px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
      isActive ? "bg-card text-foreground shadow-[0_1px_2px_hsl(var(--foreground)/0.08)]" : "text-muted-foreground hover:text-foreground"
    }`;
  return (
    <div className={`flex ${align === "start" ? "justify-start" : "justify-center"} overflow-x-auto ${className}`}>
      <nav aria-label="Research tool" className="inline-flex gap-0.5 rounded-full bg-foreground/5 p-1">
        <NavLink to="/roadmap" className={tab}>
          Roadmap
        </NavLink>
        <NavLink to="/explore" className={tab}>
          Explore ECs
        </NavLink>
        <NavLink to="/course-planner" className={(s) => `${tab(s)} ${s.isActive ? "" : "opacity-60"}`}>
          Course planner · Soon
        </NavLink>
      </nav>
    </div>
  );
}
