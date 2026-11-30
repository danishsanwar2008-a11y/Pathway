import React, { useEffect, useRef } from "react";
import { mountDemo } from "@/components/landing/demo/engine";
import "@/components/landing/demo/demo.css";

// The landing demo (founder-approved Nov 29, 2026; mockup: public/mockups/landing-demo.html).
// Plays once when it comes into view (no clicks while it plays, with Pause and Skip), then becomes a
// small playground: tick first steps, open a card's menu, swap through Explore ECs, Undo, Replay.
// The engine owns everything inside this element; React only mounts it and cleans it up.
export default function DemoSection() {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current) return undefined;
    return mountDemo(ref.current);
  }, []);
  return <div ref={ref} className="dm-root" />;
}
