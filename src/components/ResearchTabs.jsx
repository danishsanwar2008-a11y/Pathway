import React from "react";
import { NavLink } from "react-router-dom";
import { Map, Compass, BookMarked } from "lucide-react";

// The Research Tool tabs, shown at the top of each of its pages.
// Course planner is a placeholder for the second roadmap type (coming later).
export default function ResearchTabs({ className = "mb-8" }) {
  const tab = ({ isActive }) =>
    `inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
      isActive ? "bg-foreground text-background shadow-sm" : "text-muted-foreground hover:text-foreground"
    }`;
  return (
    <div className={`flex justify-center overflow-x-auto ${className}`}>
      <nav aria-label="Research tool" className="inline-flex rounded-full border border-border bg-card p-1">
        <NavLink to="/roadmap" className={tab}>
          <Map size={15} /> Roadmap
        </NavLink>
        <NavLink to="/explore" className={tab}>
          <Compass size={15} /> Explore ECs
        </NavLink>
        <NavLink to="/course-planner" className={tab}>
          {({ isActive }) => (
            <>
              <BookMarked size={15} /> Course planner
              <span className={`text-[9px] font-semibold uppercase tracking-wider rounded-full px-1.5 py-0.5 ${isActive ? "bg-background/20" : "bg-secondary"}`}>
                Soon
              </span>
            </>
          )}
        </NavLink>
      </nav>
    </div>
  );
}
