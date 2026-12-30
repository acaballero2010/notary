"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  LogIn,
  LogOut,
  FileCheck2,
  CalendarPlus,
  LayoutDashboard,
  FolderLock,
  FileText,
  Scale,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRole } from "@/lib/role-context";
import { useAuth } from "@/lib/auth-context";
import type { UserRole } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { AuthModal } from "@/components/auth/auth-modal";
import { NotarialSealMark } from "@/components/brand/notarial-seal-mark";

const ROLE_OPTIONS: {
  id: UserRole;
  label: string;
  defaultRoute: string;
}[] = [
  { id: "client", label: "Client", defaultRoute: "/" },
  { id: "enp", label: "ENP", defaultRoute: "/notary/dashboard" },
  { id: "enterprise", label: "Enterprise", defaultRoute: "/verify" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { role, setRole } = useRole();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Overview", icon: Scale },
    { href: "/book", label: "Book Notary", icon: CalendarPlus },
    { href: "/templates", label: "Templates", icon: FileText },
    { href: "/vault", label: "My Vault", icon: FolderLock },
    { href: "/notary/dashboard", label: "ENP Desk", icon: LayoutDashboard },
    { href: "/verify", label: "Verify", icon: FileCheck2 },
  ];

  const handleRoleSwitch = (nextRole: UserRole, defaultRoute: string) => {
    setRole(nextRole);
    router.push(defaultRoute);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-stone-200/90 bg-[#FAF9F6]/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Editorial Brand Mark */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <NotarialSealMark className="h-8 w-8 transition-transform duration-300 group-hover:rotate-12" />
            <div className="flex flex-col">
              <span className="font-editorial text-xl font-semibold tracking-tight text-[#0B1220] leading-none">
                Selyo<span className="italic text-[#9A7B2C]">.ph</span>
              </span>
              <span className="text-[9.5px] font-mono uppercase tracking-[0.14em] text-stone-500 mt-0.5">
                A.M. 24-10-14-SC
              </span>
            </div>
          </Link>

          {/* Desktop Navigation — clean underline indicator */}
          <nav className="hidden lg:flex items-center gap-1 h-full">
            {navLinks.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(
                      link.href.split("/").slice(0, 2).join("/")
                    );
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative h-full inline-flex items-center px-3 text-[13.5px] font-medium transition-colors",
                    active
                      ? "text-[#0B1220]"
                      : "text-stone-500 hover:text-[#0B1220]"
                  )}
                >
                  {link.label}
                  {active && (
                    <span className="absolute inset-x-3 bottom-0 h-[2px] bg-[#0B1220]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Minimal Role Switcher + Auth */}
          <div className="hidden md:flex items-center gap-3">
            <div
              className="inline-flex items-center rounded-md border border-stone-200 bg-stone-100/80 p-0.5"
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
                      "rounded px-2.5 py-1 text-[11.5px] font-medium transition-all cursor-pointer",
                      isSelected
                        ? "bg-white text-[#0B1220] shadow-2xs"
                        : "text-stone-500 hover:text-[#0B1220]"
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {user ? (
              <div className="hidden xl:flex items-center gap-2 pl-2 border-l border-stone-200">
                <span className="text-xs font-medium text-stone-700 max-w-[120px] truncate">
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
                variant="default"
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
            className="lg:hidden inline-flex items-center justify-center rounded-md p-2 text-stone-600 hover:bg-stone-100 hover:text-[#0B1220] cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-stone-200 bg-[#FAF9F6] px-4 pb-5 pt-3 shadow-lg">
          <div className="mb-3">
            <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-stone-500 mb-2">
              Portal Perspective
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
                      "rounded-md border px-2.5 py-2 text-xs font-medium transition-all cursor-pointer",
                      isSelected
                        ? "border-[#0B1220] bg-[#0B1220] text-white"
                        : "border-stone-200 bg-white text-stone-700"
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-0.5">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(
                      link.href.split("/").slice(0, 2).join("/")
                    );
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium",
                    active
                      ? "bg-stone-200/70 text-[#0B1220]"
                      : "text-stone-600 hover:bg-stone-100"
                  )}
                >
                  <Icon className="h-4 w-4 text-stone-500" />
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-stone-200 space-y-2">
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
            <Button asChild className="w-full" variant="default">
              <Link href="/book" onClick={() => setMobileOpen(false)}>
                Book Electronic Notarization
              </Link>
            </Button>
          </div>
        </div>
      )}
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
    </header>
  );
}
