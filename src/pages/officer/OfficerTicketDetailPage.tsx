import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRightLeft,
  CheckCircle2,
  ExternalLink,
  FileImage,
  Lock,
  Upload,
  X,
} from "lucide-react";
import { useCivitas } from "../../context/CivitasContext";
import {
  formatDateTimeId,
  formatSlaMinutesLabel,
  getSlaMetrics,
} from "../../lib/sla";
import { TicketStatus } from "../../types/civitas";
import { ROAD_REPAIR_IMAGE } from "../../data/seedData";
import {
  PriorityText,
  SlaHealthText,
  TicketStatusText,
} from "../../components/StatusText";
import { ResilientImage } from "../../components/ResilientImage";

export function OfficerTicketDetailPage({
  ticketId,
  onNavigate,
}: {
  ticketId: string;
  onNavigate: (path: string) => void;
}) {
  const {
    tickets,
    agencies,
    settings,
    role,
    getAgencyById,
    getTicketAuditEvents,
    acceptTicket,
    updateTicketStatus,
    completeTicket,
    transferTicket,
    addTicketNote,
    addTicketEvidence,
  } = useCivitas();

  const ticket = tickets.find(
    (t) =>
      t.id === ticketId ||
      t.trackingCode.toUpperCase() === ticketId.toUpperCase(),
  );

  const [statusChoice, setStatusChoice] = useState<TicketStatus>("IN_PROGRESS");
  const [statusReason, setStatusReason] = useState("");
  const [publicNote, setPublicNote] = useState("");
  const [internalNote, setInternalNote] = useState("");

  // Complete Modal
  const [completeOpen, setCompleteOpen] = useState(false);
  const [resolutionNote, setResolutionNote] = useState("");
  const [resFiles, setResFiles] = useState<
    Array<{ name: string; sizeKb: number; type: string; previewUrl?: string }>
  >([]);
  const [completeErr, setCompleteErr] = useState("");

  // Transfer Modal
  const [transferOpen, setTransferOpen] = useState(false);
  const [targetAgencyId, setTargetAgencyId] = useState("");
  const [transferReason, setTransferReason] = useState("");
  const [transferErr, setTransferErr] = useState("");

  if (!ticket) {
    return (
      <div className="rounded-2xl border border-[#DCE3F1] bg-white p-10 text-center space-y-3">
        <h1 className="font-display text-xl font-bold text-[#010038]">
          Tiket Tidak Ditemukan
        </h1>
        <button
          type="button"
          onClick={() =>
            onNavigate(role === "ADMIN" ? "/admin/tickets" : "/officer/tickets")
          }
          className="rounded-lg bg-[#293A80] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          Kembali ke Daftar Tiket
        </button>
      </div>
    );
  }

  const agency = getAgencyById(ticket.agencyId);
  const sla = getSlaMetrics(ticket, settings.slaMethod);
  const events = getTicketAuditEvents(ticket.id);
  const allEvidence = [...ticket.attachments, ...ticket.resolutionAttachments];

  const handleStatusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (statusChoice === "REJECTED" && statusReason.trim().length < 10) return;
    updateTicketStatus(ticket.id, statusChoice, statusReason);
    setStatusReason("");
  };

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!publicNote.trim() && !internalNote.trim()) return;
    addTicketNote(ticket.id, publicNote, internalNote);
    setPublicNote("");
    setInternalNote("");
  };

  const handleCompleteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (resolutionNote.trim().length < 10) {
      setCompleteErr("Catatan penyelesaian wajib diisi minimal 10 karakter.");
      return;
    }
    if (resFiles.length === 0) {
      setCompleteErr("Lampirkan minimal 1 bukti penyelesaian.");
      return;
    }
    setCompleteErr("");
    completeTicket(ticket.id, resolutionNote, resFiles);
    setCompleteOpen(false);
    setResolutionNote("");
    setResFiles([]);
  };

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dest =
      targetAgencyId || agencies.find((a) => a.id !== ticket.agencyId)?.id || "";
    if (!dest || dest === ticket.agencyId) {
      setTransferErr("Pilih instansi tujuan yang berbeda.");
      return;
    }
    if (transferReason.trim().length < 10) {
      setTransferErr("Alasan pengalihan wajib diisi minimal 10 karakter.");
      return;
    }
    setTransferErr("");
    transferTicket(ticket.id, dest, transferReason);
    setTransferOpen(false);
    setTransferReason("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() =>
            onNavigate(role === "ADMIN" ? "/admin/tickets" : "/officer/tickets")
          }
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#293A80] hover:underline cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Daftar Tiket
        </button>

        <button
          type="button"
          onClick={() => onNavigate(`/track/${ticket.trackingCode}`)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE3F1] bg-white px-3 py-1.5 text-xs font-semibold text-[#293A80] hover:border-[#537EC5] cursor-pointer"
        >
          Lihat Tampilan Publik
          <ExternalLink className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left 8 Columns: Full Officer Ticket Detail */}
        <div className="lg:col-span-8 space-y-6">
          <section className="rounded-2xl border border-[#DCE3F1] bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDF1F8] pb-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#4C5775]">
                <span className="font-mono text-sm font-bold text-[#010038]">
                  {ticket.trackingCode}
                </span>
                <span>·</span>
                <span>{ticket.category}</span>
                <span>·</span>
                <PriorityText priority={ticket.priority} />
                <span>·</span>
                <span className="font-mono font-semibold text-[#293A80] tabular-nums">
                  Urgensi {ticket.urgencyScore}/100
                </span>
              </div>
              <TicketStatusText status={ticket.status} />
            </div>

            <div>
              <h1 className="font-display text-2xl font-bold text-[#010038]">
                {ticket.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#4C5775]">
                {ticket.description}
              </p>
            </div>

            <dl className="grid gap-4 border-y border-[#EDF1F8] py-4 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-[#4C5775]">Instansi Penanggung Jawab</dt>
                <dd className="mt-1 font-semibold text-[#010038]">
                  {agency?.name}
                </dd>
              </div>
              <div>
                <dt className="text-[#4C5775]">Lokasi Kejadian</dt>
                <dd className="mt-1 font-semibold text-[#010038]">
                  {ticket.location}, Kel. {ticket.kelurahan} (RT/RW {ticket.rtRw})
                </dd>
              </div>
              <div>
                <dt className="text-[#4C5775]">Identitas Pelapor (Khusus Staf)</dt>
                <dd className="mt-1 flex items-center gap-1.5 font-semibold text-[#010038]">
                  <Lock className="h-3.5 w-3.5 text-[#537EC5]" />
                  {ticket.isAnonymous
                    ? "Anonim (Identitas tidak dicatat)"
                    : `${ticket.reporterName || "Warga"} · ${ticket.reporterContact || "-"}`}
                </dd>
              </div>
              <div>
                <dt className="text-[#4C5775]">Alasan Smart Triage</dt>
                <dd className="mt-1 text-[#010038]">{ticket.triageReason}</dd>
              </div>
            </dl>

            {/* Evidence + Simulate Upload */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-[#010038]">
                  Bukti &amp; Dokumentasi ({allEvidence.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    addTicketEvidence(ticket.id, {
                      name: `foto-survei-petugas-${allEvidence.length + 1}.jpg`,
                      sizeKb: 540,
                      type: "image/jpeg",
                      previewUrl: ROAD_REPAIR_IMAGE,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 py-1.5 text-xs font-semibold text-[#293A80] hover:border-[#537EC5] cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Simulasi Upload Bukti
                </button>
              </div>

              {allEvidence.length === 0 ? (
                <p className="text-xs text-[#4C5775]">
                  Belum ada file bukti terlampir.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {allEvidence.map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center gap-3 rounded-xl border border-[#DCE3F1] bg-[#F6F8FC] p-2.5 text-xs"
                    >
                      {att.previewUrl ? (
                        <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg">
                          <ResilientImage
                            src={att.previewUrl}
                            alt={att.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : (
                        <FileImage className="h-6 w-6 shrink-0 text-[#537EC5]" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#010038]">
                          {att.name}
                        </p>
                        <p className="text-[#4C5775]">
                          {att.uploadedBy === "OFFICER" ? "Petugas" : "Warga"} ·{" "}
                          {att.sizeKb} KB
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Transfer History */}
            {ticket.transferHistory.length > 0 && (
              <div className="rounded-xl border border-[#F39422]/35 bg-[#FFF9F0] p-4 space-y-2">
                <p className="text-xs font-bold text-[#010038]">
                  Riwayat Pengalihan Instansi ({ticket.transferCount}x — SLA Tidak
                  Di-reset)
                </p>
                {ticket.transferHistory.map((tr) => (
                  <div key={tr.id} className="text-xs text-[#4C5775]">
                    <span className="font-semibold text-[#010038]">
                      {getAgencyById(tr.fromAgencyId)?.shortName} →{" "}
                      {getAgencyById(tr.toAgencyId)?.shortName}
                    </span>{" "}
                    ({formatDateTimeId(tr.timestamp)}): {tr.reason}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Full Timeline Including Internal Notes */}
          <section className="rounded-2xl border border-[#DCE3F1] bg-white p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#010038]">
              Timeline Lengkap (Termasuk Catatan Internal Petugas)
            </h2>
            <ol className="space-y-4">
              {events.map((ev) => (
                <li
                  key={ev.id}
                  className="border-b border-[#EDF1F8] pb-4 last:border-b-0 last:pb-0 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#010038]">
                      #{ev.sequence} · {ev.actorLabel} ({ev.eventType})
                    </span>
                    <span className="font-mono text-[#4C5775] tabular-nums">
                      {formatDateTimeId(ev.timestamp)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#010038]">
                    {ev.publicSummary}
                  </p>
                  {ev.internalNote && (
                    <p className="mt-2 rounded-lg bg-[#F6F8FC] px-3 py-2 text-xs text-[#293A80]">
                      <strong>Catatan Internal (Rahasia):</strong>{" "}
                      {ev.internalNote}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Right 4 Columns: Officer Action Panel */}
        <aside className="lg:col-span-4 space-y-5">
          {/* SLA Status Box */}
          <div className="rounded-2xl border border-[#DCE3F1] bg-white p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#4C5775]">
                Status SLA ({formatSlaMinutesLabel(ticket.slaMinutes)})
              </span>
              <SlaHealthText health={sla.health} label={`${sla.utilizationPct}%`} />
            </div>
            <p className="font-display text-lg font-bold text-[#010038]">
              {sla.detail}
            </p>
            <p className="font-mono text-[11px] text-[#4C5775]">
              Batas: {formatDateTimeId(ticket.slaDeadline)}
            </p>
          </div>

          {/* Primary Actions */}
          <div className="rounded-2xl border border-[#DCE3F1] bg-white p-5 space-y-4">
            <h2 className="font-display text-sm font-bold text-[#010038]">
              Panel Aksi Petugas
            </h2>

            {ticket.status === "NEW" && (
              <button
                type="button"
                onClick={() => acceptTicket(ticket.id)}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#293A80] text-xs font-semibold text-white hover:bg-[#010038] cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                Terima Laporan
              </button>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCompleteOpen(true)}
                disabled={ticket.status === "COMPLETED"}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#F39422] px-3 text-xs font-bold text-[#010038] hover:bg-[#e18516] disabled:opacity-50 cursor-pointer"
              >
                Selesaikan
              </button>
              <button
                type="button"
                onClick={() => {
                  const other = agencies.find((a) => a.id !== ticket.agencyId);
                  setTargetAgencyId(other?.id || "");
                  setTransferOpen(true);
                }}
                disabled={ticket.status === "COMPLETED"}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#DCE3F1] bg-white px-3 text-xs font-semibold text-[#010038] hover:border-[#537EC5] disabled:opacity-50 cursor-pointer"
              >
                <ArrowRightLeft className="h-3.5 w-3.5" />
                Alihkan
              </button>
            </div>

            {/* Update Status Form */}
            <form
              onSubmit={handleStatusSubmit}
              className="space-y-2.5 border-t border-[#EDF1F8] pt-4"
            >
              <label htmlFor="act-status" className="block text-xs font-semibold text-[#010038]">
                Ubah Status Penanganan
              </label>
              <select
                id="act-status"
                value={statusChoice}
                onChange={(e) => setStatusChoice(e.target.value as TicketStatus)}
                className="h-9 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-2.5 text-xs text-[#010038]"
              >
                <option value="ACCEPTED">Diterima (ACCEPTED)</option>
                <option value="IN_PROGRESS">Diproses (IN_PROGRESS)</option>
                <option value="REJECTED">Ditolak (REJECTED)</option>
              </select>
              <input
                type="text"
                value={statusReason}
                onChange={(e) => setStatusReason(e.target.value)}
                placeholder={
                  statusChoice === "REJECTED"
                    ? "Wajib isi alasan penolakan publik..."
                    : "Catatan singkat perubahan status (opsional)"
                }
                className="h-9 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 text-xs text-[#010038]"
              />
              <button
                type="submit"
                className="h-9 w-full rounded-lg border border-[#293A80] text-xs font-semibold text-[#293A80] hover:bg-[#293A80] hover:text-white cursor-pointer"
              >
                Terapkan Status
              </button>
            </form>

            {/* Add Public & Internal Note Form */}
            <form
              onSubmit={handleNoteSubmit}
              className="space-y-2.5 border-t border-[#EDF1F8] pt-4"
            >
              <p className="text-xs font-semibold text-[#010038]">
                Tambah Catatan Penanganan
              </p>
              <textarea
                rows={2}
                value={publicNote}
                onChange={(e) => setPublicNote(e.target.value)}
                placeholder="Catatan Publik (tampil di pelacakan warga)..."
                className="w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] p-2.5 text-xs text-[#010038]"
              />
              <textarea
                rows={2}
                value={internalNote}
                onChange={(e) => setInternalNote(e.target.value)}
                placeholder="Catatan Internal (rahasia, tidak tampil ke publik)..."
                className="w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] p-2.5 text-xs text-[#010038]"
              />
              <button
                type="submit"
                className="h-9 w-full rounded-lg bg-[#010038] text-xs font-semibold text-white hover:bg-[#293A80] cursor-pointer"
              >
                Simpan Catatan
              </button>
            </form>
          </div>
        </aside>
      </div>

      {/* Modal Selesaikan Laporan */}
      {completeOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#010038]/55 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleCompleteSubmit}
            className="w-full max-w-lg rounded-2xl border border-[#DCE3F1] bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-[#010038]">
                  Selesaikan Laporan {ticket.trackingCode}
                </h3>
                <p className="text-xs text-[#4C5775]">
                  Wajib menyertakan catatan penyelesaian publik dan minimal 1 bukti.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCompleteOpen(false)}
                className="p-1 text-[#7A86A3] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {completeErr && (
              <p className="rounded-lg bg-[#FEF3F2] px-3 py-2 text-xs font-semibold text-[#B42318]">
                {completeErr}
              </p>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#010038]">
                Catatan Penyelesaian Publik *
              </label>
              <textarea
                rows={3}
                value={resolutionNote}
                onChange={(e) => setResolutionNote(e.target.value)}
                placeholder="Jelaskan hasil pekerjaan yang telah tuntas di lapangan..."
                className="mt-1.5 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] p-3 text-xs text-[#010038]"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#010038]">
                File Bukti Penyelesaian *
              </label>
              <button
                type="button"
                onClick={() =>
                  setResFiles((prev) => [
                    ...prev,
                    {
                      name: `bukti-selesai-${prev.length + 1}.jpg`,
                      sizeKb: 512,
                      type: "image/jpeg",
                      previewUrl: ROAD_REPAIR_IMAGE,
                    },
                  ])
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#537EC5] bg-[#F6F8FC] px-3.5 py-2 text-xs font-semibold text-[#293A80] cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />+ Simulasi Lampirkan Bukti
                Selesai ({resFiles.length})
              </button>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCompleteOpen(false)}
                className="h-10 rounded-lg border border-[#DCE3F1] px-4 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="h-10 rounded-lg bg-[#157A4B] px-5 text-xs font-bold text-white cursor-pointer"
              >
                Konfirmasi Selesai
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Alihkan ke Instansi Lain */}
      {transferOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#010038]/55 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleTransferSubmit}
            className="w-full max-w-lg rounded-2xl border border-[#DCE3F1] bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between">
              <h3 className="font-display text-lg font-bold text-[#010038]">
                Alihkan {ticket.trackingCode} ke Instansi Lain
              </h3>
              <button
                type="button"
                onClick={() => setTransferOpen(false)}
                className="p-1 text-[#7A86A3] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-[#F39422]/45 bg-[#FFF9F0] p-3 text-xs text-[#7C4706]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#C56E08]" />
              <span>
                <strong>Peringatan SLA:</strong> Pengalihan menambah Transfer
                Count dan <strong>TIDAK me-reset batas SLA</strong> (
                {formatDateTimeId(ticket.slaDeadline)}).
              </span>
            </div>

            {transferErr && (
              <p className="rounded-lg bg-[#FEF3F2] px-3 py-2 text-xs font-semibold text-[#B42318]">
                {transferErr}
              </p>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#010038]">
                Instansi Tujuan *
              </label>
              <select
                value={targetAgencyId}
                onChange={(e) => setTargetAgencyId(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 text-xs text-[#010038]"
              >
                {agencies
                  .filter((a) => a.isActive && a.id !== ticket.agencyId)
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.code})
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#010038]">
                Alasan Pengalihan Wajib (Terbuka ke Publik) *
              </label>
              <textarea
                rows={3}
                value={transferReason}
                onChange={(e) => setTransferReason(e.target.value)}
                placeholder="Jelaskan alasan kewenangan teknis instansi tujuan..."
                className="mt-1.5 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] p-3 text-xs text-[#010038]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTransferOpen(false)}
                className="h-10 rounded-lg border border-[#DCE3F1] px-4 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="h-10 rounded-lg bg-[#293A80] px-5 text-xs font-bold text-white hover:bg-[#010038] cursor-pointer"
              >
                Alihkan Laporan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
