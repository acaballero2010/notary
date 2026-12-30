"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  ExternalLink,
  Inbox,
  Loader2,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  Video,
  X,
  Building2,
  Download,
  FileBadge2,
  FileText,
} from "lucide-react";
import {
  ENB_ENTRIES,
  INITIAL_MESSAGES,
  NOTARIZATION_REQUESTS,
  type ChatMessage,
  type ENBEntry,
  type NotarizationRequest,
  type RequestStatus,
} from "@/lib/mock-data";
import { useRole } from "@/lib/role-context";
import { useAuth } from "@/lib/auth-context";
import {
  fetchBookingsFromFirestore,
  fetchENBEntriesFromFirestore,
  seedDemoDataToFirestore,
  updateBookingStatusInFirestore,
} from "@/lib/firestore-service";
import { generateMonthlyENBReportPdf } from "@/lib/enb-report-service";
import { downloadPdfBytes } from "@/lib/pdf-seal-service";
import { cn, formatPHP } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const STATUS_FILTERS: ("All" | RequestStatus)[] = [
  "All",
  "Pending Review",
  "Scheduled",
  "In Session",
  "Completed",
];

const INITIAL_SLOTS: { day: string; slots: { time: string; enabled: boolean; mode: "REN" | "IEN" }[] }[] = [
  {
    day: "Tue, Dec 30 (Today)",
    slots: [
      { time: "1:00 PM", enabled: true, mode: "REN" },
      { time: "2:30 PM", enabled: true, mode: "REN" },
      { time: "4:00 PM", enabled: true, mode: "REN" },
      { time: "5:30 PM", enabled: false, mode: "IEN" },
    ],
  },
  {
    day: "Wed, Dec 31",
    slots: [
      { time: "9:30 AM", enabled: true, mode: "REN" },
      { time: "11:00 AM", enabled: true, mode: "IEN" },
      { time: "2:00 PM", enabled: true, mode: "REN" },
      { time: "3:30 PM", enabled: false, mode: "REN" },
    ],
  },
  {
    day: "Thu, Jan 2, 2027",
    slots: [
      { time: "10:00 AM", enabled: true, mode: "REN" },
      { time: "1:30 PM", enabled: true, mode: "IEN" },
      { time: "3:00 PM", enabled: true, mode: "REN" },
      { time: "4:30 PM", enabled: true, mode: "REN" },
    ],
  },
];

export function ENPDashboard() {
  const { role } = useRole();
  const { user } = useAuth();
  const [requests, setRequests] = useState<NotarizationRequest[]>(NOTARIZATION_REQUESTS);
  const [enbEntries, setEnbEntries] = useState<ENBEntry[]>(ENB_ENTRIES);
  const [dataSource, setDataSource] = useState<"firestore" | "mock">("mock");
  const [seeding, setSeeding] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"All" | RequestStatus>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadData() {
      const [bRes, eRes] = await Promise.all([
        fetchBookingsFromFirestore(),
        fetchENBEntriesFromFirestore(),
      ]);
      if (!active) return;
      setRequests(bRes.items);
      setEnbEntries(eRes.items);
      setDataSource(
        bRes.source === "firestore" || eRes.source === "firestore"
          ? "firestore"
          : "mock"
      );
    }
    loadData();
    return () => {
      active = false;
    };
  }, [user]);

  const handleSeedFirestore = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      await seedDemoDataToFirestore(user.uid);
      const [bRes, eRes] = await Promise.all([
        fetchBookingsFromFirestore(),
        fetchENBEntriesFromFirestore(),
      ]);
      setRequests(bRes.items);
      setEnbEntries(eRes.items);
      setDataSource("firestore");
    } finally {
      setSeeding(false);
    }
  };

  // Calendar availability state
  const [sameDayRen, setSameDayRen] = useState(true);
  const [schedule, setSchedule] = useState(INITIAL_SLOTS);

  // Messaging drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeRequestId, setActiveRequestId] = useState<string>(NOTARIZATION_REQUESTS[0].id);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [draftMessage, setDraftMessage] = useState("");

  const filteredRequests = requests.filter((r) => {
    if (statusFilter !== "All" && r.status !== statusFilter) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      r.documentTitle.toLowerCase().includes(q) ||
      r.clientName.toLowerCase().includes(q) ||
      r.referenceCode.toLowerCase().includes(q)
    );
  });

  const approvePending = async (id: string) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "Scheduled" } : r))
    );
    await updateBookingStatusInFirestore(id, "Scheduled");
  };

  const toggleSlot = (dayIdx: number, slotIdx: number) => {
    setSchedule((prev) =>
      prev.map((d, di) =>
        di !== dayIdx
          ? d
          : {
              ...d,
              slots: d.slots.map((s, si) =>
                si !== slotIdx ? s : { ...s, enabled: !s.enabled }
              ),
            }
      )
    );
  };

  const openMessages = (requestId: string) => {
    setActiveRequestId(requestId);
    setDrawerOpen(true);
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftMessage.trim()) return;
    const newMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      requestId: activeRequestId,
      sender: "enp",
      senderName: "Atty. Maria Clara S. Reyes",
      text: draftMessage.trim(),
      timestamp: "Just now",
    };
    setMessages((prev) => [...prev, newMsg]);
    setDraftMessage("");
  };

  const copyHash = (hash: string) => {
    navigator.clipboard?.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 1500);
  };

  const exportENB = () => {
    const header = "Entry No,Book,Page,Series,Reference Code,Document Title,Notarial Act,Timestamp,SHA-256,Status";
    const rows = enbEntries.map((e) =>
      `"${e.entryNo}","${e.bookNo}","${e.pageNo}","${e.seriesOf}","${e.referenceCode}","${e.documentTitle}","${e.notarialAct}","${e.timestamp}","${e.sha256Hash}","${e.status}"`
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Electronic_Notarial_Book_2026.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportClerkOfCourtPdf = async () => {
    const bytes = await generateMonthlyENBReportPdf({
      enpName: "Atty. Maria Clara S. Reyes",
      enpRollNo: "68412",
      enpCommissionNo: "MKT-ENP-2025-0418",
      ibpChapter: "IBP Makati Chapter",
      location: "Makati City, Metro Manila",
      periodLabel: "December 2026",
      entries: enbEntries,
    });
    downloadPdfBytes(bytes, "Clerk_of_Court_Monthly_ENB_Report_Dec2026.pdf");
  };

  const activeRequest =
    requests.find((r) => r.id === activeRequestId) ?? requests[0];
  const activeMessages = messages.filter((m) => m.requestId === activeRequestId);

  return (
    <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Enterprise Banner when switched via Role Switcher */}
      {role === "enterprise" && (
        <div className="rounded-xl border border-stone-300 bg-[#FAF9F6] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#0B1220]">
            <Building2 className="h-4 w-4 text-[#1E3A8A] shrink-0" />
            <span>
              <strong>Enterprise View Active (Pacific Ventures Corp.):</strong> Viewing corporate notarization queue &amp; audit-ready Electronic Notarial Book.
            </span>
          </div>
          <Button asChild size="sm" variant="blue">
            <Link href="/verify">Open Bank/Agency Verifier</Link>
          </Button>
        </div>
      )}

      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="verified">
              <ShieldCheck className="h-3 w-3" />
              Active ENP Commission
            </Badge>
            <Badge variant={dataSource === "firestore" ? "compliant" : "secondary"}>
              <Database className="h-3 w-3" />
              {dataSource === "firestore" ? "Live Firestore" : "Demo Data"}
            </Badge>
            <span className="text-xs text-stone-500 tabular-nums">
              Roll #68412 · MKT-ENP-2025-0418
            </span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#0B1220] mt-1.5">
            ENP Workspace — Atty. Maria Clara S. Reyes
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {user && dataSource === "mock" && (
            <Button
              type="button"
              variant="emerald"
              size="sm"
              onClick={handleSeedFirestore}
              disabled={seeding}
            >
              {seeding ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Database className="h-3.5 w-3.5" />
              )}
              Seed Live Firestore
            </Button>
          )}
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/enp">
              <FileBadge2 className="h-4 w-4" />
              ENP Credentials
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => openMessages(requests[0].id)}
          >
            <MessageSquare className="h-4 w-4" />
            Client Messages
          </Button>
          <Button asChild size="sm" variant="blue">
            <Link href="/session/SES-2026-0418">
              <Video className="h-4 w-4" />
              Join Active Session
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs">
          <p className="text-xs font-medium text-stone-500">Pending Review</p>
          <p className="text-2xl font-bold text-[#0B1220] mt-1 tabular-nums">
            {requests.filter((r) => r.status === "Pending Review").length}
          </p>
          <p className="text-[11px] text-amber-700 mt-1">Needs eKYC &amp; PDF check</p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs">
          <p className="text-xs font-medium text-stone-500">Scheduled / Live Today</p>
          <p className="text-2xl font-bold text-[#0B1220] mt-1 tabular-nums">
            {
              requests.filter(
                (r) => r.status === "Scheduled" || r.status === "In Session"
              ).length
            }
          </p>
          <p className="text-[11px] text-[#1E3A8A] mt-1">Next slot: 1:00 PM PHT</p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs">
          <p className="text-xs font-medium text-stone-500">ENB Sealed Entries</p>
          <p className="text-2xl font-bold text-[#0B1220] mt-1 tabular-nums">
            142
          </p>
          <p className="text-[11px] text-[#065F46] mt-1">Book III · Series of 2026</p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs">
          <p className="text-xs font-medium text-stone-500">December Fees (Gross)</p>
          <p className="text-2xl font-bold text-[#0B1220] mt-1 tabular-nums">
            {formatPHP(48450)}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">54 completed acts</p>
        </div>
      </div>

      {/* Main Tabs: Request Queue, Automated ENB, Calendar Availability */}
      <Tabs defaultValue="queue" className="w-full">
        <TabsList className="w-full sm:w-auto grid grid-cols-3 sm:inline-flex">
          <TabsTrigger value="queue" className="gap-1.5">
            <Inbox className="h-3.5 w-3.5" />
            <span>Requests</span>
          </TabsTrigger>
          <TabsTrigger value="enb" className="gap-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Notarial Book (ENB)</span>
          </TabsTrigger>
          <TabsTrigger value="calendar" className="gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            <span>Availability</span>
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: Incoming Notarization Queue */}
        <TabsContent value="queue" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {STATUS_FILTERS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    statusFilter === st
                      ? "bg-[#0B1220] text-white"
                      : "bg-white border border-stone-200 text-stone-600 hover:bg-[#FAF9F6]"
                  )}
                >
                  {st}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search client or document..."
                className="pl-8 h-9 text-xs"
              />
            </div>
          </div>

          {filteredRequests.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
              <Inbox className="h-8 w-8 text-stone-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#0B1220]">
                No notarization requests found
              </p>
              <p className="text-xs text-stone-500 mt-1">
                Adjust your status filter or search query.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5 shadow-2xs hover:border-stone-300 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          req.status === "Completed"
                            ? "verified"
                            : req.status === "In Session"
                            ? "compliant"
                            : req.status === "Pending Review"
                            ? "warning"
                            : "secondary"
                        }
                      >
                        {req.status}
                      </Badge>
                      <Badge variant="outline" className="text-[10px]">
                        {req.serviceType} · {req.notarialAct}
                      </Badge>
                      <span className="text-xs font-mono text-stone-400 tabular-nums">
                        {req.referenceCode}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-semibold text-[#0B1220]">
                      {req.documentTitle}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600">
                      <span>
                        <strong>Client:</strong> {req.clientName}
                      </span>
                      <span className="tabular-nums">
                        <strong>Schedule:</strong> {req.scheduledDate} · {req.scheduledTime}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#065F46] font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        eKYC &amp; PH Geo OK
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <span className="text-sm font-bold text-[#0B1220] tabular-nums mr-2">
                      {formatPHP(req.feePHP)}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openMessages(req.id)}
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Message
                    </Button>
                    {req.status === "Pending Review" && (
                      <Button
                        type="button"
                        variant="emerald"
                        size="sm"
                        onClick={() => approvePending(req.id)}
                      >
                        Approve PDF
                      </Button>
                    )}
                    {req.status !== "Completed" ? (
                      <Button asChild variant="blue" size="sm">
                        <Link href={`/session/${req.id}`}>
                          <Video className="h-3.5 w-3.5" />
                          Open Room
                        </Link>
                      </Button>
                    ) : (
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/verify/${req.referenceCode}`}>
                          Verify QR
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* TAB 2: Automated Electronic Notarial Book (ENB) */}
        <TabsContent value="enb" className="space-y-4">
          <div className="rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 border-b border-stone-200">
              <div>
                <h2 className="text-base font-bold text-[#0B1220]">
                  Automated Electronic Notarial Book (ENB)
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Tamper-evident ledger auto-populated upon electronic sealing per A.M. No. 24-10-14-SC.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="default"
                  size="sm"
                  onClick={exportClerkOfCourtPdf}
                >
                  <FileText className="h-3.5 w-3.5" />
                  Clerk of Court Monthly PDF
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={exportENB}>
                  <Download className="h-3.5 w-3.5" />
                  Export CSV
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#FAF9F6] border-b border-stone-200 text-stone-500 uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4 font-semibold">Entry No.</th>
                    <th className="py-3 px-4 font-semibold">Document Title</th>
                    <th className="py-3 px-4 font-semibold">Act</th>
                    <th className="py-3 px-4 font-semibold">Parties</th>
                    <th className="py-3 px-4 font-semibold">Date / Time (PHT)</th>
                    <th className="py-3 px-4 font-semibold">SHA-256 Hash</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {enbEntries.map((entry) => (
                    <tr
                      key={entry.referenceCode}
                      className="hover:bg-[#FAF9F6]/70 transition-colors"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-semibold text-[#0B1220] tabular-nums">
                          {entry.entryNo}
                        </p>
                        <p className="text-[10px] text-stone-500 tabular-nums">
                          {entry.pageNo} · {entry.bookNo}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 max-w-[240px]">
                        <p className="font-medium text-[#0B1220] truncate">
                          {entry.documentTitle}
                        </p>
                        <Link
                          href={`/verify/${entry.referenceCode}`}
                          className="text-[10px] font-mono text-[#1E3A8A] hover:underline tabular-nums"
                        >
                          {entry.referenceCode}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <Badge variant="outline" className="text-[10px]">
                          {entry.notarialAct}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 max-w-[180px] text-stone-600">
                        {entry.parties.join(", ")}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-stone-600 tabular-nums">
                        {entry.timestamp}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => copyHash(entry.sha256Hash)}
                          className="inline-flex items-center gap-1.5 rounded bg-stone-100 px-2 py-1 font-mono text-[10px] text-stone-700 hover:bg-stone-200 cursor-pointer"
                          title="Copy full SHA-256 hash"
                        >
                          <span>{entry.sha256Hash.slice(0, 14)}…</span>
                          <Copy className="h-3 w-3 text-stone-400" />
                          {copiedHash === entry.sha256Hash && (
                            <span className="text-[#065F46] font-sans font-semibold">
                              Copied
                            </span>
                          )}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <Badge
                          variant={
                            entry.status === "Sealed"
                              ? "verified"
                              : entry.status === "Revoked"
                              ? "destructive"
                              : "warning"
                          }
                        >
                          {entry.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* TAB 3: Calendar Availability Manager */}
        <TabsContent value="calendar" className="space-y-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-5 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
              <div>
                <h2 className="text-base font-bold text-[#0B1220]">
                  Calendar Availability Manager
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Click any time slot to toggle availability for client REN and IEN bookings.
                </p>
              </div>
              <label className="flex items-center gap-2.5 text-xs font-medium text-stone-700 cursor-pointer">
                <Switch checked={sameDayRen} onCheckedChange={setSameDayRen} />
                <span>Accept Same-Day REN Bookings</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {schedule.map((dayObj, dayIdx) => (
                <div
                  key={dayObj.day}
                  className="rounded-xl border border-stone-200 bg-[#FAF9F6]/70 p-4 space-y-3"
                >
                  <p className="text-xs font-bold text-[#0B1220] flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#1E3A8A]" />
                    {dayObj.day}
                  </p>
                  <div className="space-y-2">
                    {dayObj.slots.map((slot, slotIdx) => (
                      <button
                        key={slot.time}
                        type="button"
                        onClick={() => toggleSlot(dayIdx, slotIdx)}
                        className={cn(
                          "w-full flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium transition-all cursor-pointer",
                          slot.enabled
                            ? "border-emerald-200 bg-white text-[#0B1220] hover:border-emerald-400"
                            : "border-stone-200 bg-stone-100 text-stone-400 line-through"
                        )}
                      >
                        <span className="tabular-nums">{slot.time} PHT</span>
                        <Badge
                          variant={slot.enabled ? "verified" : "secondary"}
                          className="text-[10px]"
                        >
                          {slot.enabled ? slot.mode : "Blocked"}
                        </Badge>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Client Messaging Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-[#0B1220]/40 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-stone-200">
            <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
                  Encrypted Client Thread
                </p>
                <h3 className="text-sm font-bold text-[#0B1220] truncate">
                  {activeRequest.clientName}
                </h3>
                <p className="text-[11px] text-stone-500 truncate">
                  {activeRequest.documentTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
                aria-label="Close messages drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#FAF9F6]">
              {activeMessages.length === 0 ? (
                <p className="text-xs text-stone-500 text-center py-8">
                  No messages yet for this request. Send a pre-session instruction below.
                </p>
              ) : (
                activeMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex flex-col max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed",
                      msg.sender === "enp"
                        ? "ml-auto bg-[#0B1220] text-white"
                        : "mr-auto bg-white border border-stone-200 text-[#1C2434]"
                    )}
                  >
                    <p>{msg.text}</p>
                    <span
                      className={cn(
                        "text-[10px] mt-1 tabular-nums",
                        msg.sender === "enp" ? "text-stone-400" : "text-stone-400"
                      )}
                    >
                      {msg.senderName} · {msg.timestamp}
                    </span>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={sendMessage}
              className="p-4 border-t border-stone-200 bg-white flex items-center gap-2"
            >
              <Input
                value={draftMessage}
                onChange={(e) => setDraftMessage(e.target.value)}
                placeholder="Write a message to client..."
                className="flex-1"
              />
              <Button type="submit" size="icon" variant="blue" aria-label="Send message">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
