"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShieldCheck,
  Menu,
  X,
  User,
  Scale,
  Building2,
  FileCheck2,
  CalendarPlus,
  LayoutDashboard,
  Video,
  LogIn,
  LogOut,
  FolderLock,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRole } from "@/lib/role-context";
import { useAuth } from "@/lib/auth-context";
import type { UserRole } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { AuthModal } from "@/components/auth/auth-modal";

const ROLE_OPTIONS: { id: UserRole; label: string; shortLabel: string; icon: React.ReactNode; defaultRoute: string }[] = [
  { id: "client", label: "Client View", shortLabel: "Client", icon: <User className="h-3.5 w-3.5" />, defaultRoute: "/" },
  { id: "enp", label: "ENP View", shortLabel: "ENP", icon: <Scale className="h-3.5 w-3.5" />, defaultRoute: "/notary/dashboard" },
  { id: "enterprise", label: "Enterprise View", shortLabel: "Enterprise", icon: <Building2 className="h-3.5 w-3.5" />, defaultRoute: "/verify" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { role, setRole } = useRole();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Overview", icon: ShieldCheck },
    { href: "/book", label: "Book Notary", icon: CalendarPlus },
    { href: "/templates", label: "Templates", icon: FileText },
    { href: "/vault", label: "My Vault", icon: FolderLock },
    { href: "/notary/dashboard", label: "ENP Workspace", icon: LayoutDashboard },
    { href: "/verify", label: "Verify", icon: FileCheck2 },
  ];

  const handleRoleSwitch = (nextRole: UserRole, defaultRoute: string) => {
    setRole(nextRole);
    router.push(defaultRoute);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md">
      {/* Top compliance micro-bar */}
      <div className="bg-slate-900 text-slate-200 text-[11px] py-1.5 px-4">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 truncate">
            <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
            <span className="truncate">
              Aligned with Supreme Court <strong className="text-white font-semibold">A.M. No. 24-10-14-SC</strong> (2025 Rules on Electronic Notarization)
            </span>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 text-slate-400 tabular-nums shrink-0">
            Philippine Standard Time (UTC+8)
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs group-hover:bg-blue-700 transition-colors">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-slate-900 leading-none">
                Selyo<span className="text-blue-700">.PH</span>
              </span>
              <span className="text-[10px] font-medium text-slate-500 tracking-wide uppercase mt-0.5">
                eNotarization Platform
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href.split("/").slice(0, 2).join("/"));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    active
                      ? "bg-slate-100 text-slate-900"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Role Switcher (Desktop) */}
          <div className="hidden md:flex items-center gap-2">
            <div
              className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5"
              role="group"
              aria-label="Portal Role Switcher"
            >
              {ROLE_OPTIONS.map((opt) => {
                const isSelected = role === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleRoleSwitch(opt.id, opt.defaultRoute)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all cursor-pointer",
                      isSelected
                        ? "bg-white text-slate-900 shadow-2xs ring-1 ring-slate-200"
                        : "text-slate-500 hover:text-slate-900"
                    )}
                  >
                    {opt.icon}
                    <span>{opt.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {user ? (
              <div className="hidden xl:flex items-center gap-2 pl-2 border-l border-slate-200">
                <span className="text-xs font-medium text-slate-700 max-w-[120px] truncate">
                  {user.displayName || user.email}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => logout()}
                  title="Sign out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setAuthOpen(true)}
                className="hidden xl:inline-flex"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </Button>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg">
          <div className="mb-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Switch Portal View
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {ROLE_OPTIONS.map((opt) => {
                const isSelected = role === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleRoleSwitch(opt.id, opt.defaultRoute)}
                    className={cn(
                      "flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-all cursor-pointer",
                      isSelected
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-700"
                    )}
                  >
                    {opt.icon}
                    <span>{opt.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href.split("/").slice(0, 2).join("/"));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium",
                    active
                      ? "bg-slate-100 text-slate-900"
                      : "text-slate-600 hover:bg-slate-50"
                  )}
                >
                  <Icon className="h-4 w-4 text-slate-500" />
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
            {user ? (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => {
                  logout();
                  setMobileOpen(false);
                }}
              >
                <LogOut className="h-4 w-4" />
                Sign Out ({user.email})
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => {
                  setMobileOpen(false);
                  setAuthOpen(true);
                }}
              >
                <LogIn className="h-4 w-4" />
                Sign In / Create Account
              </Button>
            )}
            <Button asChild className="w-full" variant="blue">
              <Link href="/book" onClick={() => setMobileOpen(false)}>
                Book a Notary (REN / IEN)
              </Link>
            </Button>
          </div>
        </div>
      )}
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
    </header>
  );
}
