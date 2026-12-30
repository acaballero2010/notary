"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  Search,
  ChevronRight,
} from "lucide-react";
import {
  DOCUMENT_ELIGIBILITY,
  type DocumentEligibilityItem,
} from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function EligibilityChecker() {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>("poa");

  const filtered = DOCUMENT_ELIGIBILITY.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.category.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.examples.some((ex) => ex.toLowerCase().includes(q))
    );
  });

  const eligibleItems = filtered.filter((i) => i.eligible);
  const excludedItems = filtered.filter((i) => !i.eligible);
  const selectedItem: DocumentEligibilityItem | undefined =
    DOCUMENT_ELIGIBILITY.find((i) => i.id === selectedId) ?? eligibleItems[0];

  return (
    <section
      id="eligibility"
      className="py-16 sm:py-22 bg-[#FAF9F6] border-b border-stone-200"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9A7B2C] mb-2">
              Instrument Eligibility Index
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#0B1220]">
              Verify if your document qualifies for eNotarization
            </h2>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SPA, Affidavit, Deed, Will..."
              className="pl-9 bg-white border-stone-300"
              aria-label="Search document eligibility"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Ruled Legal Reference Index */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
              <div className="px-5 py-3 border-b border-stone-200 bg-stone-50/70 flex items-center justify-between">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#065F46] font-semibold">
                  Eligible Instruments ({eligibleItems.length})
                </span>
                <span className="font-mono text-[10.5px] text-stone-400">
                  REN &amp; IEN
                </span>
              </div>

              {eligibleItems.length === 0 ? (
                <div className="p-8 text-center text-sm text-stone-500">
                  No eligible categories match &ldquo;{query}&rdquo;.
                </div>
              ) : (
                <div className="divide-y divide-stone-100">
                  {eligibleItems.map((item) => {
                    const isSelected = selectedItem?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className={cn(
                          "w-full text-left px-5 py-4 flex items-center justify-between gap-4 transition-colors cursor-pointer",
                          isSelected
                            ? "bg-[#FAF9F6] border-l-2 border-l-[#0B1220]"
                            : "hover:bg-stone-50/70"
                        )}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2.5">
                            <span className="text-sm font-semibold text-[#0B1220]">
                              {item.category}
                            </span>
                            {item.recommendedAct && (
                              <span className="font-mono text-[10px] text-stone-500 uppercase">
                                · {item.recommendedAct}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-stone-500 mt-1 truncate">
                            {item.examples.join(" · ")}
                          </p>
                        </div>
                        <ChevronRight
                          className={cn(
                            "h-4 w-4 shrink-0 transition-transform",
                            isSelected
                              ? "text-[#0B1220] translate-x-0.5"
                              : "text-stone-300"
                          )}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Stark Statutory Exclusion Notice */}
            <div className="rounded-xl border border-red-200/90 bg-red-50/50 p-5 space-y-3.5">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-red-950">
                    Statutorily Excluded under A.M. No. 24-10-14-SC
                  </h3>
                  <p className="text-xs text-red-900/80 mt-0.5 leading-relaxed">
                    <strong>Notarial Wills</strong> and <strong>Depositions</strong> cannot be executed electronically and must follow traditional paper or judicial rules.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pl-7">
                {excludedItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={cn(
                      "text-left rounded-lg border bg-white px-3.5 py-2.5 transition-all cursor-pointer",
                      selectedItem?.id === item.id
                        ? "border-red-600 ring-1 ring-red-600"
                        : "border-red-200 hover:border-red-300"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#0B1220]">
                        {item.category}
                      </span>
                      <XCircle className="h-3.5 w-3.5 text-red-700 shrink-0" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Editorial Dossier Panel */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            {selectedItem && (
              <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-7 space-y-5 shadow-[0_14px_40px_-24px_rgba(11,18,32,0.12)]">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-stone-100">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-stone-400">
                    Rule Assessment
                  </span>
                  {selectedItem.eligible ? (
                    <Badge variant="verified">
                      <CheckCircle2 className="h-3 w-3" />
                      Eligible for REN / IEN
                    </Badge>
                  ) : (
                    <Badge variant="destructive">
                      <XCircle className="h-3 w-3" />
                      Excluded
                    </Badge>
                  )}
                </div>

                <div>
                  <h3 className="font-editorial text-2xl font-medium text-[#0B1220]">
                    {selectedItem.category}
                  </h3>
                  <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">
                    {selectedItem.description}
                  </p>
                </div>

                {selectedItem.recommendedAct && (
                  <div className="flex items-center justify-between rounded-lg border border-stone-200 bg-[#FAF9F6] px-4 py-3">
                    <span className="text-xs text-stone-500">
                      Recommended Act
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#0B1220]">
                      {selectedItem.recommendedAct}
                    </span>
                  </div>
                )}

                <div>
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-stone-400 mb-2.5">
                    Common Philippine Instruments
                  </p>
                  <ul className="space-y-2">
                    {selectedItem.examples.map((ex) => (
                      <li
                        key={ex}
                        className="flex items-center gap-2.5 text-sm text-stone-700"
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full shrink-0",
                            selectedItem.eligible
                              ? "bg-[#065F46]"
                              : "bg-red-600"
                          )}
                        />
                        {ex}
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className={cn(
                    "rounded-lg p-3.5 text-xs leading-relaxed border",
                    selectedItem.eligible
                      ? "bg-[#FAF9F6] border-stone-200 text-stone-700"
                      : "bg-red-50 border-red-200 text-red-900"
                  )}
                >
                  <strong className="text-[#0B1220]">Rule Note:</strong>{" "}
                  {selectedItem.ruleNote}
                </div>

                {selectedItem.eligible ? (
                  <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                    <Button asChild className="flex-1" variant="default">
                      <Link
                        href={`/book?service=REN&act=${encodeURIComponent(
                          selectedItem.recommendedAct || "Acknowledgment"
                        )}`}
                      >
                        Notarize Now
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button asChild variant="outline">
                      <Link href="/templates">Use Template</Link>
                    </Button>
                  </div>
                ) : (
                  <Button asChild className="w-full" variant="outline">
                    <Link href="/book?service=CONSULTATION">
                      Book Legal Consultation Instead
                    </Link>
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
