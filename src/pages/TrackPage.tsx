import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Lock,
  Search,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { useCivitas } from "../context/CivitasContext";
import {
  formatDateTimeId,
  getSlaMetrics,
  PRIORITY_LABELS,
  STATUS_LABELS,
  verifyAuditChain,
} from "../lib/sla";
import { AppRoute, TicketStatus } from "../types/civitas";
import { SlaHealthText, TicketStatusText } from "../components/StatusText";
import { ResilientImage } from "../components/ResilientImage";

interface TrackPageProps {
  initialCode?: string;
  onNavigate: (next: AppRoute) => void;
}

const STEP_ORDER: TicketStatus[] = ["NEW", "ACCEPTED", "IN_PROGRESS", "COMPLETED"];

export function TrackPage({ initialCode, onNavigate }: TrackPageProps) {
  const { tickets, getAgencyById } = useCivitas();
  const [query, setQuery] = useState(initialCode || "");
  const [selectedCode, setSelectedCode] = useState(initialCode || "");
  const [verifyState, setVerifyState] = useState<
    | { status: "idle" }
    | { status: "checking" }
    | { status: "valid"; count: number }
    | { status: "invalid"; failedIndex?: number }
  >({ status: "idle" });

  useEffect(() => {
    if (initialCode) {
      setQuery(initialCode);
      setSelectedCode(initialCode);
      setVerifyState({ status: "idle" });
    }
  }, [initialCode]);

  const activeTicket = selectedCode
    ? tickets.find(
        (t) => t.code.toUpperCase() === selectedCode.trim().toUpperCase(),
      )
    : undefined;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = query.trim().toUpperCase();
    setSelectedCode(normalized);
    setVerifyState({ status: "idle" });
  };

  const handleVerifyHashChain = async () => {
    if (!activeTicket) return;
    setVerifyState({ status: "checking" });
    const res = await verifyAuditChain(
      activeTicket.code,
      activeTicket.auditTrail,
    );
    if (res.valid) {
      setVerifyState({ status: "valid", count: res.verifiedCount });
    } else {
      setVerifyState({ status: "invalid", failedIndex: res.failedIndex });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Search */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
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
            Lacak Status &amp; Audit Laporan
          </h1>
          <p className="mt-1.5 text-sm text-[#4C5775]">
            Masukkan kode tiket untuk memeriksa progres penanganan instansi,
            tenggat SLA, dan verifikasi rantai hash SHA-256.
          </p>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="flex w-full max-w-md gap-2"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4C5775]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Masukkan kode tiket (contoh: CIV-2026-001)"
              aria-label="Cari kode tiket"
              className="h-11 w-full rounded-lg border border-[#DCE3F1] bg-white pl-9 pr-3 font-mono text-sm text-[#010038] focus:border-[#537EC5] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="h-11 rounded-lg bg-[#293A80] px-5 text-sm font-semibold text-white hover:bg-[#010038] whitespace-nowrap cursor-pointer"
          >
            Lacak
          </button>
        </form>
      </div>

      {/* Not Found State */}
      {selectedCode && !activeTicket && (
        <div className="mt-8 rounded-xl border border-[#DCE3F1] bg-white p-8 text-center">
          <AlertTriangle
            className="mx-auto h-8 w-8 text-[#F39422]"
            aria-hidden="true"
          />
          <h2 className="mt-3 font-display text-lg font-bold text-[#010038]">
            Kode Tiket{" "}
            <span className="font-mono text-[#293A80]">{selectedCode}</span>{" "}
            Tidak Ditemukan
          </h2>
          <p className="mt-1 text-sm text-[#4C5775]">
            Pastikan penulisan kode sudah sesuai atau pilih salah satu tiket
            publik yang tersedia di bawah ini.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCode("");
              setQuery("");
            }}
            className="mt-4 inline-flex min-h-[40px] items-center rounded-lg border border-[#DCE3F1] px-4 py-2 text-xs font-semibold text-[#010038] hover:border-[#537EC5] cursor-pointer"
          >
            Lihat Semua Tiket Publik
          </button>
        </div>
      )}

      {/* Selected Ticket Detailed View */}
      {activeTicket && (() => {
        const agency = getAgencyById(activeTicket.agencyId);
        const sla = getSlaMetrics(activeTicket);
        const activeStepIdx =
          activeTicket.status === "REJECTED"
            ? 3
            : STEP_ORDER.indexOf(activeTicket.status);

        const slaBarColor =
          sla.health === "BREACHED" || sla.health === "COMPLETED_LATE"
            ? "bg-[#B42318]"
            : sla.health === "WARNING"
              ? "bg-[#F39422]"
              : "bg-[#157A4B]";

        return (
          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Main Left 8 Columns */}
            <div className="lg:col-span-8 space-y-6">
              <div className="rounded-xl border border-[#DCE3F1] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDF1F8] pb-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#4C5775]">
                    <span className="font-mono text-sm font-bold text-[#010038]">
                      {activeTicket.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeTicket.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeTicket.district}</span>
                  </div>
                  <TicketStatusText status={activeTicket.status} />
                </div>

                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#010038]">
                    {activeTicket.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4C5775]">
                    {activeTicket.description}
                  </p>
                </div>

                {/* Progress Stepper */}
                <div className="border-y border-[#EDF1F8] py-5">
                  <p className="text-xs font-semibold text-[#010038] mb-4">
                    Alur Status Penanganan
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {STEP_ORDER.map((step, idx) => {
                      const reached = idx <= activeStepIdx;
                      const label =
                        idx === 3 && activeTicket.status === "REJECTED"
                          ? "Ditolak"
                          : STATUS_LABELS[step];

                      return (
                        <div key={step} className="space-y-1.5">
                          <div
                            className={`h-1.5 w-full rounded-full ${
                              reached
                                ? activeTicket.status === "REJECTED" && idx === 3
                                  ? "bg-[#B42318]"
                                  : "bg-[#293A80]"
                                : "bg-[#E2E8F0]"
                            }`}
                          />
                          <div className="flex items-center justify-between text-xs">
                            <span
                              className={
                                reached
                                  ? "font-semibold text-[#010038]"
                                  : "text-[#7A86A3]"
                              }
                            >
                              {label}
                            </span>
                            <span className="font-mono text-[11px] text-[#7A86A3]">
                              0{idx + 1}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Metadata Grid */}
                <dl className="grid gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-[#4C5775]">
                      Instansi Penanggung Jawab
                    </dt>
                    <dd className="mt-1 font-semibold text-[#010038]">
                      {agency?.name || activeTicket.agencyId}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#4C5775]">Lokasi Kejadian</dt>
                    <dd className="mt-1 font-medium text-[#010038]">
                      {activeTicket.location}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#4C5775]">
                      Prioritas &amp; Smart Triage
                    </dt>
                    <dd className="mt-1 text-xs leading-relaxed text-[#4C5775]">
                      <span className="font-semibold text-[#293A80]">
                        {PRIORITY_LABELS[activeTicket.priority]}
                      </span>{" "}
                      — {activeTicket.triageRuleSummary}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#4C5775]">
                      Pengalihan Instansi (Transfer Count)
                    </dt>
                    <dd className="mt-1 font-mono text-sm font-semibold text-[#010038] tabular-nums">
                      {activeTicket.transferCount} kali{" "}
                      <span className="font-sans text-xs font-normal text-[#4C5775]">
                        (SLA tidak pernah di-reset)
                      </span>
                    </dd>
                  </div>
                </dl>

                {/* Resolution Note & Public Evidence */}
                {activeTicket.resolutionNote && (
                  <div className="rounded-lg border border-[#157A4B]/25 bg-[#F3FAF6] p-4">
                    <p className="text-xs font-semibold text-[#157A4B]">
                      Catatan Resmi Penyelesaian Instansi
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#010038]">
                      {activeTicket.resolutionNote}
                    </p>
                  </div>
                )}

                {activeTicket.evidenceImage && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#010038]">
                      Dokumentasi Foto Publik
                    </p>
                    <div className="overflow-hidden rounded-xl border border-[#DCE3F1]">
                      <div className="aspect-[16/10] w-full overflow-hidden">
                        <ResilientImage
                          src={activeTicket.evidenceImage}
                          alt={
                            activeTicket.evidenceCaption || activeTicket.title
                          }
                          className="h-full w-full object-cover"
                        />
                      </div>
                      {activeTicket.evidenceCaption && (
                        <p className="bg-[#F6F8FC] px-4 py-2.5 text-xs text-[#4C5775]">
                          {activeTicket.evidenceCaption}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Cryptographic SHA-256 Audit Trail */}
              <div className="rounded-xl border border-[#DCE3F1] bg-white p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EDF1F8] pb-4">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#010038]">
                      Audit Trail Kriptografis SHA-256
                    </h3>
                    <p className="mt-0.5 text-xs text-[#4C5775]">
                      Setiap perubahan status dan pengalihan saling terhubung
                      melalui hash SHA-256 untuk mencegah manipulasi riwayat.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleVerifyHashChain}
                    disabled={verifyState.status === "checking"}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#010038] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#293A80] whitespace-nowrap cursor-pointer disabled:opacity-60"
                  >
                    <ShieldCheck
                      className="h-4 w-4 text-[#F39422]"
                      aria-hidden="true"
                    />
                    {verifyState.status === "checking"
                      ? "Memverifikasi..."
                      : "Verifikasi Integritas Hash"}
                  </button>
                </div>

                {verifyState.status === "valid" && (
                  <div className="flex items-center gap-2.5 rounded-lg border border-[#157A4B]/30 bg-[#F3FAF6] px-4 py-3 text-xs font-semibold text-[#157A4B]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      Terverifikasi Utuh: Seluruh {verifyState.count} blok audit
                      cocok dengan perhitungan ulang SHA-256 Web Crypto API.
                    </span>
                  </div>
                )}

                {verifyState.status === "invalid" && (
                  <div className="flex items-center gap-2.5 rounded-lg border border-[#B42318]/30 bg-[#FEF3F2] px-4 py-3 text-xs font-semibold text-[#B42318]">
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      Ketidaksesuaian hash terdeteksi pada entri ke-
                      {(verifyState.failedIndex ?? 0) + 1}.
                    </span>
                  </div>
                )}

                <ol className="space-y-5">
                  {activeTicket.auditTrail.map((ev, index) => (
                    <li
                      key={ev.id}
                      className="border-b border-[#EDF1F8] pb-5 last:border-b-0 last:pb-0"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold text-[#537EC5] tabular-nums">
                            #{String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="font-semibold text-[#010038]">
                            {ev.actorLabel}
                          </span>
                        </div>
                        <span className="font-mono text-[#4C5775] tabular-nums">
                          {formatDateTimeId(ev.timestamp)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-[#010038]">
                        {ev.publicSummary}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-[#64748B]">
                        <span>SHA-256: {ev.hash.slice(0, 24)}…</span>
                        <span>Prev: {ev.previousHash.slice(0, 14)}…</span>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Right 4 Columns: SLA Monitor & Privacy Notice */}
            <aside className="lg:col-span-4 space-y-5">
              <div className="rounded-xl border border-[#DCE3F1] bg-white p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#010038]">
                    <Clock className="h-4 w-4 text-[#537EC5]" aria-hidden="true" />
                    Pemantauan SLA
                  </span>
                  <SlaHealthText health={sla.health} label={sla.label} />
                </div>

                <div>
                  <p className="font-display text-xl font-bold text-[#010038] tabular-nums">
                    {sla.detail}
                  </p>
                  <p className="mt-1 text-xs text-[#4C5775]">
                    Target SLA {activeTicket.slaHours} jam sejak laporan masuk
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#EDF1F8]">
                    <div
                      className={`h-full rounded-full ${slaBarColor}`}
                      style={{ width: `${sla.elapsedPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between font-mono text-[11px] text-[#4C5775] tabular-nums">
                    <span>Masuk: {formatDateTimeId(activeTicket.createdAt)}</span>
                    <span>{sla.elapsedPct}%</span>
                  </div>
                </div>

                <dl className="space-y-2 border-t border-[#EDF1F8] pt-4 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#4C5775]">Batas Waktu SLA</dt>
                    <dd className="font-mono font-semibold text-[#010038] tabular-nums">
                      {formatDateTimeId(activeTicket.slaDeadline)}
                    </dd>
                  </div>
                  {activeTicket.completedAt && (
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#4C5775]">Waktu Selesai</dt>
                      <dd className="font-mono font-semibold text-[#157A4B] tabular-nums">
                        {formatDateTimeId(activeTicket.completedAt)}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="rounded-xl border border-[#DCE3F1] bg-[#010038] p-6 text-white space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F39422]">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>Perlindungan Privasi Aktif</span>
                </div>
                <p className="text-xs leading-relaxed text-[#D8E2F6]">
                  Pelapor:{" "}
                  <strong className="text-white">
                    {activeTicket.isAnonymous
                      ? "Anonim (Tidak Dicatat)"
                      : "Warga Terverifikasi (Nama & Kontak Disembunyikan)"}
                  </strong>
                  . Catatan internal petugas instansi tidak ditampilkan pada
                  tampilan publik ini.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "portal" })}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F39422] hover:underline cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Simulasikan pembaruan di Portal Petugas →
                </button>
              </div>
            </aside>
          </div>
        );
      })()}

      {/* Quick Public Ticket Directory */}
      <section className="mt-12">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 className="font-display text-lg font-bold text-[#010038]">
            Daftar Tiket Publik Terbaru
          </h2>
          <span className="text-xs text-[#4C5775] tabular-nums">
            {tickets.length} laporan tercatat
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#DCE3F1] bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#DCE3F1] bg-[#F6F8FC] text-xs font-semibold text-[#4C5775]">
                <th className="px-4 py-3">Kode Tiket</th>
                <th className="px-4 py-3">Ringkasan Laporan</th>
                <th className="px-4 py-3">Instansi</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Kesehatan SLA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1F8]">
              {tickets.map((t) => {
                const ag = getAgencyById(t.agencyId);
                const sla = getSlaMetrics(t);
                const isSelected = activeTicket?.code === t.code;
                return (
                  <tr
                    key={t.id}
                    onClick={() => {
                      setSelectedCode(t.code);
                      setQuery(t.code);
                      setVerifyState({ status: "idle" });
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-[#293A80]/6"
                        : "hover:bg-[#F6F8FC]"
                    }`}
                  >
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#293A80] whitespace-nowrap">
                      {t.code}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#010038] line-clamp-1">
                        {t.title}
                      </p>
                      <p className="text-xs text-[#4C5775]">
                        {t.district} · {t.category}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-[#010038] whitespace-nowrap">
                      {ag?.shortName || t.agencyId}
                    </td>
                    <td className="px-4 py-3.5">
                      <TicketStatusText status={t.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <SlaHealthText health={sla.health} label={sla.detail} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
