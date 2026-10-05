import React from "react";
import { motion } from "framer-motion";

const EXAMPLE_NODES = [
  { label: "STEM Club", stage: "Foundation" },
  { label: "CAD Project", stage: "Development" },
  { label: "Engineering Shadow", stage: "Real-World" },
  { label: "Research Program", stage: "Selective" },
  { label: "Signature Project", stage: "Signature" },
];

export default function MiniRoadmap({ interactive = false }) {
  const [hovered, setHovered] = React.useState(null);

  return (
    <div className="relative">
      <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap lg:flex-nowrap">
        {EXAMPLE_NODES.map((n, i) => (
          <React.Fragment key={n.label}>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.4 }}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              className={`relative rounded-xl border bg-card px-3 py-3 sm:px-4 sm:py-4 text-center transition-all cursor-default ${
                interactive ? "hover:shadow-lg hover:-translate-y-1" : ""
              } ${hovered === i ? "border-foreground shadow-lg" : "border-border"}`}
              style={{ minWidth: 110 }}
            >
              <div className="text-[9px] font-bold uppercase tracking-wider text-accent mb-1">{n.stage}</div>
              <div className="text-xs sm:text-sm font-medium leading-tight">{n.label}</div>
              {hovered === i && interactive && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute -bottom-12 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] text-muted-foreground bg-foreground text-background px-2 py-1 rounded-md"
                >
                  A realistic next step
                </motion.div>
              )}
            </motion.div>
            {i < EXAMPLE_NODES.length - 1 && (
              <motion.svg
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 + 0.2 }}
                width="24"
                height="12"
                viewBox="0 0 24 12"
                className="flex-shrink-0 text-border hidden lg:block"
              >
                <motion.path
                  d="M2 6 H 20"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 + 0.3, duration: 0.4 }}
                />
                <path d="M18 3 L22 6 L18 9" stroke="currentColor" strokeWidth="1.5" fill="none" />
              </motion.svg>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}