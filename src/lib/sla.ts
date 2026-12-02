import {
  Agency,
  AuditEvent,
  SlaMetrics,
  Ticket,
  TicketPriority,
  TicketStatus,
  TriageResult,
} from "../types/civitas";
import { sha256Sync, sha256WebCrypto } from "./sha256";

export const STATUS_LABELS: Record<TicketStatus, string> = {
  NEW: "Baru",
  ACCEPTED: "Diterima",
  IN_PROGRESS: "Diproses",
  COMPLETED: "Selesai",
  REJECTED: "Ditolak",
};

export const PRIORITY_LABELS: Record<TicketPriority, string> = {
  LOW: "Rendah",
  MEDIUM: "Sedang",
  HIGH: "Tinggi",
  URGENT: "Darurat",
};

export const CATEGORY_OPTIONS = [
  "Jalan & Drainase",
  "Lampu Jalan & Lalu Lintas",
  "Kebersihan & Persampahan",
  "Air Bersih & Saluran PDAM",
  "Fasilitas Kesehatan",
  "Ketertiban Umum",
];

export const DISTRICT_OPTIONS = [
  "Kec. Menteng",
  "Kec. Kebayoran Baru",
  "Kec. Tebet",
  "Kec. Tanah Abang",
  "Kec. Kemayoran",
  "Kec. Cilandak",
  "Kec. Setiabudi",
];

function formatDurationId(ms: number): string {
  const absMs = Math.abs(ms);
  const totalMinutes = Math.floor(absMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const mins = totalMinutes % 60;

  if (days > 0) {
    return `${days} hari ${hours} jam`;
  }
  if (hours > 0) {
    return `${hours} jam ${mins} mnt`;
  }
  return `${Math.max(1, mins)} menit`;
}

export function getSlaMetrics(ticket: Ticket, nowMs = Date.now()): SlaMetrics {
  const createdMs = new Date(ticket.createdAt).getTime();
  const deadlineMs = new Date(ticket.slaDeadline).getTime();
  const totalWindow = Math.max(1, deadlineMs - createdMs);

  if (ticket.status === "COMPLETED" || ticket.status === "REJECTED") {
    const doneMs = ticket.completedAt
      ? new Date(ticket.completedAt).getTime()
      : nowMs;
    const diff = deadlineMs - doneMs;
    if (diff >= 0) {
      return {
        health: "COMPLETED_ONTIME",
        label: "Tepat Waktu SLA",
        detail: `Selesai ${formatDurationId(diff)} sebelum tenggat`,
        remainingMs: diff,
        elapsedPct: Math.min(
          100,
          Math.max(5, Math.round(((doneMs - createdMs) / totalWindow) * 100)),
        ),
      };
    }
    return {
      health: "COMPLETED_LATE",
      label: "Selesai Melewati SLA",
      detail: `Terlambat ${formatDurationId(diff)} dari tenggat`,
      remainingMs: diff,
      elapsedPct: 100,
    };
  }

  const remainingMs = deadlineMs - nowMs;
  const elapsedPct = Math.min(
    100,
    Math.max(0, Math.round(((nowMs - createdMs) / totalWindow) * 100)),
  );

  if (remainingMs <= 0) {
    return {
      health: "BREACHED",
      label: "Melewati Batas SLA",
      detail: `Terlambat ${formatDurationId(remainingMs)}`,
      remainingMs,
      elapsedPct: 100,
    };
  }

  if (remainingMs <= totalWindow * 0.25) {
    return {
      health: "WARNING",
      label: "Mendekati Tenggat SLA",
      detail: `Sisa ${formatDurationId(remainingMs)}`,
      remainingMs,
      elapsedPct,
    };
  }

  return {
    health: "SAFE",
    label: "SLA Terkendali",
    detail: `Sisa ${formatDurationId(remainingMs)}`,
    remainingMs,
    elapsedPct,
  };
}

export function formatDateTimeId(isoString: string): string {
  const d = new Date(isoString);
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

const URGENT_KEYWORDS = [
  "darurat",
  "bahaya",
  "ambles",
  "longsor",
  "banjir",
  "kecelakaan",
  "kebocoran besar",
  "korsleting",
  "pohon tumbang",
  "meledak",
];

const HIGH_KEYWORDS = [
  "berlubang",
  "mati total",
  "gelap",
  "tersumbat",
  "menumpuk",
  "bau menyengat",
  "macet",
  "rusak parah",
  "tidak mengalir",
];

const CATEGORY_TO_AGENCY: Record<string, string> = {
  "Jalan & Drainase": "pupr",
  "Lampu Jalan & Lalu Lintas": "dishub",
  "Kebersihan & Persampahan": "dlh",
  "Air Bersih & Saluran PDAM": "pdam",
  "Fasilitas Kesehatan": "dinkes",
  "Ketertiban Umum": "satpolpp",
};

export function runSmartTriage(
  title: string,
  description: string,
  category: string,
  agencies: Agency[],
): TriageResult {
  const combined = `${title} ${description}`.toLowerCase();

  let bestAgency =
    agencies.find((a) => a.id === CATEGORY_TO_AGENCY[category]) || agencies[0];
  let matchedKeywords: string[] = [];
  let maxScore = 0;

  for (const agency of agencies) {
    const matches = agency.keywords.filter((kw) => combined.includes(kw));
    if (matches.length > maxScore) {
      maxScore = matches.length;
      bestAgency = agency;
      matchedKeywords = matches;
    }
  }

  const urgentHits = URGENT_KEYWORDS.filter((kw) => combined.includes(kw));
  const highHits = HIGH_KEYWORDS.filter((kw) => combined.includes(kw));

  let priority: TicketPriority = "MEDIUM";
  let slaHours = bestAgency.defaultSlaHours;

  if (urgentHits.length > 0) {
    priority = "URGENT";
    slaHours = Math.min(24, Math.round(bestAgency.defaultSlaHours * 0.5));
  } else if (highHits.length > 0) {
    priority = "HIGH";
    slaHours = Math.min(36, Math.round(bestAgency.defaultSlaHours * 0.75));
  } else if (combined.trim().length < 25) {
    priority = "LOW";
    slaHours = bestAgency.defaultSlaHours;
  }

  const allMatched = [...new Set([...matchedKeywords, ...urgentHits, ...highHits])];
  const reason =
    allMatched.length > 0
      ? `Terdeteksi kata kunci "${allMatched.slice(0, 3).join('", "')}" pada kategori ${category}.`
      : `Diarahkan berdasarkan kategori "${category}" dengan target SLA standar instansi.`;

  return {
    agencyId: bestAgency.id,
    agencyName: bestAgency.name,
    agencyCode: bestAgency.code,
    priority,
    priorityLabel: PRIORITY_LABELS[priority],
    slaHours,
    matchedKeywords: allMatched,
    reason,
  };
}

export function buildAuditPayload(
  ticketCode: string,
  event: Omit<AuditEvent, "hash">,
): string {
  return [
    ticketCode,
    event.id,
    event.timestamp,
    event.actorLabel,
    event.action,
    event.publicSummary,
    event.previousHash,
  ].join("|");
}

export function sealAuditEvent(
  ticketCode: string,
  event: Omit<AuditEvent, "hash">,
): AuditEvent {
  const hash = sha256Sync(buildAuditPayload(ticketCode, event));
  return { ...event, hash };
}

export async function verifyAuditChain(
  ticketCode: string,
  events: AuditEvent[],
): Promise<{ valid: boolean; verifiedCount: number; failedIndex?: number }> {
  let expectedPrev = "GENESIS-CIVITAS-2026";
  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    if (ev.previousHash !== expectedPrev) {
      return { valid: false, verifiedCount: i, failedIndex: i };
    }
    const payload = buildAuditPayload(ticketCode, {
      id: ev.id,
      timestamp: ev.timestamp,
      actorLabel: ev.actorLabel,
      action: ev.action,
      publicSummary: ev.publicSummary,
      internalNote: ev.internalNote,
      previousHash: ev.previousHash,
    });
    const recomputed = await sha256WebCrypto(payload);
    if (recomputed !== ev.hash) {
      return { valid: false, verifiedCount: i, failedIndex: i };
    }
    expectedPrev = ev.hash;
  }
  return { valid: true, verifiedCount: events.length };
}
