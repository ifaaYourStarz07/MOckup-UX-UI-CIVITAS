import React, { createContext, useContext, useEffect, useState } from "react";
import {
  Agency,
  AuditEvent,
  Ticket,
  TicketAttachment,
  TicketStatus,
  ToastMessage,
  UserRole,
} from "../types/civitas";
import { createSeedTickets, SEED_AGENCIES } from "../data/seedData";
import { runSmartTriage, sealAuditEvent } from "../lib/sla";

const STORAGE_KEY = "civitas_prototype_tickets_v2";

export interface CreateTicketInput {
  title: string;
  description: string;
  category: string;
  location: string;
  kelurahan: string;
  rtRw?: string;
  district?: string;
  isAnonymous: boolean;
  reporterName?: string;
  reporterContact?: string;
  evidenceImage?: string;
  evidenceCaption?: string;
  attachments?: TicketAttachment[];
}

interface CivitasContextValue {
  tickets: Ticket[];
  agencies: Agency[];
  role: UserRole;
  loggedInEmail: string | null;
  supportedTicketIds: string[];
  toasts: ToastMessage[];
  setRole: (role: UserRole) => void;
  loginAs: (email: string, role: UserRole) => void;
  logout: () => void;
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
  getAgencyById: (id: string) => Agency | undefined;
  createTicket: (input: CreateTicketInput) => Ticket;
  supportTicket: (ticketId: string) => void;
  updateTicketStatus: (
    ticketId: string,
    nextStatus: TicketStatus,
    actorLabel: string,
    publicSummary: string,
    internalNote?: string,
    resolutionNote?: string,
  ) => void;
  transferTicket: (
    ticketId: string,
    targetAgencyId: string,
    actorLabel: string,
    reason: string,
    internalNote?: string,
  ) => void;
  resetDemoData: () => void;
}

const CivitasContext = createContext<CivitasContextValue | null>(null);

function loadInitialTickets(): Ticket[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Ticket[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to fresh seed data
  }
  return createSeedTickets();
}

export function CivitasProvider({ children }: { children: React.ReactNode }) {
  const [agencies] = useState<Agency[]>(SEED_AGENCIES);
  const [tickets, setTickets] = useState<Ticket[]>(loadInitialTickets);
  const [role, setRole] = useState<UserRole>("PUBLIC");
  const [loggedInEmail, setLoggedInEmail] = useState<string | null>(null);
  const [supportedTicketIds, setSupportedTicketIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
    } catch {
      // Ignore storage quota issues in prototype mode
    }
  }, [tickets]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const pushToast = (toast: Omit<ToastMessage, "id">) => {
    const id = `toast-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    window.setTimeout(() => {
      dismissToast(id);
    }, 4000);
  };

  const loginAs = (email: string, nextRole: UserRole) => {
    setLoggedInEmail(email);
    setRole(nextRole);
  };

  const logout = () => {
    setLoggedInEmail(null);
    setRole("PUBLIC");
    pushToast({
      title: "Berhasil keluar dari sesi petugas",
      variant: "info",
    });
  };

  const getAgencyById = (id: string) => agencies.find((a) => a.id === id);

  const supportTicket = (ticketId: string) => {
    const already = supportedTicketIds.includes(ticketId);
    if (already) {
      setSupportedTicketIds((prev) => prev.filter((id) => id !== ticketId));
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? { ...t, supportCount: Math.max(0, t.supportCount - 1) }
            : t,
        ),
      );
      return;
    }

    setSupportedTicketIds((prev) => [...prev, ticketId]);
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId ? { ...t, supportCount: t.supportCount + 1 } : t,
      ),
    );
    pushToast({
      title: "Dukungan laporan dicatat",
      description: "Membantu memprioritaskan penanganan tanpa membuat duplikat.",
      variant: "success",
    });
  };

  const createTicket = (input: CreateTicketInput): Ticket => {
    const triage = runSmartTriage(
      input.title,
      input.description,
      input.category,
      agencies,
    );
    const nextNum = tickets.length + 1;
    const code = `CIV-2026-${String(nextNum).padStart(3, "0")}`;
    const createdAt = new Date().toISOString();
    const slaDeadline = new Date(
      Date.now() + triage.slaHours * 3600_000,
    ).toISOString();

    const genesisEvent = sealAuditEvent(code, {
      id: `ev-${Date.now()}`,
      timestamp: createdAt,
      actorLabel: "Sistem Smart Triage",
      action: "CREATED",
      publicSummary: `Laporan ${input.isAnonymous ? "anonim " : ""}masuk dan ditetapkan ke ${triage.agencyName} (Prioritas ${triage.priorityLabel}, Target SLA ${triage.slaHours} jam).`,
      previousHash: "GENESIS-CIVITAS-2026",
    });

    const firstPreview = input.attachments?.find((a) => a.previewUrl)?.previewUrl;

    const newTicket: Ticket = {
      id: `ticket-${Date.now()}`,
      code,
      title: input.title.trim(),
      description: input.description.trim(),
      category: input.category,
      location: input.location.trim(),
      kelurahan: input.kelurahan.trim(),
      rtRw: input.rtRw?.trim() || "-",
      district: input.district?.trim() || `Kel. ${input.kelurahan.trim()}`,
      agencyId: triage.agencyId,
      priority: triage.priority,
      status: "NEW",
      isAnonymous: input.isAnonymous,
      reporterName: input.isAnonymous ? undefined : input.reporterName?.trim(),
      reporterContact: input.isAnonymous
        ? undefined
        : input.reporterContact?.trim(),
      createdAt,
      slaHours: triage.slaHours,
      slaDeadline,
      transferCount: 0,
      supportCount: 1,
      evidenceImage: input.evidenceImage || firstPreview,
      evidenceCaption:
        input.evidenceCaption ||
        (input.attachments && input.attachments.length > 0
          ? `${input.attachments.length} berkas bukti dilampirkan pelapor`
          : undefined),
      attachments: input.attachments,
      triageRuleSummary: `${triage.reason} (SLA ${triage.slaHours} jam).`,
      auditTrail: [genesisEvent],
    };

    setTickets((prev) => [newTicket, ...prev]);
    return newTicket;
  };

  const updateTicketStatus = (
    ticketId: string,
    nextStatus: TicketStatus,
    actorLabel: string,
    publicSummary: string,
    internalNote?: string,
    resolutionNote?: string,
  ) => {
    setTickets((prev) =>
      prev.map((ticket) => {
        if (ticket.id !== ticketId) return ticket;
        const lastEvent = ticket.auditTrail[ticket.auditTrail.length - 1];
        const actionMap: Record<TicketStatus, AuditEvent["action"]> = {
          NEW: "NOTE_ADDED",
          ACCEPTED: "ACCEPTED",
          IN_PROGRESS: "IN_PROGRESS",
          COMPLETED: "COMPLETED",
          REJECTED: "REJECTED",
        };
        const sealed = sealAuditEvent(ticket.code, {
          id: `ev-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          timestamp: new Date().toISOString(),
          actorLabel,
          action: actionMap[nextStatus],
          publicSummary: publicSummary.trim(),
          internalNote: internalNote?.trim() || undefined,
          previousHash: lastEvent ? lastEvent.hash : "GENESIS-CIVITAS-2026",
        });

        const isTerminal =
          nextStatus === "COMPLETED" || nextStatus === "REJECTED";

        return {
          ...ticket,
          status: nextStatus,
          completedAt: isTerminal ? new Date().toISOString() : ticket.completedAt,
          resolutionNote: resolutionNote?.trim() || ticket.resolutionNote,
          auditTrail: [...ticket.auditTrail, sealed],
        };
      }),
    );
  };

  const transferTicket = (
    ticketId: string,
    targetAgencyId: string,
    actorLabel: string,
    reason: string,
    internalNote?: string,
  ) => {
    const targetAgency = agencies.find((a) => a.id === targetAgencyId);
    if (!targetAgency) return;

    setTickets((prev) =>
      prev.map((ticket) => {
        if (ticket.id !== ticketId || ticket.agencyId === targetAgencyId) {
          return ticket;
        }
        const lastEvent = ticket.auditTrail[ticket.auditTrail.length - 1];
        const sealed = sealAuditEvent(ticket.code, {
          id: `ev-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          timestamp: new Date().toISOString(),
          actorLabel,
          action: "TRANSFERRED",
          publicSummary: `Dialihkan ke ${targetAgency.name}. Alasan: ${reason.trim()}. Tenggat SLA awal tidak di-reset.`,
          internalNote: internalNote?.trim() || undefined,
          previousHash: lastEvent ? lastEvent.hash : "GENESIS-CIVITAS-2026",
        });

        return {
          ...ticket,
          agencyId: targetAgencyId,
          status: "NEW",
          transferCount: ticket.transferCount + 1,
          auditTrail: [...ticket.auditTrail, sealed],
        };
      }),
    );
  };

  const resetDemoData = () => {
    const fresh = createSeedTickets();
    setTickets(fresh);
    setSupportedTicketIds([]);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
  };

  return (
    <CivitasContext.Provider
      value={{
        tickets,
        agencies,
        role,
        loggedInEmail,
        supportedTicketIds,
        toasts,
        setRole,
        loginAs,
        logout,
        pushToast,
        dismissToast,
        getAgencyById,
        createTicket,
        supportTicket,
        updateTicketStatus,
        transferTicket,
        resetDemoData,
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
