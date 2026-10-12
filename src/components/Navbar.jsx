import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { storage } from "@/lib/storage";

const NAV_LINKS = [
  { label: "Guides", href: "#guides" },
  { label: "Research", href: "#research" },
  { label: "How it works", href: "#how-it-works" },
];

function Wordmark() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="h-1.5 w-1.5 rounded-full bg-gold" />
      <span className="text-[15px] font-semibold uppercase tracking-[0.2em] text-foreground">Pathway</span>
    </Link>
  );
}

function Cta({ compact = false, className = "" }) {
  return (
    <button
      onClick={onClickCta}
      className={`group inline-flex items-center gap-2 rounded-full bg-foreground text-background transition-all hover:scale-[1.02] active:scale-95 ${
        compact ? "px-4 py-2 text-[13px]" : "px-5 py-2.5 text-sm"
      } font-medium ${className}`}
    >
      Build My Roadmap
      <span aria-hidden className="text-gold transition-transform duration-200 group-hover:translate-x-1">→</span>
    </button>
  );
}

// module-level holder set by Navbar so Cta (rendered in two variants) can navigate
let onClickCta = () => {};

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = React.useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 260, damping: 40 });

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isLanding = location.pathname === "/";
  const showPill = scrolled || !isLanding;

  const startQuiz = () => navigate(storage.hasRoadmap() ? "/roadmap" : "/quiz");
  onClickCta = startQuiz;

  const scrollTo = (e, href) => {
    e.preventDefault();
    const el = href && document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const links = (size) => (
    <div className={`hidden md:flex items-center ${size === "sm" ? "gap-6" : "gap-8"}`}>
      {NAV_LINKS.map((l) => (
        <a
          key={l.label}
          href={l.href}
          onClick={(e) => scrollTo(e, l.href)}
          className="text-sm text-foreground/70 hover:text-foreground transition-colors"
        >
          {l.label}
        </a>
      ))}
      <Cta />
    </div>
  );

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* 2px gold scroll progress */}
      <motion.div style={{ scaleX: progress }} className="h-[2px] w-full origin-left bg-gold" />

      <div className="relative">
        <AnimatePresence mode="wait" initial={false}>
          {showPill ? (
            <motion.nav
              key="pill"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="absolute left-0 right-0 top-3 mx-auto flex h-14 w-[min(720px,calc(100vw-24px))] items-center justify-between rounded-full border border-line bg-white/85 px-4 shadow-[0_10px_30px_rgba(10,10,10,0.08)] backdrop-blur-xl sm:px-5"
            >
              <Wordmark />
              {links("sm")}
              <Cta compact className="md:hidden" />
            </motion.nav>
          ) : (
            <motion.nav
              key="full"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="absolute left-0 right-0 top-0"
            >
              <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 md:h-20">
                <Wordmark />
                {links()}
                <Cta compact className="md:hidden" />
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}