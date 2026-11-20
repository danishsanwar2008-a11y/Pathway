import React from "react";
import { initialsOf } from "@/lib/ecDetails";

// The EC's logo, or the initials of its organization in gold on cream.
export default function EcLogo({ logoUrl, name, large = false, small = false }) {
  const [broken, setBroken] = React.useState(false);
  const size = large ? "w-16 h-16 text-xl rounded-2xl" : small ? "w-8 h-8 text-xs rounded-lg" : "w-11 h-11 text-sm rounded-xl";
  if (logoUrl && !broken) {
    return <img src={logoUrl} alt="" onError={() => setBroken(true)} className={`${size} flex-shrink-0 object-contain border border-line bg-card`} />;
  }
  return (
    <span aria-hidden className={`${size} flex-shrink-0 flex items-center justify-center bg-champagne/50 font-display text-gold-deep`}>
      {initialsOf(name)}
    </span>
  );
}
