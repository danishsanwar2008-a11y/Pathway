import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { storage } from "@/lib/storage";

export default function Navbar({ variant = "light" }) {
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => setOpen(false), [location.pathname]);

  const startQuiz = () => {
    const hasRoadmap = storage.hasRoadmap();
    navigate(hasRoadmap ? "/roadmap" : "/quiz");
  };

  const links = [
    { label: "How It Works", target: "/#how-it-works" },
    { label: "Your Roadmap", target: "/roadmap" },
    { label: "Opportunities", target: "/#opportunities" },
  ];

  const isLanding = location.pathname === "/";

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled || !isLanding ? "bg-background/80 backdrop-blur-xl border-b border-border/60" : "bg-transparent"
      }`}
    >
      <nav className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="font-display text-xl font-semibold tracking-tight text-foreground">
            Pathway
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-accent mt-1 transition-transform group-hover:scale-150" />
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.target}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {l.label}
            </a>
          ))}
          <button
            onClick={startQuiz}
            className="text-sm font-medium px-5 py-2.5 rounded-full bg-foreground text-background hover:bg-foreground/90 transition-all hover:scale-[1.02] active:scale-95"
          >
            Build My Roadmap →
          </button>
        </div>

        <button
          className="md:hidden p-2 -mr-2 text-foreground"
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden bg-background border-b border-border"
          >
            <div className="px-5 py-4 flex flex-col gap-3">
              {links.map((l) => (
                <a key={l.label} href={l.target} className="text-sm text-muted-foreground py-2">
                  {l.label}
                </a>
              ))}
              <button
                onClick={startQuiz}
                className="text-sm font-medium px-5 py-3 rounded-full bg-foreground text-background mt-2"
              >
                Build My Roadmap →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}