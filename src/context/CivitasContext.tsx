import React, { createContext, useContext, useState } from "react";
import {
  Agency,
  AuditEvent,
  AuditEventType,
  StaffUser,
  SystemSettings,
  Ticket,
  TicketAttachment,
  TicketPriority,
  TicketStatus,
  ToastMessage,
  TriageRule,
  UserRole,
} from "../types/civitas";
import {
  createInitialSeedDataset,
  INITIAL_AGENCIES,
  INITIAL_TRIAGE_RULES,
  INITIAL_USERS,
} from "../data/seedData";
import { computeAuditHash, runSmartTriage, STATUS_LABELS } from "../lib/sla";

export interface SubmitReportInput {
  title: string;
  description: string;
  category: string;
  location: string;
  kelurahan: string;
  rtRw: string;
  reporterName: string;
  reporterContact: string;
  isAnonymous: boolean;
  files: Array<{ name: string; sizeKb: number; type: string; previewUrl?: string }>;
}

interface CivitasContextValue {
  role: UserRole;
  activeOfficerAgencyId: string;
  loggedInEmail: string | null;
  agencies: Agency[];
  users: StaffUser[];
  triageRules: TriageRule[];
  tickets: Ticket[];
  auditEvents: AuditEvent[];
  settings: SystemSettings;
  supportedTicketIds: string[];
  recentTrackCodes: string[];
  lastSubmittedTicketId: string | null;
  toasts: ToastMessage[];

  setRole: (role: UserRole) => void;
  setActiveOfficerAgencyId: (agencyId: string) => void;
  loginAs: (email: string, role: "OFFICER" | "ADMIN") => void;
  logout: () => void;
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;

  getAgencyById: (id: string) => Agency | undefined;
  getTicketAuditEvents: (ticketId: string) => AuditEvent[];
  addRecentTrackCode: (code: string) => void;

  submitReport: (input: SubmitReportInput) => Ticket;
  supportTicket: (ticketId: string) => void;

  acceptTicket: (ticketId: string) => void;
  updateTicketStatus: (
    ticketId: string,
    nextStatus: TicketStatus,
    publicNote?: string,
  ) => void;
  completeTicket: (
    ticketId: string,
    resolutionNote: string,
    files: Array<{ name: string; sizeKb: number; type: string; previewUrl?: string }>,
  ) => void;
  transferTicket: (
    ticketId: string,
    targetAgencyId: string,
    reason: string,
  ) => void;
  addTicketNote: (
    ticketId: string,
    publicNote: string,
    internalNote: string,
  ) => void;
  addTicketEvidence: (
    ticketId: string,
    file: { name: string; sizeKb: number; type: string; previewUrl?: string },
  ) => void;

  addAgency: (input: {
    code: string;
    name: string;
    shortName: string;
    description: string;
  }) => void;
  toggleAgencyActive: (agencyId: string) => void;

  addUser: (input: {
    name: string;
    email: string;
    role: "ADMIN" | "OFFICER";
    agencyId?: string;
    title: string;
  }) => void;
  toggleUserActive: (userId: string) => void;

  addTriageRule: (input: {
    keyword: string;
    category: string;
    agencyId: string;
    priority: TicketPriority;
    urgencyScore: number;
    slaMinutes: number;
  }) => void;
  toggleTriageRule: (ruleId: string) => void;
  deleteTriageRule: (ruleId: string) => void;

  updateSettings: (next: SystemSettings) => void;
  resetAllData: () => void;
}

const CivitasContext = createContext<CivitasContextValue | null>(null);

const DEFAULT_SETTINGS: SystemSettings = {
  slaMethod: "CALENDAR_24_7",
  rateLimitPerMinute: 20,
};

export function CivitasProvider({ children }: { children: React.ReactNode }) {
  const [initialSeed] = useState(() => createInitialSeedDataset());

  const [role, setRole] = useState<UserRole>("PUBLIC");
  const [activeOfficerAgencyId, setActiveOfficerAgencyId] =
    useState<string>("dishub");
  const [loggedInEmail, setLoggedInEmail] = useState<string | null>(null);

  const [agencies, setAgencies] = useState<Agency[]>(INITIAL_AGENCIES);
  const [users, setUsers] = useState<StaffUser[]>(INITIAL_USERS);
  const [triageRules, setTriageRules] =
    useState<TriageRule[]>(INITIAL_TRIAGE_RULES);
  const [tickets, setTickets] = useState<Ticket[]>(initialSeed.tickets);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>(
    initialSeed.auditEvents,
  );
  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_SETTINGS);
  const [supportedTicketIds, setSupportedTicketIds] = useState<string[]>([]);
  const [recentTrackCodes, setRecentTrackCodes] = useState<string[]>([
    "CIV-2026-001",
    "CIV-2026-002",
    "CIV-2026-006",
  ]);
  const [lastSubmittedTicketId, setLastSubmittedTicketId] = useState<
    string | null
  >(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const pushToast = (toast: Omit<ToastMessage, "id">) => {
    const id = `toast-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    window.setTimeout(() => {
      dismissToast(id);
    }, 3800);
  };

  const getAgencyById = (id: string) => agencies.find((a) => a.id === id);

  const getTicketAuditEvents = (ticketId: string) =>
    auditEvents
      .filter((ev) => ev.ticketId === ticketId)
      .sort((a, b) => a.sequence - b.sequence);

  const appendAuditEvent = (
    ticket: Ticket,
    eventType: AuditEventType,
    actorLabel: string,
    publicSummary: string,
    internalNote?: string,
  ) => {
    setAuditEvents((prev) => {
      const existing = prev
        .filter((e) => e.ticketId === ticket.id)
        .sort((a, b) => a.sequence - b.sequence);
      const last = existing[existing.length - 1];
      const sequence = last ? last.sequence + 1 : 1;
      const prevHash = last ? last.currentHash : "GENESIS-CIVITAS-2026";
      const timestamp = new Date().toISOString();
      const payload: Record<string, string | number | boolean | null> = {
        ticketCode: ticket.trackingCode,
        sequence,
        timestamp,
        actorLabel,
        eventType,
        publicSummary,
      };
      const expectedHash = computeAuditHash(payload, prevHash);
      const newEvent: AuditEvent = {
        id: `aud-${ticket.id}-${sequence}-${Date.now()}`,
        ticketId: ticket.id,
        ticketCode: ticket.trackingCode,
        sequence,
        timestamp,
        actorLabel,
        eventType,
        publicSummary,
        internalNote: internalNote?.trim() || undefined,
        prevHash,
        currentHash: expectedHash,
        expectedHash,
        payload,
      };
      return [...prev, newEvent];
    });
  };

  const currentActorLabel = () => {
    if (role === "ADMIN") {
      const adminUser =
        users.find((u) => u.email === loggedInEmail) ||
        users.find((u) => u.role === "ADMIN");
      return adminUser ? `${adminUser.name} (Admin)` : "Admin CIVITAS";
    }
    const officer =
      users.find(
        (u) => u.role === "OFFICER" && u.agencyId === activeOfficerAgencyId,
      ) || users.find((u) => u.role === "OFFICER");
    const ag = getAgencyById(activeOfficerAgencyId);
    return officer
      ? `${officer.name} (${ag?.code || "Petugas"})`
      : `Petugas ${ag?.shortName || "Instansi"}`;
  };

  const loginAs = (email: string, targetRole: "OFFICER" | "ADMIN") => {
    setLoggedInEmail(email);
    setRole(targetRole);
    const matchedUser = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase(),
    );
    if (targetRole === "OFFICER" && matchedUser?.agencyId) {
      setActiveOfficerAgencyId(matchedUser.agencyId);
    }
  };

  const logout = () => {
    setLoggedInEmail(null);
    setRole("PUBLIC");
    pushToast({ title: "Berhasil keluar dari sesi staf", variant: "info" });
  };

  const addRecentTrackCode = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setRecentTrackCodes((prev) => [clean, ...prev.filter((c) => c !== clean)].slice(0, 6));
  };

  const submitReport = (input: SubmitReportInput): Ticket => {
    const triage = runSmartTriage(
      input.title,
      input.description,
      input.category,
      triageRules,
    );
    const nextNum = tickets.length + 1;
    const trackingCode = `CIV-2026-${String(nextNum).padStart(3, "0")}`;
    const id = `tkt-${String(nextNum).padStart(3, "0")}-${Date.now()}`;
    const nowIso = new Date().toISOString();
    const slaDeadline = new Date(
      Date.now() + triage.slaMinutes * 60_000,
    ).toISOString();
    const agencyName = getAgencyById(triage.agencyId)?.name || triage.agencyId;

    const attachments: TicketAttachment[] = input.files.map((f, idx) => ({
      id: `att-${id}-${idx + 1}`,
      name: f.name,
      sizeKb: f.sizeKb,
      type: f.type,
      uploadedAt: nowIso,
      uploadedBy: "CITIZEN",
      previewUrl: f.previewUrl,
    }));

    const newTicket: Ticket = {
      id,
      trackingCode,
      title: input.title.trim(),
      description: input.description.trim(),
      category: triage.category,
      location: input.location.trim(),
      kelurahan: input.kelurahan.trim(),
      rtRw: input.rtRw.trim() || "-",
      agencyId: triage.agencyId,
      priority: triage.priority,
      urgencyScore: triage.urgencyScore,
      status: "NEW",
      isAnonymous: input.isAnonymous,
      reporterName: input.isAnonymous
        ? undefined
        : input.reporterName.trim() || undefined,
      reporterContact: input.isAnonymous
        ? undefined
        : input.reporterContact.trim() || undefined,
      createdAt: nowIso,
      updatedAt: nowIso,
      slaMinutes: triage.slaMinutes,
      slaDeadline,
      isEscalated: false,
      transferCount: 0,
      transferHistory: [],
      supportCount: 1,
      triageReason: triage.reason,
      matchedKeywords: triage.matchedKeywords,
      attachments,
      resolutionAttachments: [],
    };

    setTickets((prev) => [newTicket, ...prev]);
    setLastSubmittedTicketId(newTicket.id);
    addRecentTrackCode(trackingCode);
    appendAuditEvent(
      newTicket,
      "CREATED",
      "Sistem Smart Triage",
      `Laporan ${input.isAnonymous ? "anonim " : ""}diterima dan ditetapkan ke ${agencyName} (Skor Urgensi ${triage.urgencyScore}).`,
    );
    pushToast({
      title: "Laporan berhasil dikirim",
      description: `Kode pelacakan: ${trackingCode}`,
      variant: "success",
    });

    return newTicket;
  };

  const supportTicket = (ticketId: string) => {
    if (supportedTicketIds.includes(ticketId)) {
      pushToast({
        title: "Anda sudah mendukung laporan ini",
        variant: "info",
      });
      return;
    }
    setSupportedTicketIds((prev) => [...prev, ticketId]);
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              supportCount: t.supportCount + 1,
              urgencyScore: Math.min(100, t.urgencyScore + 2),
            }
          : t,
      ),
    );
    pushToast({
      title: "Dukungan tercatat (+1 dukungan, +2 urgensi)",
      variant: "success",
    });
  };

  const acceptTicket = (ticketId: string) => {
    const target = tickets.find((t) => t.id === ticketId);
    if (!target) return;
    const nowIso = new Date().toISOString();
    const actor = currentActorLabel();

    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: "ACCEPTED",
              firstResponseAt: t.firstResponseAt || nowIso,
              updatedAt: nowIso,
            }
          : t,
      ),
    );
    appendAuditEvent(
      target,
      "ACCEPTED",
      actor,
      `Laporan diverifikasi dan diterima oleh ${actor}.`,
    );
    pushToast({
      title: `Laporan ${target.trackingCode} diterima`,
      variant: "success",
    });
  };

  const updateTicketStatus = (
    ticketId: string,
    nextStatus: TicketStatus,
    publicNote?: string,
  ) => {
    const target = tickets.find((t) => t.id === ticketId);
    if (!target) return;
    const nowIso = new Date().toISOString();
    const actor = currentActorLabel();

    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: nextStatus,
              firstResponseAt: t.firstResponseAt || nowIso,
              completedAt:
                nextStatus === "COMPLETED" || nextStatus === "REJECTED"
                  ? nowIso
                  : t.completedAt,
              rejectionReason:
                nextStatus === "REJECTED"
                  ? publicNote?.trim() || "Ditolak berdasarkan verifikasi petugas."
                  : t.rejectionReason,
              updatedAt: nowIso,
            }
          : t,
      ),
    );
    appendAuditEvent(
      target,
      nextStatus === "REJECTED" ? "REJECTED" : "STATUS_CHANGED",
      actor,
      publicNote?.trim()
        ? `Status diubah ke ${STATUS_LABELS[nextStatus]}. ${publicNote.trim()}`
        : `Status penanganan diperbarui menjadi ${STATUS_LABELS[nextStatus]}.`,
    );
    pushToast({
      title: `Status ${target.trackingCode} → ${STATUS_LABELS[nextStatus]}`,
      variant: "success",
    });
  };

  const completeTicket = (
    ticketId: string,
    resolutionNote: string,
    files: Array<{ name: string; sizeKb: number; type: string; previewUrl?: string }>,
  ) => {
    const target = tickets.find((t) => t.id === ticketId);
    if (!target) return;
    const nowIso = new Date().toISOString();
    const actor = currentActorLabel();

    const newResFiles: TicketAttachment[] = files.map((f, idx) => ({
      id: `res-${ticketId}-${Date.now()}-${idx}`,
      name: f.name,
      sizeKb: f.sizeKb,
      type: f.type,
      uploadedAt: nowIso,
      uploadedBy: "OFFICER",
      previewUrl: f.previewUrl,
    }));

    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: "COMPLETED",
              firstResponseAt: t.firstResponseAt || nowIso,
              completedAt: nowIso,
              updatedAt: nowIso,
              resolutionNote: resolutionNote.trim(),
              resolutionAttachments: [...t.resolutionAttachments, ...newResFiles],
            }
          : t,
      ),
    );
    appendAuditEvent(
      target,
      "COMPLETED",
      actor,
      `Laporan diselesaikan: ${resolutionNote.trim()}`,
    );
    pushToast({
      title: `Laporan ${target.trackingCode} diselesaikan`,
      description: "Bukti dan catatan penyelesaian telah dipublikasikan.",
      variant: "success",
    });
  };

  const transferTicket = (
    ticketId: string,
    targetAgencyId: string,
    reason: string,
  ) => {
    const target = tickets.find((t) => t.id === ticketId);
    const destAgency = getAgencyById(targetAgencyId);
    if (!target || !destAgency || target.agencyId === targetAgencyId) return;

    const nowIso = new Date().toISOString();
    const actor = currentActorLabel();

    // CRITICAL BUSINESS RULE: Never reset slaDeadline or createdAt on transfer
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              agencyId: targetAgencyId,
              status: "NEW",
              updatedAt: nowIso,
              transferCount: t.transferCount + 1,
              transferHistory: [
                ...t.transferHistory,
                {
                  id: `trf-${ticketId}-${Date.now()}`,
                  fromAgencyId: t.agencyId,
                  toAgencyId: targetAgencyId,
                  reason: reason.trim(),
                  actorLabel: actor,
                  timestamp: nowIso,
                },
              ],
            }
          : t,
      ),
    );

    appendAuditEvent(
      target,
      "TRANSFERRED",
      actor,
      `Dialihkan ke ${destAgency.name}. Alasan: ${reason.trim()}. Tenggat SLA awal tidak di-reset.`,
    );
    pushToast({
      title: `${target.trackingCode} dialihkan ke ${destAgency.shortName}`,
      description: "Transfer count bertambah dan SLA tetap berjalan.",
      variant: "warning",
    });
  };

  const addTicketNote = (
    ticketId: string,
    publicNote: string,
    internalNote: string,
  ) => {
    const target = tickets.find((t) => t.id === ticketId);
    if (!target) return;
    const nowIso = new Date().toISOString();
    const actor = currentActorLabel();

    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, updatedAt: nowIso } : t)),
    );
    appendAuditEvent(
      target,
      "NOTE_ADDED",
      actor,
      publicNote.trim() || "Catatan koordinasi internal petugas ditambahkan.",
      internalNote.trim() || undefined,
    );
    pushToast({
      title: "Catatan penanganan disimpan",
      variant: "success",
    });
  };

  const addTicketEvidence = (
    ticketId: string,
    file: { name: string; sizeKb: number; type: string; previewUrl?: string },
  ) => {
    const target = tickets.find((t) => t.id === ticketId);
    if (!target) return;
    const nowIso = new Date().toISOString();
    const actor = currentActorLabel();

    const attachment: TicketAttachment = {
      id: `evf-${ticketId}-${Date.now()}`,
      name: file.name,
      sizeKb: file.sizeKb,
      type: file.type,
      uploadedAt: nowIso,
      uploadedBy: "OFFICER",
      previewUrl: file.previewUrl,
    };

    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              updatedAt: nowIso,
              attachments: [...t.attachments, attachment],
            }
          : t,
      ),
    );
    appendAuditEvent(
      target,
      "EVIDENCE_UPLOADED",
      actor,
      `Petugas mengunggah berkas bukti lapangan: ${file.name}.`,
    );
    pushToast({
      title: "Bukti lapangan ditambahkan",
      description: file.name,
      variant: "success",
    });
  };

  const addAgency = (input: {
    code: string;
    name: string;
    shortName: string;
    description: string;
  }) => {
    const id = input.code.toLowerCase().replace(/[^a-z0-9]/g, "") || `ag-${Date.now()}`;
    setAgencies((prev) => [
      ...prev,
      {
        id,
        code: input.code.toUpperCase().trim(),
        name: input.name.trim(),
        shortName: input.shortName.trim() || input.name.trim(),
        description: input.description.trim(),
        isActive: true,
      },
    ]);
    pushToast({
      title: `Instansi ${input.name} ditambahkan`,
      variant: "success",
    });
  };

  const toggleAgencyActive = (agencyId: string) => {
    setAgencies((prev) =>
      prev.map((a) => (a.id === agencyId ? { ...a, isActive: !a.isActive } : a)),
    );
    pushToast({ title: "Status instansi diperbarui", variant: "info" });
  };

  const addUser = (input: {
    name: string;
    email: string;
    role: "ADMIN" | "OFFICER";
    agencyId?: string;
    title: string;
  }) => {
    setUsers((prev) => [
      ...prev,
      {
        id: `usr-${Date.now()}`,
        name: input.name.trim(),
        email: input.email.trim(),
        role: input.role,
        agencyId: input.role === "OFFICER" ? input.agencyId : undefined,
        title: input.title.trim() || (input.role === "ADMIN" ? "Admin Sistem" : "Petugas Instansi"),
        isActive: true,
      },
    ]);
    pushToast({
      title: `Akun ${input.name} berhasil ditambahkan`,
      variant: "success",
    });
  };

  const toggleUserActive = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, isActive: !u.isActive } : u)),
    );
    pushToast({ title: "Status akun pengguna diperbarui", variant: "info" });
  };

  const addTriageRule = (input: {
    keyword: string;
    category: string;
    agencyId: string;
    priority: TicketPriority;
    urgencyScore: number;
    slaMinutes: number;
  }) => {
    setTriageRules((prev) => [
      {
        id: `rule-${Date.now()}`,
        keyword: input.keyword.trim().toLowerCase(),
        category: input.category,
        agencyId: input.agencyId,
        priority: input.priority,
        urgencyScore: input.urgencyScore,
        slaMinutes: input.slaMinutes,
        isActive: true,
      },
      ...prev,
    ]);
    pushToast({
      title: `Aturan keyword "${input.keyword}" ditambahkan`,
      variant: "success",
    });
  };

  const toggleTriageRule = (ruleId: string) => {
    setTriageRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, isActive: !r.isActive } : r)),
    );
    pushToast({ title: "Status aturan triage diperbarui", variant: "info" });
  };

  const deleteTriageRule = (ruleId: string) => {
    setTriageRules((prev) => prev.filter((r) => r.id !== ruleId));
    pushToast({ title: "Aturan triage dihapus", variant: "info" });
  };

  const updateSettings = (next: SystemSettings) => {
    setSettings(next);
    pushToast({
      title: "Pengaturan sistem berhasil disimpan",
      description: `SLA: ${next.slaMethod === "CALENDAR_24_7" ? "Calendar 24/7" : "Jam Kerja"} · Rate limit: ${next.rateLimitPerMinute}/menit`,
      variant: "success",
    });
  };

  const resetAllData = () => {
    const fresh = createInitialSeedDataset();
    setAgencies(INITIAL_AGENCIES);
    setUsers(INITIAL_USERS);
    setTriageRules(INITIAL_TRIAGE_RULES);
    setTickets(fresh.tickets);
    setAuditEvents(fresh.auditEvents);
    setSettings(DEFAULT_SETTINGS);
    setSupportedTicketIds([]);
    setRecentTrackCodes(["CIV-2026-001", "CIV-2026-002", "CIV-2026-006"]);
    setLastSubmittedTicketId(null);
    pushToast({
      title: "Dataset simulasi berhasil di-reset",
      description: "Seluruh 32 tiket, 5 instansi, 8 staf, dan 10 aturan kembali awal.",
      variant: "success",
    });
  };

  return (
    <CivitasContext.Provider
      value={{
        role,
        activeOfficerAgencyId,
        loggedInEmail,
        agencies,
        users,
        triageRules,
        tickets,
        auditEvents,
        settings,
        supportedTicketIds,
        recentTrackCodes,
        lastSubmittedTicketId,
        toasts,
        setRole,
        setActiveOfficerAgencyId,
        loginAs,
        logout,
        pushToast,
        dismissToast,
        getAgencyById,
        getTicketAuditEvents,
        addRecentTrackCode,
        submitReport,
        supportTicket,
        acceptTicket,
        updateTicketStatus,
        completeTicket,
        transferTicket,
        addTicketNote,
        addTicketEvidence,
        addAgency,
        toggleAgencyActive,
        addUser,
        toggleUserActive,
        addTriageRule,
        toggleTriageRule,
        deleteTriageRule,
        updateSettings,
        resetAllData,
      }}
    >
      {children}
    </CivitasContext.Provider>
  );
}

export function useCivitas() {
  const ctx = useContext(CivitasContext);
  if (!ctx) {
    throw new Error("useCivitas must be used inside CivitasProvider");
  }
  return ctx;
}
