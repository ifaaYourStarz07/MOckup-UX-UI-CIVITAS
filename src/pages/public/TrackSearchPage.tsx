import React, { useState } from "react";
import { AlertCircle, ArrowLeft, Clock, Search } from "lucide-react";
import { useCivitas } from "../../context/CivitasContext";
import { getSlaMetrics } from "../../lib/sla";
import { PriorityText, SlaHealthText, TicketStatusText } from "../../components/StatusText";

const SCENARIO_CODES = [
  { code: "CIV-2026-001", note: "Darurat • Mendekati SLA (Warning)" },
  { code: "CIV-2026-002", note: "Anonim • Terlambat & Eskalasi" },
  { code: "CIV-2026-006", note: "Selesai Tepat Waktu + Bukti" },
  { code: "CIV-2026-008", note: "Dialihkan (Transfer 1x) & Overdue" },
  { code: "CIV-2026-011", note: "Selesai Melewati SLA" },
  { code: "CIV-2026-015", note: "Ditolak dengan Alasan Publik" },
];

export function TrackSearchPage({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const { tickets, recentTrackCodes, getAgencyById, settings, addRecentTrackCode } =
    useCivitas();
  const [codeInput, setCodeInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    if (!cleaned) {
      setErrorMsg("Masukkan kode pelacakan, contoh: CIV-2026-001.");
      return;
    }
    const found = tickets.find((t) => t.trackingCode.toUpperCase() === cleaned);
    if (!found) {
      setErrorMsg(
        `Kode "${cleaned}" tidak ditemukan. Pastikan format CIV-2026-XXX sesuai.`,
      );
      return;
    }
    setErrorMsg("");
    addRecentTrackCode(found.trackingCode);
    onNavigate(`/track/${found.trackingCode}`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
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
          Lacak Laporan Publik
        </h1>
        <p className="mt-1.5 text-sm text-[#4C5775]">
          Masukkan kode tiket (<span className="font-mono">CIV-2026-XXX</span>)
          untuk memeriksa progres instansi, sisa SLA, dan Audit Trail SHA-256.
        </p>
      </div>

      {/* Search Box */}
      <div className="rounded-2xl border border-[#DCE3F1] bg-white p-6 sm:p-8 space-y-5">
        <form onSubmit={handleSubmit} className="space-y-2.5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4C5775]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                placeholder="Ketik kode tracking (contoh: CIV-2026-001)"
                aria-label="Kode tracking laporan"
                className="h-12 w-full rounded-xl border border-[#DCE3F1] bg-[#F6F8FC] pl-10 pr-4 font-mono text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="h-12 rounded-xl bg-[#293A80] px-7 text-sm font-semibold text-white hover:bg-[#010038] whitespace-nowrap cursor-pointer"
            >
              Cari Tiket
            </button>
          </div>
          {errorMsg && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#B42318]">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errorMsg}
            </p>
          )}
        </form>

        {/* Recent Searches */}
        {recentTrackCodes.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[#EDF1F8] pt-4 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#4C5775]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Pencarian Terakhir:
            </span>
            {recentTrackCodes.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onNavigate(`/track/${code}`)}
                className="font-mono font-semibold text-[#293A80] hover:text-[#537EC5] hover:underline cursor-pointer"
              >
                {code}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 6 Scenario Cards */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#010038]">
            6 Contoh Skenario Tiket Simulasi
          </h2>
          <p className="text-xs text-[#4C5775]">
            Klik salah satu kartu untuk melihat detail pelacakan publik dan
            status SLA yang berbeda.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SCENARIO_CODES.map(({ code, note }) => {
            const ticket = tickets.find((t) => t.trackingCode === code);
            if (!ticket) return null;
            const agency = getAgencyById(ticket.agencyId);
            const sla = getSlaMetrics(ticket, settings.slaMethod);

            return (
              <button
                key={code}
                type="button"
                onClick={() => {
                  addRecentTrackCode(code);
                  onNavigate(`/track/${code}`);
                }}
                className="group flex flex-col justify-between rounded-2xl border border-[#DCE3F1] bg-white p-5 text-left transition-colors hover:border-[#293A80] cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#293A80] group-hover:underline">
                      {ticket.trackingCode}
                    </span>
                    <TicketStatusText status={ticket.status} />
                  </div>
                  <p className="text-xs font-semibold text-[#537EC5]">{note}</p>
                  <h3 className="font-display text-sm font-bold text-[#010038] line-clamp-2">
                    {ticket.title}
                  </h3>
                  <p className="text-xs text-[#4C5775]">
                    {agency?.shortName} · Kel. {ticket.kelurahan}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#EDF1F8] pt-3">
                  <PriorityText priority={ticket.priority} />
                  <SlaHealthText health={sla.health} label={sla.shortLabel} />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
