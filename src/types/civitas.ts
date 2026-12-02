export type TicketStatus =
  | "NEW"
  | "ACCEPTED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "REJECTED";

export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export type SlaHealth =
  | "SAFE"
  | "WARNING"
  | "BREACHED"
  | "COMPLETED_ONTIME"
  | "COMPLETED_LATE";

export interface Agency {
  id: string;
  code: string;
  name: string;
  shortName: string;
  description: string;
  keywords: string[];
  defaultSlaHours: number;
  isActive: boolean;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actorLabel: string;
  action:
    | "CREATED"
    | "ACCEPTED"
    | "IN_PROGRESS"
    | "TRANSFERRED"
    | "NOTE_ADDED"
    | "COMPLETED"
    | "REJECTED";
  publicSummary: string;
  internalNote?: string;
  previousHash: string;
  hash: string;
}

export interface Ticket {
  id: string;
  code: string;
  title: string;
  description: string;
  category: string;
  location: string;
  district: string;
  agencyId: string;
  priority: TicketPriority;
  status: TicketStatus;
  isAnonymous: boolean;
  reporterName?: string;
  reporterContact?: string;
  createdAt: string;
  slaHours: number;
  slaDeadline: string;
  completedAt?: string;
  transferCount: number;
  evidenceImage?: string;
  evidenceCaption?: string;
  resolutionImage?: string;
  resolutionNote?: string;
  triageRuleSummary: string;
  auditTrail: AuditEvent[];
}

export interface SlaMetrics {
  health: SlaHealth;
  label: string;
  detail: string;
  remainingMs: number;
  elapsedPct: number;
}

export interface TriageResult {
  agencyId: string;
  agencyName: string;
  agencyCode: string;
  priority: TicketPriority;
  priorityLabel: string;
  slaHours: number;
  matchedKeywords: string[];
  reason: string;
}

export type AppRoute =
  | { page: "landing" }
  | { page: "report" }
  | { page: "track"; code?: string }
  | { page: "transparency"; agencyFilter?: string }
  | { page: "portal" };
