import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Download, Search } from "lucide-react";
import { useCivitas } from "../context/CivitasContext";
import { formatDateTimeId, getSlaMetrics, STATUS_LABELS } from "../lib/sla";
import { AppRoute } from "../types/civitas";
import { SlaHealthText, TicketStatusText } from "../components/StatusText";

interface TransparencyPageProps {
  initialAgencyFilter?: string;
  onNavigate: (next: AppRoute) => void;
}

type FilterMode = "ALL" | "ACTIVE" | "COMPLETED" | "BREACHED";

export function TransparencyPage({
  initialAgencyFilter,
  onNavigate,
}: TransparencyPageProps) {
  const { tickets, agencies, getAgencyById } = useCivitas();
  const [agencyFilter, setAgencyFilter] = useState(
    initialAgencyFilter || "ALL",
  );
  const [statusMode, setStatusMode] = useState<FilterMode>("ALL");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (initialAgencyFilter) {
      setAgencyFilter(initialAgencyFilter);
    }
  }, [initialAgencyFilter]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (agencyFilter !== "ALL" && t.agencyId !== agencyFilter) return false;
      const sla = getSlaMetrics(t);
      if (
        statusMode === "ACTIVE" &&
        !(
          t.status === "NEW" ||
          t.status === "ACCEPTED" ||
          t.status === "IN_PROGRESS"
        )
      ) {
        return false;
      }
      if (statusMode === "COMPLETED" && t.status !== "COMPLETED") return false;
      if (
        statusMode === "BREACHED" &&
        !(sla.health === "BREACHED" || sla.health === "COMPLETED_LATE")
      ) {
        return false;
      }
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const match =
          t.code.toLowerCase().includes(q) ||
          t.title.toLowerCase().includes(q) ||
          t.district.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [tickets, agencyFilter, statusMode, searchTerm]);

  const agencyStats = useMemo(() => {
    return agencies.map((ag) => {
      const list = tickets.filter((t) => t.agencyId === ag.id);
      const completed = list.filter((t) => t.status === "COMPLETED");
      const onTime = completed.filter(
        (t) => getSlaMetrics(t).health === "COMPLETED_ONTIME",
      );
      const transfers = list.reduce((sum, t) => sum + t.transferCount, 0);
      const onTimeRate =
        completed.length > 0
          ? Math.round((onTime.length / completed.length) * 100)
          : 100;
      const completionRate =
        list.length > 0
          ? Math.round((completed.length / list.length) * 100)
          : 0;

      return {
        agency: ag,
        total: list.length,
        completed: completed.length,
        onTimeRate,
        completionRate,
        transfers,
      };
    });
  }, [agencies, tickets]);

  const categoryBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of tickets) {
      counts.set(t.category, (counts.get(t.category) || 0) + 1);
    }
    const maxCount = Math.max(1, ...counts.values());
    return Array.from(counts.entries())
      .map(([category, count]) => ({
        category,
        count,
        pct: Math.round((count / maxCount) * 100),
      }))
      .sort((a, b) => b.count - a.count);
  }, [tickets]);

  const totalTransfers = tickets.reduce((sum, t) => sum + t.transferCount, 0);
  const completedAll = tickets.filter((t) => t.status === "COMPLETED").length;
  const onTimeAll = tickets.filter(
    (t) =>
      t.status === "COMPLETED" &&
      getSlaMetrics(t).health === "COMPLETED_ONTIME",
  ).length;
  const overallSlaPct =
    completedAll > 0 ? Math.round((onTimeAll / completedAll) * 100) : 0;

  const handleExportCsv = () => {
    const header = [
      "Kode Tiket",
      "Judul",
      "Kategori",
      "Wilayah",
      "Instansi",
      "Status",
      "Target SLA (Jam)",
      "Kesehatan SLA",
      "Jumlah Pengalihan",
      "Tanggal Masuk",
    ];

    const rows = filteredTickets.map((t) => {
      const ag = getAgencyById(t.agencyId);
      const sla = getSlaMetrics(t);
      return [
        t.code,
        `"${t.title.replace(/"/g, '""')}"`,
        `"${t.category}"`,
        `"${t.district}"`,
        `"${ag?.name || t.agencyId}"`,
        STATUS_LABELS[t.status],
        String(t.slaHours),
        `"${sla.label}"`,
        String(t.transferCount),
        `"${formatDateTimeId(t.createdAt)}"`,
      ].join(",");
    });

    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "civitas-data-transparansi-publik.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => onNavigate({ page: "landing" })}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#293A80] hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Kembali ke Beranda
          </button>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#010038]">
            Dashboard Transparansi Publik
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#4C5775]">
            Data kinerja terbuka lintas instansi layanan publik. Seluruh
            identitas pelapor dan catatan internal petugas telah disaring
            otomatis.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DCE3F1] bg-white px-4 py-2 text-xs font-semibold text-[#010038] transition-colors hover:border-[#537EC5] hover:bg-[#F6F8FC] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="h-4 w-4 text-[#293A80]" aria-hidden="true" />
          Unduh Data CSV ({filteredTickets.length})
        </button>
      </div>

      {/* Top Metrics Strip */}
      <div className="grid grid-cols-2 divide-y divide-[#DCE3F1] rounded-xl border border-[#DCE3F1] bg-white lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
        <div className="p-5">
          <p className="text-xs text-[#4C5775]">Total Tiket Terbuka</p>
          <p className="mt-1.5 font-display text-3xl font-bold text-[#010038] tabular-nums">
            {tickets.length}
          </p>
        </div>
        <div className="border-l border-[#DCE3F1] p-5 lg:border-l-0">
          <p className="text-xs text-[#4C5775]">Kepatuhan SLA Global</p>
          <p className="mt-1.5 font-display text-3xl font-bold text-[#157A4B] tabular-nums">
            {overallSlaPct}%
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#4C5775]">Laporan Terselesaikan</p>
          <p className="mt-1.5 font-display text-3xl font-bold text-[#293A80] tabular-nums">
            {completedAll}
          </p>
        </div>
        <div className="border-l border-[#DCE3F1] p-5 lg:border-l-0">
          <p className="text-xs text-[#4C5775]">Total Pengalihan Instansi</p>
          <p className="mt-1.5 font-display text-3xl font-bold text-[#C56E08] tabular-nums">
            {totalTransfers}
          </p>
        </div>
      </div>

      {/* Agency Leaderboard & Category Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-xl border border-[#DCE3F1] bg-white overflow-hidden">
          <div className="border-b border-[#DCE3F1] px-6 py-4 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#010038]">
                Kinerja Penyelesaian &amp; SLA per Instansi
              </h2>
              <p className="text-xs text-[#4C5775]">
                Klik nama instansi untuk menyaring daftar laporan di bawah
              </p>
            </div>
            {agencyFilter !== "ALL" && (
              <button
                type="button"
                onClick={() => setAgencyFilter("ALL")}
                className="text-xs font-semibold text-[#293A80] hover:underline whitespace-nowrap cursor-pointer"
              >
                Reset Filter Instansi
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#DCE3F1] bg-[#F6F8FC] text-xs font-semibold text-[#4C5775]">
                  <th className="px-5 py-3">Instansi</th>
                  <th className="px-4 py-3 text-right">Masuk</th>
                  <th className="px-4 py-3 text-right">Selesai</th>
                  <th className="px-4 py-3 text-right">Tepat SLA</th>
                  <th className="px-4 py-3 text-right">Alih</th>
                  <th className="px-5 py-3">Progres</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1F8]">
                {agencyStats.map((row) => {
                  const active = agencyFilter === row.agency.id;
                  return (
                    <tr
                      key={row.agency.id}
                      onClick={() =>
                        setAgencyFilter(active ? "ALL" : row.agency.id)
                      }
                      className={`cursor-pointer transition-colors ${
                        active ? "bg-[#293A80]/6" : "hover:bg-[#F6F8FC]"
                      }`}
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#010038]">
                          {row.agency.shortName}
                        </p>
                        <p className="font-mono text-[11px] text-[#537EC5]">
                          {row.agency.code}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs text-[#010038] tabular-nums">
                        {row.total}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs text-[#010038] tabular-nums">
                        {row.completed}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-[#157A4B] tabular-nums">
                        {row.onTimeRate}%
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs text-[#4C5775] tabular-nums">
                        {row.transfers}
                      </td>
                      <td className="px-5 py-3.5 w-36">
                        <div className="flex items-center gap-2">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EDF1F8]">
                            <div
                              className="h-full rounded-full bg-[#293A80]"
                              style={{ width: `${row.completionRate}%` }}
                            />
                          </div>
                          <span className="w-8 text-right font-mono text-[11px] text-[#4C5775] tabular-nums">
                            {row.completionRate}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="lg:col-span-4 rounded-xl border border-[#DCE3F1] bg-white p-6 space-y-5">
          <div>
            <h2 className="font-display text-base font-bold text-[#010038]">
              Distribusi Kategori Laporan
            </h2>
            <p className="text-xs text-[#4C5775]">
              Proporsi aduan warga berdasarkan sektor layanan
            </p>
          </div>

          <div className="space-y-4">
            {categoryBreakdown.map((item, i) => (
              <div key={item.category} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#010038] truncate">
                    {item.category}
                  </span>
                  <span className="font-mono font-semibold text-[#293A80] tabular-nums">
                    {item.count}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#EDF1F8]">
                  <div
                    className={`h-full rounded-full ${
                      i === 0
                        ? "bg-[#F39422]"
                        : i % 2 === 1
                          ? "bg-[#293A80]"
                          : "bg-[#537EC5]"
                    }`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filter Bar & Public Registry */}
      <section className="rounded-xl border border-[#DCE3F1] bg-white overflow-hidden">
        <div className="border-b border-[#DCE3F1] p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Interactive Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F6F8FC] p-1 border border-[#DCE3F1]">
            {(
              [
                { id: "ALL", label: "Semua" },
                { id: "ACTIVE", label: "Sedang Ditangani" },
                { id: "COMPLETED", label: "Selesai" },
                { id: "BREACHED", label: "Melewati SLA" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusMode(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  statusMode === tab.id
                    ? "bg-[#293A80] text-white"
                    : "text-[#4C5775] hover:text-[#010038]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Filter berdasarkan instansi"
              value={agencyFilter}
              onChange={(e) => setAgencyFilter(e.target.value)}
              className="h-10 rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 text-xs font-medium text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
            >
              <option value="ALL">Semua Instansi</option>
              {agencies.map((ag) => (
                <option key={ag.id} value={ag.id}>
                  {ag.shortName}
                </option>
              ))}
            </select>

            <div className="relative flex-1 sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4C5775]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari kode, judul, wilayah..."
                aria-label="Cari laporan publik"
                className="h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] pl-8 pr-3 text-xs text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {filteredTickets.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-display text-base font-bold text-[#010038]">
              Tidak ada laporan yang cocok dengan filter aktif
            </p>
            <p className="mt-1 text-xs text-[#4C5775]">
              Coba ubah filter status, pilih semua instansi, atau bersihkan kata
              kunci pencarian.
            </p>
            <button
              type="button"
              onClick={() => {
                setAgencyFilter("ALL");
                setStatusMode("ALL");
                setSearchTerm("");
              }}
              className="mt-4 rounded-lg bg-[#293A80] px-4 py-2 text-xs font-semibold text-white hover:bg-[#010038] cursor-pointer"
            >
              Reset Semua Filter
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#DCE3F1] bg-[#F6F8FC] text-xs font-semibold text-[#4C5775]">
                  <th className="px-5 py-3">Kode</th>
                  <th className="px-4 py-3">Laporan Publik</th>
                  <th className="px-4 py-3">Instansi</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">SLA</th>
                  <th className="px-5 py-3 text-right">Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1F8]">
                {filteredTickets.map((t) => {
                  const ag = getAgencyById(t.agencyId);
                  const sla = getSlaMetrics(t);
                  return (
                    <tr
                      key={t.id}
                      onClick={() =>
                        onNavigate({ page: "track", code: t.code })
                      }
                      className="cursor-pointer transition-colors hover:bg-[#F6F8FC]"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#293A80] whitespace-nowrap">
                        {t.code}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#010038] line-clamp-1">
                          {t.title}
                        </p>
                        <p className="text-xs text-[#4C5775]">
                          {t.district} · {t.category}
                          {t.transferCount > 0 &&
                            ` · Dialihkan ${t.transferCount}x`}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-[#010038] whitespace-nowrap">
                        {ag?.shortName || t.agencyId}
                      </td>
                      <td className="px-4 py-3.5">
                        <TicketStatusText status={t.status} />
                      </td>
                      <td className="px-4 py-3.5">
                        <SlaHealthText health={sla.health} label={sla.label} />
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs text-[#537EC5] whitespace-nowrap tabular-nums">
                        {t.auditTrail.length} blok →
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
