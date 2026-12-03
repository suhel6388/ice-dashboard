"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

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

  function handleNavClick(id: SectionId) {
    lockUntilRef.current = Date.now() + 700;
    setActiveId(id);
  }

  return (
    <nav aria-label="Primary" className="hidden lg:flex im-pill-nav">
      {NAV_ITEMS.map((item) => {
        const isActive = activeId === item.id;
        return (
          <a
            key={item.id}
            href={item.href}
            onClick={() => handleNavClick(item.id)}
            aria-current={isActive ? "page" : undefined}
            className={`relative px-3.5 py-1.5 rounded-full text-sm font-medium no-underline transition-colors ${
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
  );
}
