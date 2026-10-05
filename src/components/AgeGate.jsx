import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield } from "lucide-react";
import { storage } from "@/lib/storage";
import { track, EVENTS } from "@/lib/analytics";

export default function AgeGate({ onDone }) {
  const [choice, setChoice] = React.useState(null);

  const choose = (is13) => {
    storage.setAgeGate({ is13, at: Date.now() });
    if (is13) {
      track(EVENTS.AGE_GATE_PASSED, { is13: true });
    } else {
      track(EVENTS.GUEST_MODE, { is13: false });
    }
    onDone(is13);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-5 bg-background">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-lg w-full"
      >
        <div className="flex items-center gap-2 mb-8">
          <span className="font-display text-2xl font-semibold tracking-tight">Pathway</span>
          <span className="h-1.5 w-1.5 rounded-full bg-accent mt-1" />
        </div>

        <div className="flex items-center gap-3 mb-6 text-accent">
          <Shield size={20} />
          <span className="text-sm font-medium uppercase tracking-wider">Your privacy first</span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-semibold leading-tight text-balance mb-4">
          Are you 13 or older?
        </h1>
        <p className="text-muted-foreground text-base leading-relaxed mb-8">
          We ask because it changes what we collect. Either way, you can use Pathway without creating an account —
          and you can clear your data anytime.
        </p>

        <div className="grid sm:grid-cols-2 gap-3">
          <button
            onClick={() => choose(true)}
            className="p-5 rounded-2xl border border-border bg-card hover:border-foreground/30 hover:bg-secondary/50 transition-all text-left group"
          >
            <div className="font-medium mb-1">Yes, I'm 13+</div>
            <div className="text-sm text-muted-foreground">Full quiz experience. Optional ZIP for local options.</div>
          </button>
          <button
            onClick={() => choose(false)}
            className="p-5 rounded-2xl border border-border bg-card hover:border-foreground/30 hover:bg-secondary/50 transition-all text-left group"
          >
            <div className="font-medium mb-1">I'm under 13</div>
            <div className="text-sm text-muted-foreground">Guest mode. State only, no open-text questions.</div>
          </button>
        </div>

        <p className="text-xs text-muted-foreground mt-8 leading-relaxed">
          We don't collect your name, email, or exact address. Your answers stay on your device.
          Nothing is shared or sold.
        </p>
      </motion.div>
    </div>
  );
}