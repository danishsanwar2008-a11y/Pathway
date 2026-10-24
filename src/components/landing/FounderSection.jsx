import React from "react";
import { motion } from "framer-motion";
import { Camera } from "lucide-react";

// Meet the Founder — placeholder until the founder adds his photo and bio.
// To fill it in: set FOUNDER.photoUrl (upload the image to the app's assets)
// and replace FOUNDER.bio with his own words.
const FOUNDER = {
  name: "Meet the founder",
  role: "Purdue engineering student",
  photoUrl: null,
  bio: null,
};

export default function FounderSection() {
  return (
    <section id="founder" className="border-t border-border/60 bg-background px-5 py-20 sm:px-8 sm:py-28">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[320px_minmax(0,1fr)]"
      >
        <div className="mx-auto aspect-[4/5] w-full max-w-[320px] overflow-hidden rounded-[28px] border border-line bg-secondary/40">
          {FOUNDER.photoUrl ? (
            <img src={FOUNDER.photoUrl} alt="The founder of Pathway" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted-foreground">
              <Camera size={28} />
              <span className="text-xs uppercase tracking-wider">Photo coming soon</span>
            </div>
          )}
        </div>
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-gold-deep">The person behind Pathway</p>
          <h2 className="font-display text-4xl leading-tight sm:text-5xl">{FOUNDER.name}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{FOUNDER.role}</p>
          {FOUNDER.bio ? (
            <p className="mt-6 text-lg leading-relaxed text-foreground/85">{FOUNDER.bio}</p>
          ) : (
            <div className="mt-6 space-y-3" aria-label="Bio coming soon">
              {[100, 94, 88, 60].map((w, i) => (
                <div key={i} className="h-3 rounded-full bg-secondary/70" style={{ width: `${w}%` }} />
              ))}
              <p className="pt-2 text-sm text-muted-foreground">Bio coming soon.</p>
            </div>
          )}
        </div>
      </motion.div>
    </section>
  );
}
