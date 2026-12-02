import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRightLeft,
  CheckCircle2,
  ExternalLink,
  Lock,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { useCivitas } from "../context/CivitasContext";
import { formatDateTimeId, getSlaMetrics, PRIORITY_LABELS } from "../lib/sla";
import { AppRoute, TicketStatus } from "../types/civitas";
import { SlaHealthText, TicketStatusText } from "../components/StatusText";

interface PortalPageProps {
  onNavigate: (next: AppRoute) => void;
}

export function PortalPage({ onNavigate }: PortalPageProps) {
  const {
    tickets,
    agencies,
    getAgencyById,
    updateTicketStatus,
    transferTicket,
    resetDemoData,
  } = useCivitas();

  const [officerAgencyId, setOfficerAgencyId] = useState<string>("ALL");
  const [selectedTicketId, setSelectedTicketId] = useState<string>(
    tickets[1]?.id || tickets[0]?.id || "",
  );
  const [actionMode, setActionMode] = useState<"STATUS" | "TRANSFER">("STATUS");
  const [nextStatus, setNextStatus] = useState<TicketStatus>("IN_PROGRESS");
  const [publicSummary, setPublicSummary] = useState("");
  const [internalNote, setInternalNote] = useState("");
  const [targetAgencyId, setTargetAgencyId] = useState("dishub");
  const [transferReason, setTransferReason] = useState("");
  const [feedback, setFeedback] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const visibleTickets = useMemo(() => {
    if (officerAgencyId === "ALL") return tickets;
    return tickets.filter((t) => t.agencyId === officerAgencyId);
  }, [tickets, officerAgencyId]);

  const activeTicket =
    visibleTickets.find((t) => t.id === selectedTicketId) || visibleTickets[0];

  const actorLabel =
    officerAgencyId === "ALL"
      ? "Koordinator Inspektorat Daerah"
      : `Petugas ${getAgencyById(officerAgencyId)?.shortName || "Instansi"}`;

  const handleStatusUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket) return;
    if (publicSummary.trim().length < 10) {
      setErrorMsg(
        "Catatan pembaruan publik wajib diisi minimal 10 karakter agar warga memahami progres.",
      );
      return;
    }

    setErrorMsg("");
    updateTicketStatus(
      activeTicket.id,
      nextStatus,
      actorLabel,
      publicSummary,
      internalNote,
      nextStatus === "COMPLETED" || nextStatus === "REJECTED"
        ? publicSummary
        : undefined,
    );
    setPublicSummary("");
    setInternalNote("");
    setFeedback(
      `Status ${activeTicket.code} diperbarui dan blok SHA-256 baru telah disegel.`,
    );
  };

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket) return;
    if (targetAgencyId === activeTicket.agencyId) {
      setErrorMsg("Pilih instansi tujuan yang berbeda dari instansi saat ini.");
      return;
    }
    if (transferReason.trim().length < 12) {
      setErrorMsg(
        "Alasan pengalihan wajib diisi jelas (minimal 12 karakter) untuk transparansi publik.",
      );
      return;
    }

    setErrorMsg("");
    transferTicket(
      activeTicket.id,
      targetAgencyId,
      actorLabel,
      transferReason,
      internalNote,
    );
    setTransferReason("");
    setInternalNote("");
    setFeedback(
      `${activeTicket.code} berhasil dialihkan tanpa me-reset tenggat SLA awal.`,
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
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
            Portal Petugas &amp; Simulasi Operasional
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#4C5775]">
            Simulasikan tindakan petugas instansi secara langsung. Setiap aksi
            menambah blok hash SHA-256, menjaga SLA tetap berjalan saat
            dialihkan, dan memisahkan catatan internal dari tampilan publik.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Pilih peran instansi petugas"
            value={officerAgencyId}
            onChange={(e) => {
              setOfficerAgencyId(e.target.value);
              setFeedback("");
              setErrorMsg("");
            }}
            className="h-10 rounded-lg border border-[#DCE3F1] bg-white px-3 text-xs font-semibold text-[#010038] focus:border-[#537EC5] focus:outline-none"
          >
            <option value="ALL">Peran: Inspektorat (Semua Instansi)</option>
            {agencies.map((ag) => (
              <option key={ag.id} value={ag.id}>
                Peran: Petugas {ag.shortName}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              resetDemoData();
              setFeedback("Data simulasi dikembalikan ke kondisi awal.");
              setErrorMsg("");
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#DCE3F1] bg-white px-3.5 text-xs font-semibold text-[#4C5775] hover:border-[#537EC5] hover:text-[#010038] whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Simulasi
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Queue 5 Columns */}
        <div className="lg:col-span-5 rounded-xl border border-[#DCE3F1] bg-white overflow-hidden">
          <div className="border-b border-[#DCE3F1] bg-[#F6F8FC] px-5 py-3.5 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#010038]">
              Antrean Tiket ({visibleTickets.length})
            </h2>
            <span className="text-xs text-[#4C5775]">{actorLabel}</span>
          </div>

          <div className="divide-y divide-[#EDF1F8] max-h-[640px] overflow-y-auto">
            {visibleTickets.map((t) => {
              const selected = activeTicket?.id === t.id;
              const sla = getSlaMetrics(t);
              const ag = getAgencyById(t.agencyId);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSelectedTicketId(t.id);
                    setFeedback("");
                    setErrorMsg("");
                    const otherAgency = agencies.find(
                      (a) => a.id !== t.agencyId,
                    );
                    if (otherAgency) setTargetAgencyId(otherAgency.id);
                  }}
                  className={`w-full px-5 py-4 text-left transition-colors cursor-pointer ${
                    selected ? "bg-[#293A80]/8" : "hover:bg-[#F6F8FC]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#293A80]">
                      {t.code}
                    </span>
                    <TicketStatusText status={t.status} />
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#010038] line-clamp-1">
                    {t.title}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4C5775]">
                    <span>
                      {ag?.shortName} · {PRIORITY_LABELS[t.priority]}
                    </span>
                    <SlaHealthText health={sla.health} label={sla.detail} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Action Workbench 7 Columns */}
        {activeTicket ? (
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-xl border border-[#DCE3F1] bg-white p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EDF1F8] pb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#4C5775]">
                    <span className="font-mono font-bold text-[#010038]">
                      {activeTicket.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {getAgencyById(activeTicket.agencyId)?.name}
                    </span>
                  </div>
                  <h2 className="mt-1 font-display text-xl font-bold text-[#010038]">
                    {activeTicket.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#4C5775]">
                    Lokasi: {activeTicket.location} ({activeTicket.district})
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ page: "track", code: activeTicket.code })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE3F1] px-3 py-1.5 text-xs font-semibold text-[#293A80] hover:border-[#537EC5] whitespace-nowrap cursor-pointer"
                >
                  Lihat Tampilan Publik
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              {/* Officer-only Reporter Info */}
              <div className="rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-[#010038]">
                  <Lock className="h-3.5 w-3.5 text-[#537EC5]" aria-hidden="true" />
                  <span>
                    Identitas Pelapor (Khusus Petugas):{" "}
                    <strong>
                      {activeTicket.isAnonymous
                        ? "Pelapor Anonim"
                        : `${activeTicket.reporterName || "Warga"} (${activeTicket.reporterContact || "tanpa kontak"})`}
                    </strong>
                  </span>
                </div>
                <span className="font-mono text-[#4C5775] tabular-nums">
                  Tenggat SLA: {formatDateTimeId(activeTicket.slaDeadline)}
                </span>
              </div>

              {/* Mode Switcher */}
              <div className="flex items-center gap-1 rounded-lg bg-[#F6F8FC] p-1 border border-[#DCE3F1] w-fit">
                <button
                  type="button"
                  onClick={() => {
                    setActionMode("STATUS");
                    setErrorMsg("");
                  }}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    actionMode === "STATUS"
                      ? "bg-[#293A80] text-white"
                      : "text-[#4C5775] hover:text-[#010038]"
                  }`}
                >
                  Perbarui Status Penanganan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActionMode("TRANSFER");
                    setErrorMsg("");
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    actionMode === "TRANSFER"
                      ? "bg-[#293A80] text-white"
                      : "text-[#4C5775] hover:text-[#010038]"
                  }`}
                >
                  <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Alihkan ke Instansi Lain
                </button>
              </div>

              {feedback && (
                <div className="flex items-center gap-2 rounded-lg border border-[#157A4B]/30 bg-[#F3FAF6] px-4 py-3 text-xs font-semibold text-[#157A4B]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{feedback}</span>
                </div>
              )}

              {errorMsg && (
                <div className="rounded-lg border border-[#B42318]/30 bg-[#FEF3F2] px-4 py-3 text-xs font-semibold text-[#B42318]">
                  {errorMsg}
                </div>
              )}

              {actionMode === "STATUS" ? (
                <form onSubmit={handleStatusUpdate} className="space-y-4">
                  <div>
                    <label
                      htmlFor="portal-status"
                      className="block text-xs font-semibold text-[#010038]"
                    >
                      Tahap Status Berikutnya
                    </label>
                    <select
                      id="portal-status"
                      value={nextStatus}
                      onChange={(e) =>
                        setNextStatus(e.target.value as TicketStatus)
                      }
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                    >
                      <option value="ACCEPTED">
                        Diterima — Verifikasi Instansi
                      </option>
                      <option value="IN_PROGRESS">
                        Diproses — Tindak Lanjut Lapangan
                      </option>
                      <option value="COMPLETED">
                        Selesai — Laporan Dituntaskan
                      </option>
                      <option value="REJECTED">
                        Ditolak — Tidak Memenuhi Kriteria (Wajib Alasan)
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="portal-public-note"
                      className="block text-xs font-semibold text-[#010038]"
                    >
                      Catatan Publik (Tampil pada Pelacakan &amp; Dikunci SHA-256)
                    </label>
                    <textarea
                      id="portal-public-note"
                      rows={3}
                      value={publicSummary}
                      onChange={(e) => setPublicSummary(e.target.value)}
                      placeholder="Contoh: Tim teknis telah mengganti panel dan melakukan uji nyala di lokasi..."
                      className="mt-1.5 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] p-3 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="portal-internal-note"
                      className="block text-xs font-semibold text-[#010038]"
                    >
                      Catatan Internal Petugas (Opsional — Disembunyikan dari
                      Publik)
                    </label>
                    <input
                      id="portal-internal-note"
                      type="text"
                      value={internalNote}
                      onChange={(e) => setInternalNote(e.target.value)}
                      placeholder="Catatan koordinasi internal lintas bidang..."
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#F39422] px-5 py-2.5 text-sm font-bold text-[#010038] hover:bg-[#e18516] cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Simpan &amp; Segel SHA-256
                  </button>
                </form>
              ) : (
                <form onSubmit={handleTransferSubmit} className="space-y-4">
                  <div className="rounded-lg border border-[#F39422]/40 bg-[#FFF8EE] p-3.5 text-xs text-[#7C4706]">
                    Pengalihan antarinstansi menambah{" "}
                    <strong>Transfer Count</strong> dan{" "}
                    <strong>tidak me-reset tenggat waktu SLA</strong> (
                    {formatDateTimeId(activeTicket.slaDeadline)}).
                  </div>

                  <div>
                    <label
                      htmlFor="portal-target-agency"
                      className="block text-xs font-semibold text-[#010038]"
                    >
                      Instansi Tujuan Pengalihan
                    </label>
                    <select
                      id="portal-target-agency"
                      value={targetAgencyId}
                      onChange={(e) => setTargetAgencyId(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                    >
                      {agencies.map((ag) => (
                        <option
                          key={ag.id}
                          value={ag.id}
                          disabled={ag.id === activeTicket.agencyId}
                        >
                          {ag.name}{" "}
                          {ag.id === activeTicket.agencyId
                            ? "(Instansi Saat Ini)"
                            : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="portal-transfer-reason"
                      className="block text-xs font-semibold text-[#010038]"
                    >
                      Alasan Pengalihan Wajib (Terbuka untuk Publik)
                    </label>
                    <textarea
                      id="portal-transfer-reason"
                      rows={3}
                      value={transferReason}
                      onChange={(e) => setTransferReason(e.target.value)}
                      placeholder="Jelaskan dasar kewenangan mengapa tiket dialihkan ke instansi tujuan..."
                      className="mt-1.5 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] p-3 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#293A80] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#010038] cursor-pointer"
                  >
                    <ArrowRightLeft className="h-4 w-4" aria-hidden="true" />
                    Konfirmasi Pengalihan Instansi
                  </button>
                </form>
              )}
            </div>

            {/* Internal + Public Audit Preview */}
            <div className="rounded-xl border border-[#DCE3F1] bg-white p-6 space-y-4">
              <h3 className="font-display text-sm font-bold text-[#010038]">
                Riwayat Lengkap (Termasuk Catatan Internal Petugas)
              </h3>
              <ol className="space-y-4">
                {activeTicket.auditTrail.map((ev) => (
                  <li
                    key={ev.id}
                    className="border-b border-[#EDF1F8] pb-3.5 last:border-b-0 last:pb-0 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#010038]">
                        {ev.actorLabel}
                      </span>
                      <span className="font-mono text-[#4C5775] tabular-nums">
                        {formatDateTimeId(ev.timestamp)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#010038]">
                      {ev.publicSummary}
                    </p>
                    {ev.internalNote && (
                      <p className="mt-1.5 rounded bg-[#F6F8FC] px-2.5 py-1.5 text-xs text-[#293A80]">
                        <strong>Catatan Internal (Rahasia):</strong>{" "}
                        {ev.internalNote}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-7 rounded-xl border border-[#DCE3F1] bg-white p-10 text-center">
            <p className="font-display text-base font-bold text-[#010038]">
              Tidak ada tiket pada instansi ini
            </p>
            <p className="mt-1 text-xs text-[#4C5775]">
              Pilih peran Inspektorat untuk melihat seluruh antrean laporan.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
