import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useCivitas } from "../../context/CivitasContext";
import {
  formatDateTimeId,
  getSlaMetrics,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "../../lib/sla";
import { SlaHealth, TicketPriority, TicketStatus } from "../../types/civitas";
import {
  PriorityText,
  SlaHealthText,
  TicketStatusText,
} from "../../components/StatusText";

const PAGE_SIZE = 10;

export function AdminTicketsPage({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const { tickets, agencies, settings, getAgencyById } = useCivitas();
  const [search, setSearch] = useState("");
  const [agencyFilter, setAgencyFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [slaFilter, setSlaFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      if (agencyFilter !== "ALL" && t.agencyId !== agencyFilter) return false;
      if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
      if (priorityFilter !== "ALL" && t.priority !== priorityFilter)
        return false;
      if (slaFilter !== "ALL") {
        const health = getSlaMetrics(t, settings.slaMethod).health;
        if (health !== (slaFilter as SlaHealth)) return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          t.trackingCode.toLowerCase().includes(q) ||
          t.title.toLowerCase().includes(q) ||
          t.location.toLowerCase().includes(q) ||
          t.kelurahan.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [
    tickets,
    agencyFilter,
    statusFilter,
    priorityFilter,
    slaFilter,
    search,
    settings.slaMethod,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#537EC5]">
          Manajemen Lintas Instansi
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#010038]">
          Semua Laporan ({filtered.length})
        </h1>
      </div>

      {/* Search + 4 Filters */}
      <div className="rounded-2xl border border-[#DCE3F1] bg-white p-5 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4C5775]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari kode tiket, judul, jalan, atau kelurahan..."
            className="h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] pl-9 pr-3 text-xs text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <select
            aria-label="Filter instansi"
            value={agencyFilter}
            onChange={(e) => {
              setAgencyFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-2.5 text-xs text-[#010038]"
          >
            <option value="ALL">Semua Instansi</option>
            {agencies.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-2.5 text-xs text-[#010038]"
          >
            <option value="ALL">Semua Status</option>
            {(Object.keys(STATUS_LABELS) as TicketStatus[]).map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter prioritas"
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-2.5 text-xs text-[#010038]"
          >
            <option value="ALL">Semua Prioritas</option>
            {(Object.keys(PRIORITY_LABELS) as TicketPriority[]).map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABELS[p]}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter SLA"
            value={slaFilter}
            onChange={(e) => {
              setSlaFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-2.5 text-xs text-[#010038]"
          >
            <option value="ALL">Semua Status SLA</option>
            <option value="SAFE">Aman (0–74%)</option>
            <option value="WARNING">Mendekati (75–99%)</option>
            <option value="OVERDUE">Terlambat (&ge;100%)</option>
            <option value="COMPLETED_ONTIME">Selesai Tepat Waktu</option>
            <option value="COMPLETED_LATE">Selesai Terlambat</option>
          </select>
        </div>
      </div>

      {/* Table + 10/page Pagination */}
      <div className="overflow-hidden rounded-2xl border border-[#DCE3F1] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#DCE3F1] bg-[#F6F8FC] text-xs font-semibold text-[#4C5775]">
                <th className="px-5 py-3">Kode</th>
                <th className="px-4 py-3">Judul &amp; Lokasi</th>
                <th className="px-4 py-3">Instansi</th>
                <th className="px-4 py-3">Prioritas</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">SLA</th>
                <th className="px-5 py-3 text-right">Masuk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1F8]">
              {paginated.map((t) => {
                const sla = getSlaMetrics(t, settings.slaMethod);
                return (
                  <tr
                    key={t.id}
                    onClick={() => onNavigate(`/officer/tickets/${t.id}`)}
                    className="cursor-pointer hover:bg-[#F6F8FC]"
                  >
                    <td className="px-5 py-3 font-mono text-xs font-bold text-[#293A80] whitespace-nowrap">
                      {t.trackingCode}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#010038] line-clamp-1">
                        {t.title}
                      </p>
                      <p className="text-xs text-[#4C5775]">
                        {t.location} · Transfer {t.transferCount}x
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-[#010038] whitespace-nowrap">
                      {getAgencyById(t.agencyId)?.shortName}
                    </td>
                    <td className="px-4 py-3">
                      <PriorityText priority={t.priority} />
                    </td>
                    <td className="px-4 py-3">
                      <TicketStatusText status={t.status} />
                    </td>
                    <td className="px-4 py-3">
                      <SlaHealthText health={sla.health} label={`${sla.shortLabel} (${sla.utilizationPct}%)`} />
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs text-[#4C5775] whitespace-nowrap tabular-nums">
                      {formatDateTimeId(t.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-[#DCE3F1] px-5 py-3.5 text-xs text-[#4C5775]">
          <span className="tabular-nums">
            Halaman {safePage} dari {totalPages} · {filtered.length} tiket
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DCE3F1] px-2.5 font-semibold text-[#010038] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DCE3F1] px-2.5 font-semibold text-[#010038] disabled:opacity-40 cursor-pointer"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
