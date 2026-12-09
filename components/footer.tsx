"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { FaDribbble, FaXTwitter, FaLinkedinIn, FaInstagram, FaBolt } from "react-icons/fa6";
import { useAuth } from "./auth-context";

export function Footer() {
  const { isAdmin, openAdminModal } = useAuth();

  return (
    <footer className="mt-auto border-t border-slate-200 dark:border-slate-800/70 py-10 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Logo & Tagline */}
          <div className="flex items-center gap-2 text-left">
            <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden shadow-xs bg-white dark:bg-slate-800 shrink-0 flex items-center justify-center">
              <Image
                src="/onnesha_logo.png"
                alt="Onnesha Logo"
                width={56}
                height={56}
                className="w-full h-full object-contain scale-125"
              />
            </div>
            <div>
              <span className="font-semibold text-lg sm:text-xl tracking-tight text-slate-800 dark:text-slate-100">
                ONNESHA
              </span>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-mono">
                AI-Powered Personal Tech Blog & Systems Architecture
              </p>
            </div>
          </div>

          {/* Social Icons */}
          <div className="flex items-center gap-3">
            <a
              href="https://dribbble.com"
              target="_blank"
              rel="noreferrer"
              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-lime-400 dark:hover:bg-lime-400 hover:text-slate-800 dark:hover:text-slate-800 hover:border-lime-400 dark:hover:border-lime-400 transition shadow-sm"
              title="Dribbble"
            >
              <FaDribbble className="text-sm" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noreferrer"
              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-lime-400 dark:hover:bg-lime-400 hover:text-slate-800 dark:hover:text-slate-800 hover:border-lime-400 dark:hover:border-lime-400 transition shadow-sm"
              title="X Social Network"
            >
              <FaXTwitter className="text-sm" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-lime-400 dark:hover:bg-lime-400 hover:text-slate-800 dark:hover:text-slate-800 hover:border-lime-400 dark:hover:border-lime-400 transition shadow-sm"
              title="LinkedIn"
            >
              <FaLinkedinIn className="text-sm" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-lime-400 dark:hover:bg-lime-400 hover:text-slate-800 dark:hover:text-slate-800 hover:border-lime-400 dark:hover:border-lime-400 transition shadow-sm"
              title="Instagram"
            >
              <FaInstagram className="text-sm" />
            </a>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-6 border-t border-slate-200 dark:border-slate-800/70 gap-4">
          <p>© {new Date().getFullYear()} Onnesha. All rights reserved. High-Contrast Personal Tech Blog.</p>
          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-6">
            <Link href="/" className="hover:text-lime-700 dark:hover:text-lime-400 transition">
              Home
            </Link>
            <Link href="/about" className="hover:text-lime-700 dark:hover:text-lime-400 transition">
              About
            </Link>
            <Link href="/contact" className="hover:text-lime-700 dark:hover:text-lime-400 transition">
              Contact &amp; Sponsor
            </Link>
            <Link href="/privacy" className="hover:text-lime-700 dark:hover:text-lime-400 transition">
              Privacy Policy
            </Link>
            {isAdmin ? (
              <Link href="/dashboard" className="text-lime-700 dark:text-lime-400 font-bold hover:underline transition flex items-center gap-1">
                <FaBolt className="text-xs" />
                <span>Admin Dashboard</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={openAdminModal}
                className="hover:text-lime-700 dark:hover:text-lime-400 transition"
              >
                Admin Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
