"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  MapPin,
  Star,
  ShieldCheck,
  Clock,
  ArrowRight,
  SlidersHorizontal,
} from "lucide-react";
import { ENP_LIST } from "@/lib/mock-data";
import { formatPHP } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

const SPECIALTIES = [
  "All Specialties",
  "Corporate & SEC",
  "Real Estate Deeds",
  "Powers of Attorney",
  "Affidavits & Jurats",
  "Commercial Contracts",
  "Banking & Finance",
  "Academic & HR",
];

export function FeaturedENPs() {
  const [specialty, setSpecialty] = useState("All Specialties");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [minRating, setMinRating] = useState<number>(0);

  const filteredEnps = useMemo(() => {
    return ENP_LIST.filter((enp) => {
      if (specialty !== "All Specialties" && !enp.specialties.includes(specialty)) {
        return false;
      }
      if (availableOnly && !enp.availableToday) {
        return false;
      }
      if (enp.rating < minRating) {
        return false;
      }
      return true;
    });
  }, [specialty, availableOnly, minRating]);

  return (
    <section className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-2">
              Commissioned Directory
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Featured Electronic Notaries Public (ENPs)
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              All ENPs hold active Philippine Roll of Attorneys standing, IBP good standing, and Supreme Court electronic notarial commissions.
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                aria-label="Filter by specialty"
                className="text-xs font-medium text-slate-700 bg-transparent focus:outline-none cursor-pointer"
              >
                {SPECIALTIES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="h-4 w-px bg-slate-200" />

            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              aria-label="Filter by rating"
              className="text-xs font-medium text-slate-700 bg-transparent focus:outline-none cursor-pointer"
            >
              <option value={0}>Any Rating</option>
              <option value={4.9}>4.9+ Stars</option>
              <option value={5.0}>5.0 Stars Only</option>
            </select>

            <div className="h-4 w-px bg-slate-200" />

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <Switch
                checked={availableOnly}
                onCheckedChange={setAvailableOnly}
              />
              <span>Available Today</span>
            </label>
          </div>
        </div>

        {filteredEnps.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-sm font-medium text-slate-900">
              No ENPs match your selected filters.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Try clearing the specialty or rating filter to see all commissioned notaries.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setSpecialty("All Specialties");
                setAvailableOnly(false);
                setMinRating(0);
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredEnps.map((enp) => (
              <div
                key={enp.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col"
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${enp.avatarBg}`}
                  >
                    {enp.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-sm font-semibold text-slate-900 truncate">
                        {enp.name}
                      </h3>
                      <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {enp.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 text-[11px] text-slate-500 tabular-nums">
                      <span>Roll #{enp.rollNo}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5 text-slate-700 font-semibold">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {enp.rating.toFixed(1)}
                      </span>
                      <span>({enp.completedActs} acts)</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {enp.specialties.map((spec) => (
                    <Badge key={spec} variant="secondary" className="text-[11px] font-normal">
                      {spec}
                    </Badge>
                  ))}
                </div>

                <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2 text-xs text-slate-600 flex-1">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{enp.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className={enp.availableToday ? "text-emerald-700 font-medium" : "text-slate-600"}>
                      Next: {enp.nextSlot}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">
                      REN Fee
                    </p>
                    <p className="text-base font-bold text-slate-900 tabular-nums">
                      {formatPHP(enp.fees.REN)}
                    </p>
                  </div>
                  <Button asChild size="sm" variant="default">
                    <Link href={`/book?enp=${enp.id}&service=REN`}>
                      Book ENP
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
