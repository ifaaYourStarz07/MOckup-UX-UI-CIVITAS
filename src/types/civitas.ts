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

export type UserRole = "PUBLIC" | "OFFICER" | "ADMIN";

export interface TicketAttachment {
  name: string;
  sizeKb: number;
  type: string;
  previewUrl?: string;
}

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
  kelurahan?: string;
  rtRw?: string;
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
  supportCount: number;
  evidenceImage?: string;
  evidenceCaption?: string;
  attachments?: TicketAttachment[];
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
  category: string;
  agencyId: string;
  agencyName: string;
  agencyCode: string;
  priority: TicketPriority;
  priorityLabel: string;
  slaHours: number;
  matchedKeywords: string[];
  reason: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: "success" | "info" | "error";
}

export type AppRoute =
  | { page: "landing" }
  | { page: "report" }
  | { page: "track"; code?: string }
  | { page: "transparency"; agencyFilter?: string }
  | { page: "login" }
  | { page: "portal" };
