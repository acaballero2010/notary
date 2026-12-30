"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileBadge2,
  Lock,
  Scale,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ENPCredentialRecord {
  id: string;
  name: string;
  rollNo: string;
  commissionNo: string;
  commissionExpiry: string;
  ibpChapter: string;
  ibpOrNo: string;
  ptrNo: string;
  mcleCompliance: string;
  pnpkiSerial: string;
  status: "Active" | "Pending Review" | "Expired — Locked";
}

const INITIAL_CREDENTIALS: ENPCredentialRecord[] = [
  {
    id: "enp-1",
    name: "Atty. Maria Clara S. Reyes",
    rollNo: "68412",
    commissionNo: "MKT-ENP-2025-0418",
    commissionExpiry: "2027-12-31",
    ibpChapter: "IBP Makati Chapter",
    ibpOrNo: "IBP-2026-441920",
    ptrNo: "MKT-8829104 (Jan 2026)",
    mcleCompliance: "MCLE VIII-0014821",
    pnpkiSerial: "PNPKI-PH-68412-0418",
    status: "Active",
  },
  {
    id: "enp-2",
    name: "Atty. Rafael D. Bautista",
    rollNo: "64109",
    commissionNo: "TGG-ENP-2025-0192",
    commissionExpiry: "2027-12-31",
    ibpChapter: "IBP Taguig Chapter",
    ibpOrNo: "IBP-2026-391022",
    ptrNo: "TGG-7741209 (Jan 2026)",
    mcleCompliance: "MCLE VIII-0009124",
    pnpkiSerial: "PNPKI-PH-64109-0192",
    status: "Active",
  },
  {
    id: "enp-pending-1",
    name: "Atty. Bianca Sofia M. Pangilinan",
    rollNo: "75890",
    commissionNo: "QC-ENP-2026-0712",
    commissionExpiry: "2028-12-31",
    ibpChapter: "IBP Quezon City Chapter",
    ibpOrNo: "IBP-2026-510443",
    ptrNo: "QC-9102844 (Feb 2026)",
    mcleCompliance: "MCLE VIII-0022901",
    pnpkiSerial: "PNPKI-PH-75890-0712",
    status: "Pending Review",
  },
  {
    id: "enp-expired-1",
    name: "Atty. Ernesto V. Salazar",
    rollNo: "54210",
    commissionNo: "MNL-ENP-2024-0088",
    commissionExpiry: "2025-12-31",
    ibpChapter: "IBP Manila I Chapter",
    ibpOrNo: "IBP-2025-118204",
    ptrNo: "MNL-4410293 (Jan 2025)",
    mcleCompliance: "MCLE VII-0041209",
    pnpkiSerial: "PNPKI-PH-54210-0088",
    status: "Expired — Locked",
  },
];

export function ENPOnboardingPortal() {
  const [records, setRecords] = useState<ENPCredentialRecord[]>(INITIAL_CREDENTIALS);
  const [submitted, setSubmitted] = useState(false);

  // Application form state
  const [form, setForm] = useState({
    name: "",
    rollNo: "",
    commissionNo: "",
    commissionExpiry: "2028-12-31",
    ibpChapter: "IBP Makati Chapter",
    ibpOrNo: "",
    ptrNo: "",
    mcleCompliance: "",
  });

  const updateStatus = (id: string, status: ENPCredentialRecord["status"]) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const isExpired = new Date(form.commissionExpiry).getTime() < Date.now();
    const newRec: ENPCredentialRecord = {
      id: `enp-${Date.now()}`,
      name: form.name.trim(),
      rollNo: form.rollNo.trim(),
      commissionNo: form.commissionNo.trim().toUpperCase(),
      commissionExpiry: form.commissionExpiry,
      ibpChapter: form.ibpChapter.trim(),
      ibpOrNo: form.ibpOrNo.trim(),
      ptrNo: form.ptrNo.trim(),
      mcleCompliance: form.mcleCompliance.trim(),
      pnpkiSerial: `PNPKI-PH-${form.rollNo.trim()}-${form.commissionNo.trim().slice(-4)}`,
      status: isExpired ? "Expired — Locked" : "Pending Review",
    };
    setRecords((prev) => [newRec, ...prev]);
    setSubmitted(true);
    setForm({
      name: "",
      rollNo: "",
      commissionNo: "",
      commissionExpiry: "2028-12-31",
      ibpChapter: "IBP Makati Chapter",
      ibpOrNo: "",
      ptrNo: "",
      mcleCompliance: "",
    });
  };

  return (
    <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/notary/dashboard">
                <ArrowLeft className="h-3.5 w-3.5" />
                ENP Workspace
              </Link>
            </Button>
            <Badge variant="compliant">
              <Scale className="h-3 w-3" />
              A.M. No. 24-10-14-SC Credential Registry
            </Badge>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#0B1220] mt-2">
            ENP Onboarding &amp; Commission Verification
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Verify Supreme Court Roll standing, Electronic Notarial Commissions, IBP/PTR/MCLE compliance, and enforce automatic expiry lockouts.
          </p>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs">
          <p className="text-xs text-stone-500">Active Commissioned ENPs</p>
          <p className="text-2xl font-bold text-[#065F46] mt-1 tabular-nums">
            {records.filter((r) => r.status === "Active").length}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs">
          <p className="text-xs text-stone-500">Pending Credential Review</p>
          <p className="text-2xl font-bold text-amber-700 mt-1 tabular-nums">
            {records.filter((r) => r.status === "Pending Review").length}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs">
          <p className="text-xs text-stone-500">Expired / Auto-Locked</p>
          <p className="text-2xl font-bold text-red-700 mt-1 tabular-nums">
            {records.filter((r) => r.status === "Expired — Locked").length}
          </p>
        </div>
      </div>

      <Tabs defaultValue="registry" className="w-full">
        <TabsList>
          <TabsTrigger value="registry" className="gap-1.5">
            <FileBadge2 className="h-3.5 w-3.5" />
            Commission Registry ({records.length})
          </TabsTrigger>
          <TabsTrigger value="apply" className="gap-1.5">
            <UserPlus className="h-3.5 w-3.5" />
            Apply as Commissioned ENP
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: Registry & Expiry Lockout */}
        <TabsContent value="registry" className="space-y-3">
          {records.map((rec) => {
            const isLocked = rec.status === "Expired — Locked";
            return (
              <div
                key={rec.id}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        rec.status === "Active"
                          ? "verified"
                          : rec.status === "Pending Review"
                          ? "warning"
                          : "destructive"
                      }
                    >
                      {rec.status === "Active" ? (
                        <ShieldCheck className="h-3 w-3" />
                      ) : isLocked ? (
                        <Lock className="h-3 w-3" />
                      ) : (
                        <AlertTriangle className="h-3 w-3" />
                      )}
                      {rec.status}
                    </Badge>
                    <span className="font-mono text-xs font-semibold text-stone-700 tabular-nums">
                      Roll #{rec.rollNo} · {rec.commissionNo}
                    </span>
                  </div>

                  <h2 className="text-base font-bold text-[#0B1220]">
                    {rec.name}
                  </h2>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-600 tabular-nums">
                    <span>
                      <strong>Expiry:</strong> {rec.commissionExpiry}
                    </span>
                    <span>
                      <strong>IBP:</strong> {rec.ibpChapter} ({rec.ibpOrNo})
                    </span>
                    <span>
                      <strong>PTR:</strong> {rec.ptrNo}
                    </span>
                    <span>
                      <strong>MCLE:</strong> {rec.mcleCompliance}
                    </span>
                  </div>

                  <p className="font-mono text-[11px] text-stone-500">
                    PNPKI Cert Serial: {rec.pnpkiSerial}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {rec.status !== "Active" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="emerald"
                      onClick={() => updateStatus(rec.id, "Active")}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve Commission
                    </Button>
                  )}
                  {!isLocked && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatus(rec.id, "Expired — Locked")}
                    >
                      <ShieldAlert className="h-3.5 w-3.5 text-red-600" />
                      Lock / Expire
                    </Button>
                  )}
                  {isLocked && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
                      <XCircle className="h-3.5 w-3.5" />
                      Sealing API Blocked (403)
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </TabsContent>

        {/* TAB 2: Apply as Commissioned ENP */}
        <TabsContent value="apply">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 max-w-2xl space-y-5 shadow-2xs">
            <div>
              <h2 className="text-lg font-bold text-[#0B1220]">
                Register as a Commissioned Electronic Notary Public
              </h2>
              <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                Submit your Supreme Court Roll, Electronic Notarial Commission, IBP Good Standing, PTR, and MCLE details for verification.
              </p>
            </div>

            {submitted && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#065F46] shrink-0" />
                <span>
                  Application submitted! Switch to the <strong>Commission Registry</strong> tab to review and approve.
                </span>
              </div>
            )}

            <form onSubmit={handleApply} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-stone-700 block mb-1">
                  Full Name (as in Roll of Attorneys)
                </label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Atty. Juan Miguel R. Santos"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">
                  Roll of Attorneys No.
                </label>
                <Input
                  required
                  value={form.rollNo}
                  onChange={(e) => setForm({ ...form, rollNo: e.target.value })}
                  placeholder="e.g. 74219"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">
                  Electronic Notarial Commission No.
                </label>
                <Input
                  required
                  value={form.commissionNo}
                  onChange={(e) =>
                    setForm({ ...form, commissionNo: e.target.value })
                  }
                  placeholder="e.g. MKT-ENP-2026-0911"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">
                  Commission Expiry Date
                </label>
                <Input
                  type="date"
                  required
                  value={form.commissionExpiry}
                  onChange={(e) =>
                    setForm({ ...form, commissionExpiry: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">
                  IBP Chapter
                </label>
                <Input
                  required
                  value={form.ibpChapter}
                  onChange={(e) =>
                    setForm({ ...form, ibpChapter: e.target.value })
                  }
                  placeholder="IBP Makati Chapter"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">
                  IBP Official Receipt No. (Current Year)
                </label>
                <Input
                  required
                  value={form.ibpOrNo}
                  onChange={(e) => setForm({ ...form, ibpOrNo: e.target.value })}
                  placeholder="IBP-2026-501922"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">
                  PTR No. &amp; Place Issued
                </label>
                <Input
                  required
                  value={form.ptrNo}
                  onChange={(e) => setForm({ ...form, ptrNo: e.target.value })}
                  placeholder="MKT-9012831 (Jan 2026)"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-stone-700 block mb-1">
                  MCLE Compliance No.
                </label>
                <Input
                  required
                  value={form.mcleCompliance}
                  onChange={(e) =>
                    setForm({ ...form, mcleCompliance: e.target.value })
                  }
                  placeholder="MCLE VIII-0029104"
                />
              </div>
              <div className="sm:col-span-2 pt-2">
                <Button type="submit" size="lg" variant="blue" className="w-full sm:w-auto">
                  <ShieldCheck className="h-4 w-4" />
                  Submit ENP Credentials for Verification
                </Button>
              </div>
            </form>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
