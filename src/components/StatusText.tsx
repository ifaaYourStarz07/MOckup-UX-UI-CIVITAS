import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileClock,
  XCircle,
} from "lucide-react";
import { SlaHealth, TicketStatus } from "../types/civitas";
import { STATUS_LABELS } from "../lib/sla";

export function TicketStatusText({ status }: { status: TicketStatus }) {
  const config: Record<
    TicketStatus,
    { color: string; icon: typeof Clock }
  > = {
    NEW: { color: "text-[#537EC5]", icon: FileClock },
    ACCEPTED: { color: "text-[#293A80]", icon: Clock },
    IN_PROGRESS: { color: "text-[#C56E08]", icon: Clock },
    COMPLETED: { color: "text-[#157A4B]", icon: CheckCircle2 },
    REJECTED: { color: "text-[#B42318]", icon: XCircle },
  };
  const { color, icon: Icon } = config[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${color}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  );
}

export function SlaHealthText({
  health,
  label,
}: {
  health: SlaHealth;
  label: string;
}) {
  const styleMap: Record<SlaHealth, { color: string; icon: typeof Clock }> = {
    SAFE: { color: "text-[#157A4B]", icon: CheckCircle2 },
    COMPLETED_ONTIME: { color: "text-[#157A4B]", icon: CheckCircle2 },
    WARNING: { color: "text-[#B86407]", icon: AlertTriangle },
    BREACHED: { color: "text-[#B42318]", icon: AlertTriangle },
    COMPLETED_LATE: { color: "text-[#B42318]", icon: AlertTriangle },
  };

  const { color, icon: Icon } = styleMap[health];

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${color}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}
