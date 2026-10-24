import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { ChevronDown, Menu, X } from "lucide-react";
import { storage } from "@/lib/storage";
import { GUIDE_GROUPS, guideHref } from "@/lib/guides";

// Top nav: Research Tool · Guides (dropdown) · My Roadmap · Progress + CTA.
export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 260, damping: 40 });

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => setMobileOpen(false), [location.pathname, location.hash]);

  const isLanding = location.pathname === "/";
  const showPill = scrolled || !isLanding;
  const hasRoadmap = storage.hasRoadmap();

  const startQuiz = () => navigate(hasRoadmap ? "/roadmap" : "/quiz");

  // Scroll to a landing-page section, from any page.
  const goSection = (id) => {
    setMobileOpen(false);
    if (isLanding) {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate(`/#${id}`);
    }
  };

  // My Roadmap: the roadmap if the quiz is done, otherwise the take-the-quiz section.
  const goRoadmap = () => {
    setMobileOpen(false);
    if (hasRoadmap) navigate("/roadmap");
    else goSection("take-the-quiz");
  };

  const Wordmark = () => (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="h-1.5 w-1.5 rounded-full bg-gold" />
      <span className="text-[15px] font-semibold uppercase tracking-[0.2em] text-foreground">Pathway</span>
    </Link>
  );

  const Cta = ({ compact = false, className = "" }) => (
    <button
      onClick={startQuiz}
      className={`group inline-flex items-center gap-2 rounded-full bg-foreground font-medium text-background transition-all hover:scale-[1.02] active:scale-95 ${
        compact ? "px-4 py-2 text-[13px]" : "px-5 py-2.5 text-sm"
      } ${className}`}
    >
      Build My Roadmap
      <span aria-hidden className="text-gold transition-transform duration-200 group-hover:translate-x-1">→</span>
    </button>
  );

  const linkClass = (active) =>
    `text-sm transition-colors hover:text-foreground ${active ? "text-foreground font-medium" : "text-foreground/70"}`;

  const Links = ({ tight }) => (
    <div className={`hidden md:flex items-center ${tight ? "gap-5" : "gap-7"}`}>
      <button onClick={() => goSection("research")} className={linkClass(false)}>
        Research Tool
      </button>
      <GuidesMenu />
      <button onClick={goRoadmap} className={linkClass(location.pathname === "/roadmap" || location.pathname === "/explore")}>
        My Roadmap
      </button>
      <Link to="/progress" className={linkClass(location.pathname === "/progress")}>
        Progress
      </Link>
      <Cta compact={tight} />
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
              className="absolute left-0 right-0 top-3 mx-auto flex h-14 w-[min(880px,calc(100vw-24px))] items-center justify-between rounded-full border border-line bg-white/85 px-4 shadow-[0_10px_30px_rgba(10,10,10,0.08)] backdrop-blur-xl sm:px-5"
            >
              <Wordmark />
              <Links tight />
              <MobileButton open={mobileOpen} onToggle={() => setMobileOpen((o) => !o)} />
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
                <Links />
                <MobileButton open={mobileOpen} onToggle={() => setMobileOpen((o) => !o)} />
              </div>
            </motion.nav>
          )}
        </AnimatePresence>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="md:hidden absolute left-3 right-3 top-[76px] rounded-3xl border border-line bg-white p-3 shadow-xl"
            >
              <MobileItem onClick={() => goSection("research")}>Research Tool</MobileItem>
              <details className="group">
                <summary className="list-none flex items-center justify-between px-4 py-3 rounded-2xl text-[15px] font-medium hover:bg-secondary/50 cursor-pointer">
                  Guides <ChevronDown size={16} className="transition-transform group-open:rotate-180" />
                </summary>
                <div className="pb-2">
                  <Link to="/guides" className="flex px-6 py-2 text-sm font-medium">All guides</Link>
                  {GUIDE_GROUPS.flatMap((g) => g.items).map((item) => (
                    <Link key={item.slug} to={guideHref(item)} className="flex items-center justify-between px-6 py-2 text-sm text-foreground/80">
                      {item.title}
                      {!item.ready && <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Soon</span>}
                    </Link>
                  ))}
                </div>
              </details>
              <MobileItem onClick={goRoadmap}>My Roadmap</MobileItem>
              <MobileItem onClick={() => navigate("/progress")}>Progress</MobileItem>
              <div className="pt-2 px-1">
                <Cta className="w-full justify-center" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

function GuidesMenu() {
  const [open, setOpen] = React.useState(false);
  const closeTimer = React.useRef(null);
  const openNow = () => {
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const closeSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 120);
  };

  return (
    <div className="relative" onMouseEnter={openNow} onMouseLeave={closeSoon}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        className="inline-flex items-center gap-1 text-sm text-foreground/70 transition-colors hover:text-foreground"
      >
        Guides <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.15 }}
            className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[440px]"
          >
            <div className="rounded-2xl border border-line bg-white p-4 shadow-xl grid grid-cols-2 gap-x-6 gap-y-4">
              <Link to="/guides" className="col-span-2 flex items-center justify-between rounded-xl bg-secondary/50 px-3 py-2 text-sm font-medium hover:bg-secondary">All guides <span className="text-gold-deep">→</span></Link>
              {GUIDE_GROUPS.map((g) => (
                <div key={g.label} className={g.label === "Help" ? "col-span-2 border-t border-line pt-3" : ""}>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-deep mb-2">{g.label}</div>
                  <ul className="space-y-0.5">
                    {g.items.map((item) => (
                      <li key={item.slug}>
                        <Link
                          to={guideHref(item)}
                          className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm text-foreground/85 hover:bg-secondary/60"
                        >
                          {item.title}
                          {!item.ready && <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Soon</span>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MobileButton({ open, onToggle }) {
  return (
    <button onClick={onToggle} className="md:hidden p-2 -mr-1 rounded-full hover:bg-secondary/60" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
      {open ? <X size={20} /> : <Menu size={20} />}
    </button>
  );
}

function MobileItem({ children, onClick }) {
  return (
    <button onClick={onClick} className="w-full text-left px-4 py-3 rounded-2xl text-[15px] font-medium hover:bg-secondary/50">
      {children}
    </button>
  );
}
