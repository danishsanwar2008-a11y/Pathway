import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Compass, Sparkles, BookOpen, TrendingUp, MapPin, Users, Trophy, Palette, Target, Quote, ArrowRight, Pencil } from "lucide-react";
import Navbar from "@/components/Navbar";
import { storage } from "@/lib/storage";
import { track, EVENTS } from "@/lib/analytics";

const ICONS = { Compass, Sparkles, BookOpen, TrendingUp, MapPin, Users, Trophy, Palette, Target, Quote };

export default function Profile() {
  const navigate = useNavigate();
  const profile = storage.getProfile();
  // The roadmap's direction, so this page always matches its header, even after a remix.
  const direction = storage.getRoadmap()?.direction || profile?.direction;

  React.useEffect(() => {
    if (profile) track(EVENTS.PROFILE_VIEWED, {});
  }, [profile]);

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">No profile yet.</p>
          <button onClick={() => navigate("/quiz")} className="px-5 py-2.5 rounded-full bg-foreground text-background text-sm font-medium">
            Take the quiz
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-28 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <span className="text-sm font-semibold uppercase tracking-wider text-accent">Your profile</span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-tight mt-3 text-balance">
            {profile.explorer ? "You're exploring — and that's a strength." : "Here's what we heard from you."}
          </h1>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto text-balance">
            Every trait below comes directly from your answers. Tap any trait to see why we think it.
          </p>
        </motion.div>

        {/* Direction hero */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="rounded-3xl bg-foreground text-background p-8 sm:p-10 mb-6 text-center"
        >
          <div className="text-xs font-semibold uppercase tracking-wider text-background/50 mb-2">Current direction</div>
          <div className="font-display text-3xl sm:text-4xl font-semibold">{direction}</div>
          {profile.explorer && (
            <p className="mt-3 text-background/60 text-sm max-w-md mx-auto">
              You don't need to know yet. We'll focus on exploration and transferable skills first.
            </p>
          )}
        </motion.div>

        {/* Traits grid */}
        <div className="grid sm:grid-cols-2 gap-4 mb-10">
          {profile.traits.map((trait, i) => {
            const Icon = ICONS[trait.icon] || Sparkles;
            return (
              <motion.div
                key={trait.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.06 }}
                className="rounded-2xl border border-border bg-card p-5 group"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-xl bg-accent/15 text-accent flex items-center justify-center">
                    <Icon size={16} />
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{trait.label}</div>
                    <div className="font-medium">{trait.label === "Direction" ? direction : trait.value}</div>
                  </div>
                </div>
                <div className="pl-12">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-accent mb-1">Why we think this</div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{trait.evidence}</p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Constraints summary */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="rounded-2xl border border-border bg-secondary/40 p-5 mb-10"
        >
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Your constraints</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <Constraint label="Budget" value={profile.constraints.budget} />
            <Constraint label="Hours / week" value={profile.constraints.weeklyHours} />
            <Constraint label="Travel" value={profile.constraints.travel} />
            <Constraint label="Online OK" value={profile.constraints.online ? "Yes" : "No"} />
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-center"
        >
          <p className="text-muted-foreground mb-5">Your roadmap is ready.</p>
          <button
            onClick={() => navigate("/roadmap")}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-foreground text-background font-medium hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-foreground/10"
          >
            See my roadmap <ArrowRight size={18} />
          </button>
          <div className="mt-4">
            <button
              onClick={() => navigate("/quiz?from=profile")}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card hover:border-foreground/30 text-sm font-medium"
            >
              <Pencil size={15} /> Edit my answers
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function Constraint({ label, value }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="font-medium">{value}</div>
    </div>
  );
}