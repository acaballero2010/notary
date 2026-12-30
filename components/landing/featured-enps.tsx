"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { MapPin, Star, Clock, ArrowRight, ShieldCheck } from "lucide-react";
import { ENP_LIST } from "@/lib/mock-data";
import { cn, formatPHP } from "@/lib/utils";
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
];

export function FeaturedENPs() {
  const [specialty, setSpecialty] = useState("All Specialties");
  const [availableOnly, setAvailableOnly] = useState(false);

  const filteredEnps = useMemo(() => {
    return ENP_LIST.filter((enp) => {
      if (
        specialty !== "All Specialties" &&
        !enp.specialties.includes(specialty)
      ) {
        return false;
      }
      if (availableOnly && !enp.availableToday) {
        return false;
      }
      return true;
    });
  }, [specialty, availableOnly]);

  return (
    <section className="py-16 sm:py-22 bg-white border-b border-stone-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9A7B2C] mb-2">
              Commissioned Directory
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#0B1220]">
              Electronic Notaries Public
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              Vetted against the Supreme Court Roll of Attorneys, IBP good standing, and active electronic notarial commissions.
            </p>
          </div>

          <label className="inline-flex items-center gap-2.5 text-xs font-medium text-stone-700 cursor-pointer shrink-0">
            <Switch
              checked={availableOnly}
              onCheckedChange={setAvailableOnly}
            />
            <span>Available Today (PHT)</span>
          </label>
        </div>

        {/* Clean Horizontal Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 mb-8 pb-4 border-b border-stone-200">
          {SPECIALTIES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpecialty(s)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                specialty === s
                  ? "bg-[#0B1220] text-white"
                  : "text-stone-600 hover:bg-stone-100 hover:text-[#0B1220]"
              )}
            >
              {s}
            </button>
          ))}
        </div>

        {filteredEnps.length === 0 ? (
          <div className="rounded-xl border border-dashed border-stone-300 bg-[#FAF9F6] p-12 text-center">
            <p className="text-sm font-medium text-[#0B1220]">
              No commissioned ENPs match your selected filters.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setSpecialty("All Specialties");
                setAvailableOnly(false);
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEnps.map((enp) => (
              <div
                key={enp.id}
                className="group rounded-xl border border-stone-200 bg-[#FAF9F6]/60 p-6 hover:bg-white hover:border-stone-300 hover:shadow-[0_14px_34px_-22px_rgba(11,18,32,0.16)] transition-all flex flex-col"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Refined Monochrome / Brass-Rimmed Monogram */}
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#9A7B2C]/40 bg-[#0B1220] font-editorial text-sm font-medium text-[#FAF9F6]">
                      {enp.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm font-semibold text-[#0B1220] truncate">
                          {enp.name}
                        </h3>
                        <ShieldCheck className="h-3.5 w-3.5 text-[#065F46] shrink-0" />
                      </div>
                      <p className="font-mono text-[10.5px] text-stone-500 tabular-nums mt-0.5">
                        Roll #{enp.rollNo} · {enp.ibpChapter}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#0B1220] tabular-nums shrink-0">
                    <Star className="h-3 w-3 fill-[#9A7B2C] text-[#9A7B2C]" />
                    {enp.rating.toFixed(1)}
                  </span>
                </div>

                <p className="text-xs text-stone-600 mt-3.5 leading-relaxed">
                  {enp.specialties.join(" · ")}
                </p>

                <div className="mt-4 pt-3.5 border-t border-stone-200/80 space-y-1.5 text-xs text-stone-600 flex-1">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                    <span className="truncate">{enp.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                    <span
                      className={
                        enp.availableToday
                          ? "text-[#065F46] font-medium"
                          : "text-stone-600"
                      }
                    >
                      Next: {enp.nextSlot}
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-stone-200/80 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-stone-400">
                      REN Fee
                    </p>
                    <p className="font-editorial text-xl font-medium text-[#0B1220] tabular-nums">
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
