import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { mountScrollStory } from "@/components/landing/scrollStory/engine";
import { count } from "@/api/db";
import "@/components/landing/scrollStory/scrollStory.css";

// The landing scroll story (founder-approved Nov 29, 2026; mockup: public/mockups/scroll-story.html).
// A pinned, full-screen scene: a spacetime lattice and a black ball, the founder's lines, EC cards that
// rearrange, the quiz at light speed, the four year slides, a library of real ECs, and the finished roadmap.
// The engine owns everything inside the section; React only mounts it and cleans it up.
const FALLBACK_COUNT = 610; // live ECs on Nov 29, 2026; used until (or if) the database answers

export default function ScrollStory() {
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const cleanup = mountScrollStory(root, { ecCount: FALLBACK_COUNT, onBuild: () => navigate("/quiz") });
    let live = true;
    // The library's "N real programs" line and the search placeholder show the real count.
    count().then((n) => {
      if (!live || !n) return;
      const line = root.querySelector(".cue.side");
      if (line) line.textContent = `${n} real programs. Pick the ones you want.`;
      const ph = root.querySelector("#searchPh");
      if (ph) ph.textContent = `Search ${n} ECs`;
    });
    return () => {
      live = false;
      cleanup();
    };
  }, [navigate]);

  return <section ref={ref} className="ss-root" aria-label="How Pathway builds your path" />;
}
