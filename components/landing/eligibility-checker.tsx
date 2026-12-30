"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  Search,
  FileText,
} from "lucide-react";
import { DOCUMENT_ELIGIBILITY, type DocumentEligibilityItem } from "@/lib/mock-data";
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
    <section id="eligibility" className="py-16 sm:py-20 bg-white border-b border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-2">
              Interactive Document Eligibility Checker
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Check if your document qualifies for eNotarization
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Select a document category or search by instrument name (e.g., SPA, Affidavit of Loss, Deed of Sale, Will).
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search document type..."
              className="pl-9"
              aria-label="Search document eligibility"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Cards Grid */}
          <div className="lg:col-span-8 space-y-6">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-3 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Eligible for REN &amp; IEN ({eligibleItems.length})
              </h3>
              {eligibleItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                  No eligible categories match &ldquo;{query}&rdquo;.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {eligibleItems.map((item) => {
                    const isSelected = selectedItem?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className={cn(
                          "text-left rounded-xl border p-4 transition-all cursor-pointer",
                          isSelected
                            ? "border-blue-600 bg-blue-50/40 ring-1 ring-blue-600"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60"
                        )}
                      >
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <span className="text-sm font-semibold text-slate-900">
                            {item.category}
                          </span>
                          <Badge variant="verified" className="shrink-0 text-[10px]">
                            Eligible
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2 mb-2.5">
                          {item.description}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {item.examples.slice(0, 2).map((ex) => (
                            <span
                              key={ex}
                              className="inline-block rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600"
                            >
                              {ex}
                            </span>
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Excluded Statutory Notice */}
            <div className="rounded-xl border border-red-200 bg-red-50/60 p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                <div className="space-y-3 flex-1">
                  <div>
                    <h3 className="text-sm font-semibold text-red-900">
                      Excluded Documents under A.M. No. 24-10-14-SC
                    </h3>
                    <p className="text-xs text-red-800/90 mt-0.5 leading-relaxed">
                      Under the 2025 Rules on Electronic Notarization, <strong>Notarial Wills</strong> and <strong>Depositions</strong> cannot be notarized electronically and must be executed via traditional paper notarization or judicial procedure.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {excludedItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className={cn(
                          "text-left rounded-lg border bg-white p-3 transition-all cursor-pointer",
                          selectedItem?.id === item.id
                            ? "border-red-500 ring-1 ring-red-500"
                            : "border-red-200 hover:border-red-300"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900">
                            {item.category}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-700">
                            <XCircle className="h-3 w-3" />
                            Excluded
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1">
                          {item.examples.join(" · ")}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Detail Inspector Panel */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            {selectedItem && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-700" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Eligibility Assessment
                    </span>
                  </div>
                  {selectedItem.eligible ? (
                    <Badge variant="verified">
                      <CheckCircle2 className="h-3 w-3" />
                      Eligible
                    </Badge>
                  ) : (
                    <Badge variant="destructive">
                      <XCircle className="h-3 w-3" />
                      Not Eligible
                    </Badge>
                  )}
                </div>

                <div>
                  <h4 className="text-lg font-bold text-slate-900">
                    {selectedItem.category}
                  </h4>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    {selectedItem.description}
                  </p>
                </div>

                {selectedItem.recommendedAct && (
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <p className="text-[11px] font-medium text-slate-500">
                      Recommended Notarial Act
                    </p>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">
                      {selectedItem.recommendedAct}
                    </p>
                  </div>
                )}

                <div>
                  <p className="text-xs font-semibold text-slate-700 mb-2">
                    Common Philippine Instruments
                  </p>
                  <ul className="space-y-1.5">
                    {selectedItem.examples.map((ex) => (
                      <li
                        key={ex}
                        className="flex items-center gap-2 text-xs text-slate-600"
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full shrink-0",
                            selectedItem.eligible ? "bg-emerald-500" : "bg-red-500"
                          )}
                        />
                        {ex}
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className={cn(
                    "rounded-lg p-3 text-xs leading-relaxed border",
                    selectedItem.eligible
                      ? "bg-blue-50/70 border-blue-200 text-blue-900"
                      : "bg-red-50 border-red-200 text-red-900"
                  )}
                >
                  <strong>Rule Note:</strong> {selectedItem.ruleNote}
                </div>

                {selectedItem.eligible ? (
                  <Button asChild className="w-full" variant="blue">
                    <Link
                      href={`/book?service=REN&act=${encodeURIComponent(
                        selectedItem.recommendedAct || "Acknowledgment"
                      )}`}
                    >
                      Notarize this Document
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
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
