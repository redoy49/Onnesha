"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  FaMagnifyingGlass,
  FaLock,
  FaWandMagicSparkles,
  FaBars,
  FaXmark,
  FaArrowRight,
  FaSun,
  FaMoon,
} from "react-icons/fa6";
import { useAuth } from "./auth-context";
import { useTheme } from "./theme-context";

interface HeaderProps {
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  bookmarkCount?: number;
  onBookmarkClick?: () => void;
  onCategorySelect?: (category: string) => void;
  stickyMobile?: boolean;
}

export function Header({
  searchQuery = "",
  onSearchChange,
  onCategorySelect,
  stickyMobile = true,
}: HeaderProps) {
  const router = useRouter();
  const { isAdmin, openAdminModal } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const handleNavClick = (category?: string) => {
    if (category) {
      if (onCategorySelect) {
        onCategorySelect(category);
      } else {
        router.push(category === "All" ? "/" : `/?category=${encodeURIComponent(category)}`);
      }
    }
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
  };

  return (
    <div
      suppressHydrationWarning
      className={`${
        stickyMobile ? "sticky" : "static sm:sticky"
      } top-3 sm:top-4 z-40 max-w-7xl mx-auto px-3 sm:px-4 w-full pointer-events-none`}
    >
      {/* Main Pill Navbar */}
      <header className="glass-pill rounded-full px-4 sm:px-6 py-2.5 flex items-center justify-between shadow-sm border border-slate-200/90 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl pointer-events-auto transition-all">
        {/* Brand Logo */}
        <Link
          href="/"
          onClick={() => handleNavClick("All")}
          className="flex items-center gap-2 cursor-pointer group shrink-0"
        >
          <div
            suppressHydrationWarning
            className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden shadow-xs transition-transform group-hover:scale-105 bg-white dark:bg-slate-800 shrink-0 flex items-center justify-center"
          >
            <Image
              src="/onnesha_logo.png"
              alt="Onnesha Logo"
              width={36}
              height={36}
              priority
              className="w-full h-full object-contain scale-125 transition-transform"
            />
          </div>
          <div className="flex items-center">
            <span className="font-semibold text-base sm:text-lg tracking-tight text-slate-800 dark:text-slate-100">
              ONNESHA
            </span>
          </div>
        </Link>

        {/* Desktop Central Navigation Links */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-normal text-slate-700 dark:text-slate-300">
          <Link href="/" onClick={() => handleNavClick("All")} className="hover:text-lime-700 dark:hover:text-lime-400 transition-colors">
            Home
          </Link>
          <button
            onClick={() => handleNavClick("AI & Tech")}
            className="hover:text-lime-700 dark:hover:text-lime-400 transition-colors font-normal"
            type="button"
          >
            AI &amp; Tech
          </button>
          <button
            onClick={() => handleNavClick("Education")}
            className="hover:text-lime-700 dark:hover:text-lime-400 transition-colors font-normal"
            type="button"
          >
            Education
          </button>
          <button
            onClick={() => handleNavClick("Islam")}
            className="hover:text-lime-700 dark:hover:text-lime-400 transition-colors font-normal"
            type="button"
          >
            Islam
          </button>
          <button
            onClick={() => handleNavClick("Narsingdi")}
            className="hover:text-lime-700 dark:hover:text-lime-400 transition-colors font-normal"
            type="button"
          >
            Narsingdi
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Desktop Search Input */}
          <div className="relative hidden sm:block">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
              placeholder="Search stories..."
              className="w-36 md:w-48 lg:w-56 bg-slate-100 dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 focus:bg-white dark:focus:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full py-1.5 pl-8 pr-3 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-lime-500 dark:focus:border-lime-400 focus:ring-2 focus:ring-lime-100 dark:focus:ring-lime-500/20 transition-all"
            />
            <FaMagnifyingGlass className="absolute left-2.5 top-2 text-slate-400 dark:text-slate-500 text-[11px]" />
          </div>

          {/* Mobile Search Toggle Icon */}
          <button
            onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
            className="sm:hidden w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-all flex items-center justify-center shrink-0"
            title="Search"
            aria-label="Toggle mobile search"
            type="button"
          >
            <FaMagnifyingGlass className="text-xs" />
          </button>

          {/* Desktop Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="hidden sm:flex w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-lime-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-lime-300 dark:hover:border-lime-500/60 transition-all items-center justify-center shrink-0"
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            type="button"
          >
            {isDark ? (
              <FaSun className="text-xs text-amber-400" />
            ) : (
              <FaMoon className="text-xs text-slate-600" />
            )}
          </button>

          {/* Role-Based CTA: Only Admin can post/write */}
          {isAdmin ? (
            /* Admin view: Direct Dashboard Link */
            <Link
              href="/dashboard"
              className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full lime-cta-btn text-xs font-bold uppercase tracking-wider shadow-sm flex items-center gap-1.5 shrink-0"
              title="Admin Dashboard"
            >
              <FaWandMagicSparkles className="text-xs" />
              <span className="hidden sm:inline">Dashboard</span>
              <span className="sm:hidden">Admin</span>
            </Link>
          ) : (
            /* Reader view: Clean, discreet Admin Login lock icon button */
            <button
              onClick={openAdminModal}
              className="px-2.5 sm:px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-lime-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 hover:border-lime-300 dark:hover:border-lime-500/60 text-slate-700 dark:text-slate-200 hover:text-lime-800 dark:hover:text-lime-400 text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0"
              title="Admin Access (Publishing Controls)"
              type="button"
            >
              <FaLock className="text-[10px] text-lime-700 dark:text-lime-400" />
              <span className="hidden sm:inline font-mono text-[11px]">Admin</span>
            </button>
          )}

          {/* Mobile Menu Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-all flex items-center justify-center shrink-0"
            title="Navigation Menu"
            aria-label="Toggle mobile menu"
            type="button"
          >
            {mobileMenuOpen ? <FaXmark className="text-sm" /> : <FaBars className="text-xs" />}
          </button>
        </div>
      </header>

      {/* Mobile Slide-down Search Bar */}
      {mobileSearchOpen && (
        <div className="sm:hidden mt-2 pointer-events-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-2 shadow-lg">
            <div className="relative">
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
                placeholder="Search stories..."
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 pl-9 pr-3 text-base sm:text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-lime-500 dark:focus:border-lime-400"
              />
              <FaMagnifyingGlass className="absolute left-3 top-3 text-slate-400 dark:text-slate-500 text-xs" />
            </div>
          </div>
        </div>
      )}

      {/* Mobile Slide-down Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-2 pointer-events-auto">
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200 dark:border-slate-700/80 rounded-3xl p-5 shadow-xl space-y-4 text-left">
            <div className="flex flex-col space-y-1 text-sm font-normal text-slate-700 dark:text-slate-200">
              <Link
                href="/"
                onClick={() => handleNavClick("All")}
                className="p-2.5 rounded-xl hover:bg-lime-50 dark:hover:bg-slate-800 hover:text-lime-800 dark:hover:text-lime-400 transition flex items-center justify-between"
              >
                <span>Home</span>
                <FaArrowRight className="text-xs text-lime-700 dark:text-lime-400" />
              </Link>
              <button
                onClick={() => handleNavClick("AI & Tech")}
                className="p-2.5 rounded-xl hover:bg-lime-50 dark:hover:bg-slate-800 hover:text-lime-800 dark:hover:text-lime-400 transition flex items-center justify-between text-left"
                type="button"
              >
                <span>AI &amp; Tech</span>
                <FaArrowRight className="text-xs text-lime-700 dark:text-lime-400" />
              </button>
              <button
                onClick={() => handleNavClick("Education")}
                className="p-2.5 rounded-xl hover:bg-lime-50 dark:hover:bg-slate-800 hover:text-lime-800 dark:hover:text-lime-400 transition flex items-center justify-between text-left"
                type="button"
              >
                <span>Education</span>
                <FaArrowRight className="text-xs text-lime-700 dark:text-lime-400" />
              </button>
              <button
                onClick={() => handleNavClick("Islam")}
                className="p-2.5 rounded-xl hover:bg-lime-50 dark:hover:bg-slate-800 hover:text-lime-800 dark:hover:text-lime-400 transition flex items-center justify-between text-left"
                type="button"
              >
                <span>Islam</span>
                <FaArrowRight className="text-xs text-lime-700 dark:text-lime-400" />
              </button>
              <button
                onClick={() => handleNavClick("Narsingdi")}
                className="p-2.5 rounded-xl hover:bg-lime-50 dark:hover:bg-slate-800 hover:text-lime-800 dark:hover:text-lime-400 transition flex items-center justify-between text-left"
                type="button"
              >
                <span>Narsingdi</span>
                <FaArrowRight className="text-xs text-lime-700 dark:text-lime-400" />
              </button>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
              <button
                onClick={toggleTheme}
                className="px-3.5 py-2.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition shrink-0"
                title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                type="button"
              >
                {isDark ? (
                  <FaSun className="text-amber-400 text-xs" />
                ) : (
                  <FaMoon className="text-slate-600 text-xs" />
                )}
                <span>{isDark ? "Light" : "Dark"}</span>
              </button>

              {isAdmin ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 py-2.5 rounded-full lime-cta-btn text-xs font-bold uppercase text-center flex items-center justify-center gap-2 shadow-sm"
                >
                  <FaWandMagicSparkles />
                  <span>Open Admin Dashboard</span>
                </Link>
              ) : (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAdminModal();
                  }}
                  className="flex-1 py-2.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-lime-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 hover:border-lime-300 dark:hover:border-lime-500/60 text-slate-700 dark:text-slate-200 hover:text-lime-800 dark:hover:text-lime-400 text-xs font-bold flex items-center justify-center gap-2 transition"
                  type="button"
                >
                  <FaLock className="text-lime-700 dark:text-lime-400 text-xs" />
                  <span>Admin Login (Post with AI)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
