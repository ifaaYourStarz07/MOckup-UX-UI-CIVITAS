import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Download, Info } from "lucide-react";
import { useCivitas } from "../../context/CivitasContext";
import {
  CATEGORIES,
  formatDateTimeId,
  formatShortDateId,
  getSlaMetrics,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "../../lib/sla";
import { TicketPriority, TicketStatus } from "../../types/civitas";
import { DualBarTrendChart, HorizontalBarList } from "../../components/Charts";

export function TransparencyPage({
  initialAgency,
  onNavigate,
}: {
  initialAgency?: string;
  onNavigate: (path: string) => void;
}) {
  const { tickets, agencies, settings, getAgencyById } = useCivitas();

  const [dateRange, setDateRange] = useState<"ALL" | "7D" | "3D">("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [agencyFilter, setAgencyFilter] = useState(initialAgency || "ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | TicketStatus>("ALL");

  useEffect(() => {
    if (initialAgency) setAgencyFilter(initialAgency);
  }, [initialAgency]);

  const filteredTickets = useMemo(() => {
    const now = Date.now();
    return tickets.filter((t) => {
      if (dateRange === "7D" && now - new Date(t.createdAt).getTime() > 7 * 86_400_000) {
        return false;
      }
      if (dateRange === "3D" && now - new Date(t.createdAt).getTime() > 3 * 86_400_000) {
        return false;
      }
      if (categoryFilter !== "ALL" && t.category !== categoryFilter) return false;
      if (agencyFilter !== "ALL" && t.agencyId !== agencyFilter) return false;
      if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
      return true;
    });
  }, [tickets, dateRange, categoryFilter, agencyFilter, statusFilter]);

  // 8 KPIs
  const metrics = useMemo(() => {
    const total = filteredTickets.length;
    const completedList = filteredTickets.filter((t) => t.status === "COMPLETED");
    const inProgress = filteredTickets.filter(
      (t) => t.status === "IN_PROGRESS" || t.status === "ACCEPTED",
    ).length;
    const open = filteredTickets.filter((t) => t.status === "NEW").length;
    const overdue = filteredTickets.filter(
      (t) => getSlaMetrics(t, settings.slaMethod).health === "OVERDUE",
    ).length;
    const onTime = completedList.filter(
      (t) => getSlaMetrics(t, settings.slaMethod).health === "COMPLETED_ONTIME",
    ).length;
    const onTimePct =
      completedList.length > 0
        ? Math.round((onTime / completedList.length) * 100)
        : 0;

    const responded = filteredTickets.filter((t) => t.firstResponseAt);
    const avgResponseMin =
      responded.length > 0
        ? Math.round(
            responded.reduce(
              (sum, t) =>
                sum +
                (new Date(t.firstResponseAt!).getTime() -
                  new Date(t.createdAt).getTime()) /
                  60_000,
              0,
            ) / responded.length,
          )
        : 0;

    const avgResolutionHours =
      completedList.length > 0
        ? Math.round(
            (completedList.reduce(
              (sum, t) =>
                sum +
                (new Date(t.completedAt || t.updatedAt).getTime() -
                  new Date(t.createdAt).getTime()) /
                  3_600_000,
              0,
            ) /
              completedList.length) *
              10,
          ) / 10
        : 0;

    return {
      total,
      completed: completedList.length,
      inProgress,
      open,
      overdue,
      onTimePct,
      avgResponseLabel:
        avgResponseMin >= 60
          ? `${(avgResponseMin / 60).toFixed(1)} jam`
          : `${avgResponseMin} mnt`,
      avgResolutionLabel: `${avgResolutionHours} jam`,
    };
  }, [filteredTickets, settings.slaMethod]);

  // Chart 1: 7-Day Trend (Incoming vs Completed)
  const trend7d = useMemo(() => {
    const days: Array<{ label: string; incoming: number; completed: number }> = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let offset = 6; offset >= 0; offset--) {
      const start = new Date(today.getTime() - offset * 86_400_000);
      const end = new Date(start.getTime() + 86_400_000);
      const incoming = filteredTickets.filter((t) => {
        const ms = new Date(t.createdAt).getTime();
        return ms >= start.getTime() && ms < end.getTime();
      }).length;
      const completed = filteredTickets.filter((t) => {
        if (!t.completedAt || t.status !== "COMPLETED") return false;
        const ms = new Date(t.completedAt).getTime();
        return ms >= start.getTime() && ms < end.getTime();
      }).length;
      days.push({
        label: formatShortDateId(start.toISOString()),
        incoming,
        completed,
      });
    }
    return days;
  }, [filteredTickets]);

  // Chart 2: Category Distribution
  const categoryItems = useMemo(() => {
    return CATEGORIES.map((cat, idx) => ({
      label: cat,
      value: filteredTickets.filter((t) => t.category === cat).length,
      tone: (idx === 0 ? "amber" : idx % 2 === 1 ? "navy" : "blue") as
        | "amber"
        | "navy"
        | "blue",
    }))
      .filter((i) => i.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [filteredTickets]);

  // Chart 3: Priority Distribution
  const priorityItems = useMemo(() => {
    const order: TicketPriority[] = ["EMERGENCY", "HIGH", "MEDIUM", "LOW"];
    const toneMap: Record<TicketPriority, "red" | "amber" | "navy" | "blue"> = {
      EMERGENCY: "red",
      HIGH: "amber",
      MEDIUM: "navy",
      LOW: "blue",
    };
    return order.map((p) => ({
      label: PRIORITY_LABELS[p],
      value: filteredTickets.filter((t) => t.priority === p).length,
      tone: toneMap[p],
    }));
  }, [filteredTickets]);

  // Chart 4 + Ranking Table: Agency SLA Compliance
  const agencyRanking = useMemo(() => {
    return agencies
      .map((ag) => {
        const agTickets = filteredTickets.filter((t) => t.agencyId === ag.id);
        const done = agTickets.filter((t) => t.status === "COMPLETED");
        const onTime = done.filter(
          (t) =>
            getSlaMetrics(t, settings.slaMethod).health === "COMPLETED_ONTIME",
        );
        const overdue = agTickets.filter(
          (t) => getSlaMetrics(t, settings.slaMethod).health === "OVERDUE",
        ).length;
        const slaPct =
          done.length > 0 ? Math.round((onTime.length / done.length) * 100) : 100;
        const transfers = agTickets.reduce((s, t) => s + t.transferCount, 0);
        return {
          agency: ag,
          total: agTickets.length,
          completed: done.length,
          overdue,
          transfers,
          slaPct,
        };
      })
      .sort((a, b) => b.slaPct - a.slaPct || b.completed - a.completed);
  }, [agencies, filteredTickets, settings.slaMethod]);

  const handleExportCsv = () => {
    const headers = [
      "Kode",
      "Judul",
      "Kategori",
      "Instansi",
      "Prioritas",
      "Status",
      "SLA",
      "Masuk",
    ];
    const rows = filteredTickets.map((t) => [
      t.trackingCode,
      `"${t.title.replace(/"/g, '""')}"`,
      `"${t.category}"`,
      `"${getAgencyById(t.agencyId)?.name || t.agencyId}"`,
      PRIORITY_LABELS[t.priority],
      STATUS_LABELS[t.status],
      `"${getSlaMetrics(t, settings.slaMethod).label}"`,
      `"${formatDateTimeId(t.createdAt)}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "civitas-transparansi-publik.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => onNavigate("/")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#293A80] hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Kembali ke Beranda
          </button>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#010038]">
            Dashboard Transparansi Publik
          </h1>
          <p className="mt-1.5 text-sm text-[#4C5775]">
            Statistik terbuka lintas instansi tanpa menampilkan data pribadi
            pelapor.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DCE3F1] bg-white px-4 py-2 text-xs font-semibold text-[#010038] hover:border-[#537EC5] whitespace-nowrap self-start sm:self-auto cursor-pointer"
        >
          <Download className="h-4 w-4 text-[#293A80]" aria-hidden="true" />
          Unduh CSV ({filteredTickets.length})
        </button>
      </div>

      {/* 4 Filter Controls */}
      <section className="grid gap-3 rounded-2xl border border-[#DCE3F1] bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="f-date" className="block text-xs font-semibold text-[#4C5775]">
            Rentang Tanggal
          </label>
          <select
            id="f-date"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as "ALL" | "7D" | "3D")}
            className="mt-1.5 h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 text-xs font-medium text-[#010038]"
          >
            <option value="ALL">Semua Waktu</option>
            <option value="7D">7 Hari Terakhir</option>
            <option value="3D">3 Hari Terakhir</option>
          </select>
        </div>

        <div>
          <label htmlFor="f-cat" className="block text-xs font-semibold text-[#4C5775]">
            Kategori
          </label>
          <select
            id="f-cat"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="mt-1.5 h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 text-xs font-medium text-[#010038]"
          >
            <option value="ALL">Semua Kategori</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="f-ag" className="block text-xs font-semibold text-[#4C5775]">
            Instansi
          </label>
          <select
            id="f-ag"
            value={agencyFilter}
            onChange={(e) => setAgencyFilter(e.target.value)}
            className="mt-1.5 h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 text-xs font-medium text-[#010038]"
          >
            <option value="ALL">Semua Instansi</option>
            {agencies.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="f-st" className="block text-xs font-semibold text-[#4C5775]">
            Status
          </label>
          <select
            id="f-st"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "ALL" | TicketStatus)}
            className="mt-1.5 h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 text-xs font-medium text-[#010038]"
          >
            <option value="ALL">Semua Status</option>
            {(Object.keys(STATUS_LABELS) as TicketStatus[]).map((st) => (
              <option key={st} value={st}>
                {STATUS_LABELS[st]}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* 8 KPI Grid */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total Laporan", value: String(metrics.total), tone: "text-[#010038]" },
          { label: "Laporan Selesai", value: String(metrics.completed), tone: "text-[#157A4B]" },
          { label: "Dalam Proses", value: String(metrics.inProgress), tone: "text-[#293A80]" },
          { label: "Terbuka (Baru)", value: String(metrics.open), tone: "text-[#537EC5]" },
          { label: "Terlambat (Overdue)", value: String(metrics.overdue), tone: "text-[#B42318]" },
          { label: "Tepat Waktu SLA", value: `${metrics.onTimePct}%`, tone: "text-[#C56E08]" },
          { label: "Rata-rata Respons", value: metrics.avgResponseLabel, tone: "text-[#010038]" },
          { label: "Rata-rata Penyelesaian", value: metrics.avgResolutionLabel, tone: "text-[#010038]" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-[#DCE3F1] bg-white p-5"
          >
            <p className="text-xs font-medium text-[#4C5775]">{kpi.label}</p>
            <p
              className={`mt-2 font-display text-2xl font-bold sm:text-3xl tabular-nums ${kpi.tone}`}
            >
              {kpi.value}
            </p>
          </div>
        ))}
      </section>

      {/* 4 Charts */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#DCE3F1] bg-white p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#010038]">
            Tren 7 Hari: Laporan Masuk vs Selesai
          </h2>
          <DualBarTrendChart data={trend7d} />
        </div>

        <div className="rounded-2xl border border-[#DCE3F1] bg-white p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#010038]">
            Kepatuhan SLA per Instansi (%)
          </h2>
          <HorizontalBarList
            items={agencyRanking.map((r) => ({
              label: r.agency.name,
              value: r.slaPct,
              suffix: "%",
              max: 100,
              tone: r.slaPct >= 80 ? "green" : r.slaPct >= 60 ? "amber" : "red",
            }))}
          />
        </div>

        <div className="rounded-2xl border border-[#DCE3F1] bg-white p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#010038]">
            Distribusi Kategori Laporan
          </h2>
          {categoryItems.length > 0 ? (
            <HorizontalBarList items={categoryItems} />
          ) : (
            <p className="text-xs text-[#4C5775]">Tidak ada data pada filter ini.</p>
          )}
        </div>

        <div className="rounded-2xl border border-[#DCE3F1] bg-white p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#010038]">
            Distribusi Prioritas Laporan
          </h2>
          <HorizontalBarList items={priorityItems} />
        </div>
      </section>

      {/* Agency Ranking Table */}
      <section className="overflow-hidden rounded-2xl border border-[#DCE3F1] bg-white">
        <div className="border-b border-[#DCE3F1] px-6 py-4">
          <h2 className="font-display text-base font-bold text-[#010038]">
            Tabel Ranking Kinerja Instansi
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#DCE3F1] bg-[#F6F8FC] text-xs font-semibold text-[#4C5775]">
                <th className="px-5 py-3">Peringkat</th>
                <th className="px-4 py-3">Instansi</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-right">Selesai</th>
                <th className="px-4 py-3 text-right">Overdue</th>
                <th className="px-4 py-3 text-right">Transfer</th>
                <th className="px-5 py-3 text-right">Kepatuhan SLA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1F8]">
              {agencyRanking.map((row, idx) => (
                <tr key={row.agency.id} className="hover:bg-[#F6F8FC]">
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#537EC5] tabular-nums">
                    #{idx + 1}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#010038]">{row.agency.name}</p>
                    <p className="font-mono text-[11px] text-[#4C5775]">
                      {row.agency.code}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums">
                    {row.total}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums">
                    {row.completed}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs text-[#B42318] tabular-nums">
                    {row.overdue}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs text-[#4C5775] tabular-nums">
                    {row.transfers}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-xs font-bold text-[#157A4B] tabular-nums">
                    {row.slaPct}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Methodology Box */}
      <section className="rounded-2xl border border-[#DCE3F1] bg-white p-6 space-y-2.5">
        <div className="flex items-center gap-2 text-sm font-bold text-[#010038]">
          <Info className="h-4 w-4 text-[#537EC5]" aria-hidden="true" />
          <span>Metodologi Penghitungan Kinerja &amp; SLA</span>
        </div>
        <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[#4C5775]">
          <li>
            <strong>Standar Tenggat SLA:</strong> Darurat (4 jam), Tinggi (24
            jam), Sedang (3 hari), Rendah (7 hari), menggunakan metode aktif{" "}
            <strong>
              {settings.slaMethod === "CALENDAR_24_7"
                ? "Calendar Time 24/7"
                : "Jam Kerja (Business Hours)"}
            </strong>
            .
          </li>
          <li>
            <strong>Tanpa Reset saat Transfer:</strong> Pengalihan antarinstansi
            tidak mengubah waktu masuk maupun batas SLA awal.
          </li>
          <li>
            <strong>Ketepatan Waktu SLA:</strong> Rasio laporan berstatus
            Selesai sebelum atau tepat pada tenggat SLA dibagi total laporan
            Selesai.
          </li>
        </ul>
      </section>
    </div>
  );
}
