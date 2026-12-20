"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { DashboardHorizontalLineIcon } from "./icons/dashboard-icon";
import { SearchIcon } from "./icons/search-icon";
import { SunIcon } from "./icons/sun-icon";
import { MoonIcon } from "./icons/moon-icon";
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
  const { isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const handleNavClick = (category?: string) => {
    if (category) {
      if (onCategorySelect) {
        onCategorySelect(category);
      } else {
        router.push(category === "All" ? "/" : `/?category=${encodeURIComponent(category)}`);
      }
    }
    setMobileMenuOpen(false);
    setSearchOpen(false);
  };

  return (
    <div
      suppressHydrationWarning
      className={`${
        stickyMobile ? "sticky" : "static sm:sticky"
      } top-3 sm:top-4 z-40 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pointer-events-none`}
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
            <span className="font-medium text-base sm:text-lg tracking-tight text-slate-800 dark:text-slate-100">
              ONNESHA
            </span>
          </div>
        </Link>

        {/* Desktop Central Navigation Links */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-normal text-slate-700 dark:text-slate-300">
          <Link href="/" onClick={() => handleNavClick("All")} className="hover:text-lime-700 dark:hover:text-lime-400 transition-colors">
            Home
          </Link>
          <Link
            href="/category/ai-tech"
            onClick={(e) => {
              if (onCategorySelect) {
                e.preventDefault();
                handleNavClick("AI & Tech");
              }
            }}
            className="hover:text-lime-700 dark:hover:text-lime-400 transition-colors font-normal"
          >
            AI &amp; Tech
          </Link>
          <Link
            href="/category/education"
            onClick={(e) => {
              if (onCategorySelect) {
                e.preventDefault();
                handleNavClick("Education");
              }
            }}
            className="hover:text-lime-700 dark:hover:text-lime-400 transition-colors font-normal"
          >
            Education
          </Link>
          <Link
            href="/category/islam"
            onClick={(e) => {
              if (onCategorySelect) {
                e.preventDefault();
                handleNavClick("Islam");
              }
            }}
            className="hover:text-lime-700 dark:hover:text-lime-400 transition-colors font-normal"
          >
            Islam
          </Link>
          <Link
            href="/category/narsingdi"
            onClick={(e) => {
              if (onCategorySelect) {
                e.preventDefault();
                handleNavClick("Narsingdi");
              }
            }}
            className="hover:text-lime-700 dark:hover:text-lime-400 transition-colors font-normal"
          >
            Narsingdi
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Search Toggle Icon Button (Desktop & Mobile) */}
          <button
            onClick={() => {
              setSearchOpen((prev) => !prev);
              setMobileMenuOpen(false);
            }}
            className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-lime-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-lime-300 dark:hover:border-lime-500/60 transition-all flex items-center justify-center shrink-0"
            title="Search stories"
            aria-label="Toggle search"
            aria-expanded={searchOpen}
            type="button"
          >
            {searchOpen ? (
              <X className="w-4 h-4" strokeWidth={2} />
            ) : (
              <SearchIcon size={16} />
            )}
          </button>

          {/* Theme Toggle Button (Desktop & Mobile) */}
          <button
            onClick={toggleTheme}
            className="flex w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-lime-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-lime-300 dark:hover:border-lime-500/60 transition-all items-center justify-center shrink-0"
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            type="button"
          >
            {isDark ? (
              <SunIcon size={16} className="text-amber-400" />
            ) : (
              <MoonIcon size={15} className="text-slate-600" />
            )}
          </button>

          {/* Show Dashboard shortcut on desktop only when authenticated as Admin (mobile drawer has it) */}
          {isAdmin && (
            <div className="hidden md:block shrink-0">
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-full lime-cta-btn text-xs font-normal shadow-sm items-center gap-1.5"
                title="Admin Dashboard"
              >
                <DashboardHorizontalLineIcon size={14} className="shrink-0" />
                <span>Dashboard</span>
              </Link>
            </div>
          )}

          {/* Mobile Menu Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-all flex items-center justify-center shrink-0"
            title="Navigation Menu"
            aria-label="Toggle mobile menu"
            type="button"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" strokeWidth={2} /> : <Menu className="w-4 h-4" strokeWidth={2} />}
          </button>
        </div>
      </header>

      {/* Slide-down Search Bar (Desktop & Mobile) */}
      {searchOpen && (
        <div className="mt-2 flex justify-end pointer-events-auto">
          <div className="w-full sm:max-w-md bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-slate-700/80 rounded-2xl p-2 shadow-lg">
            <div className="relative">
              <SearchIcon
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"
              />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setSearchOpen(false);
                }}
                placeholder="Search stories (e.g. AI, Education, Narsingdi)..."
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 pl-10 pr-9 text-sm sm:text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-lime-500 dark:focus:border-lime-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange && onSearchChange("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={2} />
                </button>
              )}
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
                <ArrowRight className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400" strokeWidth={2} />
              </Link>
              <Link
                href="/category/ai-tech"
                onClick={(e) => {
                  if (onCategorySelect) {
                    e.preventDefault();
                    handleNavClick("AI & Tech");
                  } else {
                    setMobileMenuOpen(false);
                  }
                }}
                className="p-2.5 rounded-xl hover:bg-lime-50 dark:hover:bg-slate-800 hover:text-lime-800 dark:hover:text-lime-400 transition flex items-center justify-between text-left"
              >
                <span>AI &amp; Tech</span>
                <ArrowRight className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400" strokeWidth={2} />
              </Link>
              <Link
                href="/category/education"
                onClick={(e) => {
                  if (onCategorySelect) {
                    e.preventDefault();
                    handleNavClick("Education");
                  } else {
                    setMobileMenuOpen(false);
                  }
                }}
                className="p-2.5 rounded-xl hover:bg-lime-50 dark:hover:bg-slate-800 hover:text-lime-800 dark:hover:text-lime-400 transition flex items-center justify-between text-left"
              >
                <span>Education</span>
                <ArrowRight className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400" strokeWidth={2} />
              </Link>
              <Link
                href="/category/islam"
                onClick={(e) => {
                  if (onCategorySelect) {
                    e.preventDefault();
                    handleNavClick("Islam");
                  } else {
                    setMobileMenuOpen(false);
                  }
                }}
                className="p-2.5 rounded-xl hover:bg-lime-50 dark:hover:bg-slate-800 hover:text-lime-800 dark:hover:text-lime-400 transition flex items-center justify-between text-left"
              >
                <span>Islam</span>
                <ArrowRight className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400" strokeWidth={2} />
              </Link>
              <Link
                href="/category/narsingdi"
                onClick={(e) => {
                  if (onCategorySelect) {
                    e.preventDefault();
                    handleNavClick("Narsingdi");
                  } else {
                    setMobileMenuOpen(false);
                  }
                }}
                className="p-2.5 rounded-xl hover:bg-lime-50 dark:hover:bg-slate-800 hover:text-lime-800 dark:hover:text-lime-400 transition flex items-center justify-between text-left"
              >
                <span>Narsingdi</span>
                <ArrowRight className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400" strokeWidth={2} />
              </Link>
            </div>

            {isAdmin && (
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 rounded-full lime-cta-btn text-xs font-normal text-center flex items-center justify-center gap-2 shadow-sm"
                >
                  <DashboardHorizontalLineIcon size={14} className="shrink-0" />
                  <span>Open Admin Dashboard</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
