"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { id: "home", label: "Home", href: "#home" },
  { id: "features", label: "Features", href: "#features" },
  { id: "pricing", label: "Pricing", href: "#pricing" },
  { id: "about", label: "About", href: "#about" },
  { id: "contact", label: "Contact", href: "#contact" },
] as const;

type SectionId = (typeof NAV_ITEMS)[number]["id"];

export function LandingNav() {
  const [activeId, setActiveId] = useState<SectionId>("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const lockUntilRef = useRef<number>(0);

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace("#", "") as SectionId;
      if (NAV_ITEMS.some((n) => n.id === hash)) {
        setActiveId(hash);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);

    const handleScroll = () => {
      if (Date.now() < lockUntilRef.current) return;
      const offset = 150; // Sticky header + comfortable look-ahead
      const scrollY = window.scrollY;

      // If near the bottom of the document, activate the final visible section
      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 60) {
        setActiveId("contact");
        return;
      }

      let current: SectionId = "home";
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + scrollY;
        if (scrollY + offset >= top) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [mobileOpen]);

  function handleNavClick(id: SectionId) {
    lockUntilRef.current = Date.now() + 700;
    setActiveId(id);
    setMobileOpen(false);
  }

  return (
    <>
      {/* Desktop Pill Navigation */}
      <nav aria-label="Primary" className="hidden lg:flex im-pill-nav">
        {NAV_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              onClick={() => handleNavClick(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={`relative px-2.5 xl:px-3.5 py-1.5 rounded-full text-sm font-medium no-underline transition-colors whitespace-nowrap ${
                isActive ? "text-[var(--color-ink)]" : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="landing-active-nav"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-[#7C5CFC]/20 border border-[#A78BFA]/35 shadow-[inset_0_-2px_0_var(--color-accent-bright)] -z-10"
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </a>
          );
        })}
      </nav>

      {/* Mobile & Tablet Hamburger Toggle */}
      <button
        type="button"
        onClick={() => setMobileOpen((prev) => !prev)}
        aria-expanded={mobileOpen}
        aria-controls="landing-mobile-menu"
        aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
        className="lg:hidden order-last inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--color-rule-2)] bg-[var(--color-plate)] text-[var(--color-ink)] hover:border-[var(--color-accent-bright)] transition-colors cursor-pointer shrink-0"
      >
        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Mobile & Tablet Backdrop + Dropdown Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 top-full h-[100dvh] bg-[var(--color-scrim)] z-40"
            />
            <motion.div
              id="landing-mobile-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="lg:hidden absolute left-0 right-0 top-full border-b border-[var(--color-rule)] bg-[var(--color-sidebar)] backdrop-blur-xl shadow-2xl z-50"
            >
              <div className="container py-4 space-y-3">
                <nav aria-label="Mobile navigation" className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {NAV_ITEMS.map((item) => {
                    const isActive = activeId === item.id;
                    return (
                      <a
                        key={item.id}
                        href={item.href}
                        onClick={() => handleNavClick(item.id)}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium no-underline transition-colors ${
                          isActive
                            ? "bg-[var(--color-accent-soft)] text-[var(--color-ink)] border border-[var(--color-rule-2)]"
                            : "text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-paper-2)]"
                        }`}
                      >
                        <span>{item.label}</span>
                        {isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent-bright)]" />
                        )}
                      </a>
                    );
                  })}
                </nav>

                <div className="pt-3 border-t border-[var(--color-rule)] flex flex-col sm:flex-row gap-2.5">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="btn-quiet w-full sm:flex-1 min-h-[42px]"
                  >
                    Log In
                  </Link>
                  <a
                    href="#pricing"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full sm:flex-1 min-h-[42px]"
                  >
                    <span>View Plans</span>
                    <ArrowRight size={15} />
                  </a>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
