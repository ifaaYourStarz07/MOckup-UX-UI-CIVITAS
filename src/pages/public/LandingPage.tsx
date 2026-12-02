import React, { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  Clock,
  Cpu,
  FilePlus2,
  Lock,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useCivitas } from "../../context/CivitasContext";
import { getSlaMetrics } from "../../lib/sla";
import { HERO_IMAGE, ROAD_REPAIR_IMAGE } from "../../data/seedData";
import { ResilientImage } from "../../components/ResilientImage";

const FAQS = [
  {
    q: "Apakah saya harus membuat akun atau login untuk melapor?",
    a: "Tidak. Warga dapat mengirim laporan dan melacak status penanganannya tanpa login, termasuk menggunakan mode laporan anonim.",
  },
  {
    q: "Bagaimana Civitas menentukan instansi tujuan laporan?",
    a: "Sistem menjalankan Smart Triage berbasis kata kunci dan kategori untuk mengisi instansi tujuan, prioritas, skor urgensi, dan target SLA secara otomatis.",
  },
  {
    q: "Apakah target waktu (SLA) di-reset jika laporan dialihkan ke instansi lain?",
    a: "Tidak. Pengalihan wajib disertai alasan tertulis, menambah jumlah transfer, dan tidak pernah me-reset SLA yang sedang berjalan.",
  },
  {
    q: "Apa fungsi Audit Trail SHA-256 di Civitas?",
    a: "Setiap perubahan status, catatan, pengalihan, atau eskalasi dikunci dalam rantai hash SHA-256 agar integritas riwayat dapat diverifikasi kapan saja.",
  },
];

const WORKFLOW_STEPS = [
  {
    num: "01",
    title: "Kirim Laporan",
    desc: "Tulis lokasi dan unggah foto bukti tanpa perlu login. Opsi pelapor anonim tersedia.",
    icon: FilePlus2,
  },
  {
    num: "02",
    title: "Smart Triage",
    desc: "Kategori, instansi tujuan, prioritas, dan target waktu SLA ditetapkan otomatis.",
    icon: Cpu,
  },
  {
    num: "03",
    title: "Penanganan & SLA",
    desc: "Petugas instansi memverifikasi dan memproses laporan sesuai hitungan mundur SLA.",
    icon: Clock,
  },
  {
    num: "04",
    title: "Selesai & Audit",
    desc: "Bukti penyelesaian dipublikasikan secara terbuka dan dikunci hash SHA-256.",
    icon: ShieldCheck,
  },
];

const STATUS_STAGES = [
  { code: "01", name: "Baru", detail: "Masuk & klasifikasi otomatis" },
  { code: "02", name: "Diterima", detail: "Verifikasi instansi tujuan" },
  { code: "03", name: "Diproses", detail: "Tindak lanjut lapangan" },
  { code: "04", name: "Selesai / Ditolak", detail: "Wajib catatan & bukti" },
];

const PRIVACY_POINTS = [
  "Identitas pelapor anonim terlindungi penuh",
  "Nomor kontak dan email tidak pernah dipublikasikan",
  "Catatan koordinasi internal hanya terlihat oleh petugas",
];

const fmtInt = (n: number) => new Intl.NumberFormat("id-ID").format(n);

function AgencyLineIcon({ code }: { code: string }) {
  switch (code) {
    case "DISHUB":
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
          <circle cx="12" cy="7" r="1.6" />
          <circle cx="12" cy="12" r="1.6" />
          <circle cx="12" cy="17" r="1.6" />
        </svg>
      );
    case "DPU":
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 20L8.5 4h7L19 20" />
          <path d="M12 6.5v2.5" />
          <path d="M12 12v2.5" />
          <path d="M12 17.5V20" />
        </svg>
      );
    case "DLH":
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M19 4C11.5 4 6 8.5 6 16c0 1.4.2 2.7.6 3.8C8 20 9.6 20 11 20c5.5 0 9-4.5 9-11.5V4h-1Z" />
          <path d="M6 20c2.5-3.2 5.7-6.2 9.5-8.5" />
        </svg>
      );
    case "SATPOL":
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3L4.5 6v5.8c0 4.8 3.2 8.9 7.5 10.2 4.3-1.3 7.5-5.4 7.5-10.2V6L12 3Z" />
          <path d="M9.5 12.2l1.8 1.8 3.4-3.6" />
        </svg>
      );
    case "DINSOS":
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 13.5s-4.5-2.8-4.5-6a2.6 2.6 0 0 1 4.5-1.8 2.6 2.6 0 0 1 4.5 1.8c0 3.2-4.5 6-4.5 6Z" />
          <path d="M4 16.5l3.2 2.4c1 .7 2.2 1.1 3.4 1.1h4.9a1.8 1.8 0 0 0 0-3.6h-3.8" />
          <path d="M4 14.5v5.5" />
        </svg>
      );
    default:
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M9 9h6M9 13h6M9 17h4" />
        </svg>
      );
  }
}

export function LandingPage({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const { tickets, agencies, settings } = useCivitas();
  const [quickCode, setQuickCode] = useState("");
  const [quickError, setQuickError] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const total = tickets.length;
  const completed = tickets.filter((t) => t.status === "COMPLETED").length;
  const inProgress = tickets.filter(
    (t) => t.status === "IN_PROGRESS" || t.status === "ACCEPTED",
  ).length;
  const onTimeCompleted = tickets.filter(
    (t) =>
      t.status === "COMPLETED" &&
      getSlaMetrics(t, settings.slaMethod).health === "COMPLETED_ONTIME",
  ).length;
  const onTimePct =
    completed > 0 ? Math.round((onTimeCompleted / completed) * 100) : 0;

  const activeAgencies = agencies.filter((a) => a.isActive);

  const slaPillClass =
    onTimePct >= 90
      ? "bg-[#2E7D5B] text-white"
      : onTimePct >= 70
        ? "bg-[#FCA311] text-[#14213D]"
        : "bg-[#C0392B] text-white";

  const handleQuickTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickCode.trim().toUpperCase();
    if (!cleaned) {
      setQuickError("Masukkan kode tiket, contoh: CIV-2026-001.");
      return;
    }
    setQuickError("");
    onNavigate(`/track/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="bg-white text-[#14213D]">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-[#14213D] text-white">
        {/* Background photography + measured directional scrim + subtle architectural grid */}
        <div className="absolute inset-0">
          <ResilientImage
            src={HERO_IMAGE}
            alt="Gedung pelayanan publik modern pada senja hari"
            className="h-full w-full object-cover object-center opacity-35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#14213D] via-[#14213D]/90 to-[#14213D]/72"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(135deg, #FFFFFF 0px, #FFFFFF 1px, transparent 1px, transparent 22px)",
            }}
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            {/* Left Proposition */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-3 text-xs font-semibold tracking-wide text-white/80">
                <span
                  aria-hidden="true"
                  className="h-[2px] w-8 rounded-full bg-[#FCA311]"
                />
                <span>Civic Integrity &amp; Transparency System</span>
              </div>

              <h1 className="max-w-2xl font-display text-[clamp(2.1rem,4vw,3.45rem)] font-bold leading-[1.1] tracking-tight text-white [text-wrap:balance]">
                Sampaikan Aduan Publik, Pantau Penanganan Secara Terbuka.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
                Lapor cepat tanpa login, penanggung jawab instansi jelas,
                tenggat SLA terukur, dan riwayat terverifikasi SHA-256.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate("/report")}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#FCA311] px-6 py-3 text-sm font-bold text-[#14213D] transition-colors hover:bg-[#FCA311]/90 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCA311] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14213D]"
                >
                  <FilePlus2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Buat Laporan Sekarang
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("/track")}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/18 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#14213D]"
                >
                  <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Lacak Laporan
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("/transparency")}
                  className="inline-flex min-h-[46px] items-center gap-1.5 rounded-lg px-3 py-3 text-sm font-semibold text-white/85 transition-colors hover:text-[#FCA311] whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Lihat Transparansi
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>

              {/* Clean unboxed trust metadata */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/15 pt-5 text-xs text-white/75">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#FCA311]" aria-hidden="true" />
                  Tanpa login &amp; dukung anonim
                </span>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#FCA311]" aria-hidden="true" />
                  {activeAgencies.length} instansi terhubung
                </span>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#FCA311]" aria-hidden="true" />
                  Riwayat terkunci SHA-256
                </span>
              </div>
            </div>

            {/* Right Quick-Track Panel */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-white text-[#14213D] shadow-lg">
                {/* Crisp amber top accent bar */}
                <div className="h-1.5 w-full bg-[#FCA311]" aria-hidden="true" />

                <div className="p-6 sm:p-7 space-y-5">
                  <div>
                    <p className="text-xs font-semibold text-[#14213D]/65">
                      Pelacakan Real-Time
                    </p>
                    <h2 className="mt-1 font-display text-xl font-bold text-[#14213D]">
                      Lacak Cepat Kode Tiket
                    </h2>
                    <p className="mt-1 text-sm text-[#14213D]/70">
                      Masukkan kode pelacakan untuk memeriksa progres penanganan,
                      instansi penanggung jawab, dan sisa waktu SLA.
                    </p>
                  </div>

                  <form onSubmit={handleQuickTrack} className="space-y-2">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Search
                          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#14213D]/55"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          value={quickCode}
                          onChange={(e) => {
                            setQuickCode(e.target.value);
                            if (quickError) setQuickError("");
                          }}
                          placeholder="CIV-2026-001"
                          aria-label="Kode pelacakan"
                          className="h-11 w-full rounded-xl border border-[#E5E5E5] bg-[#E5E5E5]/30 pl-10 pr-3 font-mono text-sm text-[#14213D] placeholder:text-[#14213D]/45 transition-colors focus:border-[#14213D] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14213D]/20"
                        />
                      </div>
                      <button
                        type="submit"
                        className="h-11 rounded-xl bg-[#14213D] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#14213D]/90 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14213D] focus-visible:ring-offset-2"
                      >
                        Cari
                      </button>
                    </div>
                    {quickError && (
                      <p className="text-xs font-medium text-[#C0392B]">
                        {quickError}
                      </p>
                    )}
                  </form>

                  <div className="space-y-2 border-t border-[#E5E5E5] pt-4">
                    <p className="text-xs font-medium text-[#14213D]/65">
                      Coba kode tiket simulasi:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {["CIV-2026-001", "CIV-2026-002", "CIV-2026-006"].map(
                        (code) => (
                          <button
                            key={code}
                            type="button"
                            onClick={() => onNavigate(`/track/${code}`)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#E5E5E5]/70 px-2.5 py-1.5 font-mono text-xs font-semibold text-[#14213D] transition-colors hover:bg-[#14213D] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14213D]"
                          >
                            {code}
                          </button>
                        ),
                      )}
                    </div>
                  </div>
                </div>

                {/* Subtle status strip footer inside card */}
                <div className="flex items-center justify-between gap-2 border-t border-[#E5E5E5] bg-[#E5E5E5]/30 px-6 py-3 text-xs text-[#14213D]/75 tabular-nums">
                  <span>
                    <strong className="font-semibold text-[#14213D]">
                      {fmtInt(total)}
                    </strong>{" "}
                    laporan tercatat
                  </span>
                  <span>
                    <strong className="font-semibold text-[#14213D]">
                      {fmtInt(onTimePct)}%
                    </strong>{" "}
                    tepat waktu SLA
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Quick 3-Path Action Strip */}
      <section className="border-b border-[#E5E5E5] bg-[#E5E5E5]/25">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid gap-4 md:grid-cols-3">
            <button
              type="button"
              onClick={() => onNavigate("/report")}
              className="group flex items-start gap-4 rounded-xl border border-[#E5E5E5] bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[#14213D]/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14213D]"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FCA311] text-[#14213D]">
                <FilePlus2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-sm font-bold text-[#14213D]">
                    1. Buat Laporan Baru
                  </h2>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[#14213D]/45 transition-transform group-hover:translate-x-0.5 group-hover:text-[#14213D]"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#14213D]/70">
                  Tanpa login, tersedia opsi anonim &amp; deteksi duplikat.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate("/track")}
              className="group flex items-start gap-4 rounded-xl border border-[#E5E5E5] bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[#14213D]/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14213D]"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#14213D] text-white">
                <Search className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-sm font-bold text-[#14213D]">
                    2. Lacak Status Laporan
                  </h2>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[#14213D]/45 transition-transform group-hover:translate-x-0.5 group-hover:text-[#14213D]"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#14213D]/70">
                  Lihat progres instansi, sisa SLA, dan bukti penyelesaian.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate("/transparency")}
              className="group flex items-start gap-4 rounded-xl border border-[#E5E5E5] bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[#14213D]/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14213D]"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E5E5E5] text-[#14213D]">
                <BarChart3 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-sm font-bold text-[#14213D]">
                    3. Dashboard Transparansi
                  </h2>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[#14213D]/45 transition-transform group-hover:translate-x-0.5 group-hover:text-[#14213D]"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#14213D]/70">
                  Pantau grafik tren &amp; kepatuhan SLA tiap instansi.
                </p>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* 3. KPI Summary */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#14213D]/65">
              Statistik Terbuka
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#14213D]">
              Ringkasan Kinerja Pengaduan Publik
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("/transparency")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2 text-xs font-semibold text-[#14213D] transition-colors hover:border-[#14213D]/40 hover:bg-[#14213D]/5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14213D]"
          >
            Buka Dashboard Transparansi
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#E5E5E5] overflow-hidden rounded-xl border border-[#E5E5E5] bg-white sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          <div className="p-6">
            <p className="text-xs font-semibold text-[#14213D]/70">
              Total Laporan Masuk
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-[#14213D] sm:text-4xl tabular-nums">
              {fmtInt(total)}
            </p>
            <p className="mt-1.5 text-xs text-[#14213D]/65">
              Di {fmtInt(activeAgencies.length)} instansi layanan aktif
            </p>
          </div>
          <div className="p-6 sm:border-l sm:border-[#E5E5E5] lg:border-l-0">
            <p className="text-xs font-semibold text-[#14213D]/70">
              Sedang Ditangani
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-[#14213D] sm:text-4xl tabular-nums">
              {fmtInt(inProgress)}
            </p>
            <p className="mt-1.5 text-xs text-[#14213D]/65">
              Status Diterima &amp; Diproses
            </p>
          </div>
          <div className="p-6">
            <p className="text-xs font-semibold text-[#14213D]/70">
              Laporan Selesai
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-[#14213D] sm:text-4xl tabular-nums">
              {fmtInt(completed)}
            </p>
            <p className="mt-1.5 text-xs text-[#14213D]/65">
              Disertai catatan &amp; bukti kerja
            </p>
          </div>
          <div className="p-6 sm:border-l sm:border-[#E5E5E5] lg:border-l-0">
            <p className="text-xs font-semibold text-[#14213D]/70">
              Ketepatan Waktu SLA
            </p>
            <div className="mt-2 flex items-baseline gap-2.5">
              <p className="font-display text-3xl font-bold text-[#14213D] sm:text-4xl tabular-nums">
                {fmtInt(onTimePct)}%
              </p>
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${slaPillClass}`}
              >
                {onTimePct >= 90
                  ? "Optimal"
                  : onTimePct >= 70
                    ? "Baik"
                    : "Perhatian"}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[#14213D]/65 tabular-nums">
              {fmtInt(onTimeCompleted)} dari {fmtInt(completed)} selesai tepat
              waktu
            </p>
          </div>
        </div>
      </section>

      {/* 4. Bagaimana Proses Pelaporan Bekerja + Alur Status Penanganan Resmi */}
      <section className="border-y border-[#E5E5E5] bg-[#E5E5E5]/25 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#14213D]/65">
                Mekanisme Layanan
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#14213D] sm:text-3xl">
                Bagaimana Proses Pelaporan Bekerja
              </h2>
              <p className="mt-1.5 text-sm text-[#14213D]/75">
                Alur jelas dan terukur dari laporan masuk hingga bukti
                penyelesaian diverifikasi.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("/demo")}
              className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-[#14213D] hover:underline md:self-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14213D]"
            >
              Coba simulasi alur kerja
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* 4 Structured Process Cards with Desktop Connector */}
          <div className="relative mt-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-10 right-10 top-10 hidden h-px bg-[#14213D]/15 lg:block"
            />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    className="relative flex flex-col justify-between rounded-xl border border-[#E5E5E5] bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-[#14213D]/35"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${
                            idx === 0
                              ? "bg-[#FCA311] text-[#14213D]"
                              : "bg-[#14213D] text-white"
                          }`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="rounded-md bg-[#E5E5E5]/75 px-2 py-0.5 font-mono text-xs font-bold text-[#14213D] tabular-nums">
                          Tahap {step.num}
                        </span>
                      </div>

                      <h3 className="mt-5 font-display text-base font-bold text-[#14213D]">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#14213D]/75">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Alur Status Penanganan Resmi — High-contrast Navy Lifecycle Strip */}
          <div className="relative mt-8 overflow-hidden rounded-2xl bg-[#14213D] p-6 text-white sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.05]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(135deg, #FFFFFF 0px, #FFFFFF 1px, transparent 1px, transparent 18px)",
              }}
            />
            <div className="relative">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-4">
                <p className="font-display text-sm font-bold text-white">
                  Alur Status Penanganan Resmi
                </p>
                <span className="text-xs text-white/70">
                  Setiap perpindahan status tercatat permanen pada Audit Trail
                </span>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {STATUS_STAGES.map((stage, idx) => (
                  <div
                    key={stage.code}
                    className="relative flex items-start gap-3.5"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FCA311] font-mono text-xs font-bold text-[#14213D] tabular-nums">
                      {stage.code}
                    </span>
                    <div className="min-w-0 pr-3">
                      <p className="font-display text-sm font-bold text-white">
                        {stage.name}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-white/75">
                        {stage.detail}
                      </p>
                    </div>
                    {idx < STATUS_STAGES.length - 1 && (
                      <ArrowRight
                        aria-hidden="true"
                        className="hidden lg:block absolute -right-2 top-2 h-4 w-4 text-[#FCA311]"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Privasi & Integritas + Instansi Terlibat */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Privacy & Verified Field Evidence */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-3">
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#14213D]/70">
                <Lock className="h-3.5 w-3.5 text-[#14213D]" aria-hidden="true" />
                Privasi &amp; Integritas
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#14213D] sm:text-3xl [text-wrap:balance]">
                Transparansi Publik Tanpa Membuka Data Pribadi
              </h2>
              <p className="text-sm leading-relaxed text-[#14213D]/75">
                Halaman pelacakan publik menayangkan progres dan bukti kerja
                secara terbuka tanpa pernah menampilkan identitas anonim, kontak
                pelapor, maupun catatan internal petugas.
              </p>
            </div>

            <ul className="space-y-2.5 text-xs text-[#14213D]/85">
              {PRIVACY_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#2E7D5B] text-white">
                    <Check className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <ResilientImage
                  src={ROAD_REPAIR_IMAGE}
                  alt="Dokumentasi perbaikan jalan dan drainase oleh petugas"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#14213D]/85 via-[#14213D]/35 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-4 py-3 text-xs text-white">
                  <span className="font-medium">
                    Contoh dokumentasi bukti lapangan terbuka
                  </span>
                  <span className="rounded bg-white/15 px-2 py-0.5 font-mono text-[11px] font-semibold backdrop-blur-xs">
                    Terverifikasi
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                <span className="text-[#14213D]/70">
                  Periksa detail penanganan &amp; audit hash
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate("/track/CIV-2026-006")}
                  className="inline-flex items-center gap-1 font-mono font-semibold text-[#14213D] hover:underline whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14213D]"
                >
                  CIV-2026-006
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Instansi Terlibat (Balanced 2x3 Grid with 6th Transparency CTA Card) */}
          <div className="lg:col-span-7">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-[#E5E5E5] pb-3.5">
              <div>
                <h3 className="font-display text-xl font-bold text-[#14213D]">
                  Instansi Terlibat
                </h3>
                <p className="mt-0.5 text-xs text-[#14213D]/65">
                  Pilih instansi untuk melihat statistik laporan dan kepatuhan
                  SLA masing-masing.
                </p>
              </div>
              <span className="rounded-full bg-[#E5E5E5] px-2.5 py-1 text-xs font-semibold text-[#14213D] tabular-nums">
                {fmtInt(activeAgencies.length)} Instansi Aktif
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {activeAgencies.map((ag) => {
                const agTickets = tickets.filter((t) => t.agencyId === ag.id);
                const agDone = agTickets.filter(
                  (t) => t.status === "COMPLETED",
                ).length;

                return (
                  <button
                    key={ag.id}
                    type="button"
                    onClick={() =>
                      onNavigate(
                        `/transparency?agency=${encodeURIComponent(ag.id)}`,
                      )
                    }
                    className="group flex flex-col justify-between rounded-xl border border-[#E5E5E5] bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[#14213D]/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14213D]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FCA311] text-[#14213D]">
                            <AgencyLineIcon code={ag.code} />
                          </span>
                          <span className="rounded bg-[#E5E5E5] px-2 py-0.5 font-mono text-[11px] font-bold text-[#14213D]">
                            {ag.code}
                          </span>
                        </div>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-[#14213D]/40 transition-transform group-hover:translate-x-0.5 group-hover:text-[#14213D]"
                          aria-hidden="true"
                        />
                      </div>

                      <h4 className="mt-3.5 font-display text-base font-bold text-[#14213D]">
                        {ag.name}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#14213D]/70">
                        {ag.description}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#E5E5E5] pt-3 text-xs text-[#14213D]/70 tabular-nums">
                      <span>
                        <strong className="font-semibold text-[#14213D]">
                          {fmtInt(agTickets.length)}
                        </strong>{" "}
                        laporan
                      </span>
                      <span>
                        <strong className="font-semibold text-[#14213D]">
                          {fmtInt(agDone)}
                        </strong>{" "}
                        selesai
                      </span>
                    </div>
                  </button>
                );
              })}

              {/* 6th Balanced Card: Compare All Agencies CTA */}
              <button
                type="button"
                onClick={() => onNavigate("/transparency")}
                className="group relative flex flex-col justify-between overflow-hidden rounded-xl bg-[#14213D] p-5 text-left text-white transition-all hover:-translate-y-0.5 hover:bg-[#14213D]/95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14213D] focus-visible:ring-offset-2"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-[0.06]"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(135deg, #FFFFFF 0px, #FFFFFF 1px, transparent 1px, transparent 16px)",
                  }}
                />
                <div className="relative">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 text-[#FCA311]">
                    <BarChart3 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h4 className="mt-3.5 font-display text-base font-bold text-white">
                    Bandingkan Kinerja Seluruh Instansi
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-white/75">
                    Lihat peringkat kepatuhan SLA, tren harian, dan unduh data
                    publik dalam format CSV.
                  </p>
                </div>

                <div className="relative mt-4 inline-flex items-center gap-1.5 border-t border-white/15 pt-3 text-xs font-semibold text-[#FCA311]">
                  Buka Dashboard Transparansi
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FAQ Accordion */}
      <section className="border-t border-[#E5E5E5] bg-[#E5E5E5]/20 py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <p className="text-xs font-semibold text-[#14213D]/65">
              Bantuan &amp; Informasi
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#14213D]">
              Pertanyaan yang Sering Diajukan (FAQ)
            </h2>
          </div>

          <div className="divide-y divide-[#E5E5E5] overflow-hidden rounded-xl border border-[#E5E5E5] bg-white">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    aria-expanded={open}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#14213D] transition-colors hover:bg-[#14213D]/5 sm:px-6 sm:text-base cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#14213D]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#14213D]/65 transition-transform duration-200 ${
                        open ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {open && (
                    <p className="px-5 pb-5 pr-10 text-sm leading-relaxed text-[#14213D]/75 sm:px-6">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
