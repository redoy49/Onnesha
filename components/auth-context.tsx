"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useToast } from "./toast";

export type UserRole = "admin" | "reader";

interface AuthContextType {
  role: UserRole;
  isAdmin: boolean;
  isAuthLoading: boolean;
  lastAuthError: string | null;
  loginAsAdmin: (password?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  isAdminModalOpen: boolean;
  openAdminModal: () => void;
  closeAdminModal: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<UserRole>("reader");
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [lastAuthError, setLastAuthError] = useState<string | null>(null);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    // Remove any legacy client-side auth entries from older versions
    try {
      localStorage.removeItem("onnesha-admin-token");
      localStorage.removeItem("onnesha-user-role");
    } catch {}

    fetch("/api/auth/session", { credentials: "same-origin", cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        setRole(data?.authenticated ? "admin" : "reader");
      })
      .catch(() => {
        if (!active) return;
        setRole("reader");
      })
      .finally(() => {
        if (active) setIsAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const loginAsAdmin = useCallback(
    async (password?: string): Promise<boolean> => {
      if (!password || !password.trim()) {
        const msg = "Admin secret key is required.";
        setLastAuthError(msg);
        showToast(msg);
        return false;
      }

      setLastAuthError(null);
      try {
        const res = await fetch("/api/auth/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ password: password.trim() }),
        });
        const data = await res.json().catch(() => null);

        if (res.ok && data?.authenticated) {
          setRole("admin");
          setLastAuthError(null);
          setIsAdminModalOpen(false);
          showToast("Signed in as Admin. Full AI Studio unlocked!");
          return true;
        }

        const msg = data?.error || "Invalid admin secret. Access denied.";
        setLastAuthError(msg);
        showToast(msg);
        return false;
      } catch {
        const msg = "Unable to verify admin credentials. Please try again.";
        setLastAuthError(msg);
        showToast(msg);
        return false;
      }
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/session", {
        method: "DELETE",
        credentials: "same-origin",
      });
    } catch {}
    try {
      localStorage.removeItem("onnesha-admin-token");
      localStorage.removeItem("onnesha-user-role");
    } catch {}
    setRole("reader");
    setLastAuthError(null);
    showToast("Switched to Reader Mode. You have read-only access.");
  }, [showToast]);

  return (
    <AuthContext.Provider
      value={{
        role,
        isAdmin: role === "admin",
        isAuthLoading,
        lastAuthError,
        loginAsAdmin,
        logout,
        isAdminModalOpen,
        openAdminModal: () => {
          setLastAuthError(null);
          setIsAdminModalOpen(true);
        },
        closeAdminModal: () => {
          setLastAuthError(null);
          setIsAdminModalOpen(false);
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
