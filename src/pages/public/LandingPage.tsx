import React, { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  ChevronDown,
  FilePlus2,
  Lock,
  Search,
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
    desc: "Tulis lokasi dan foto bukti tanpa perlu login. Opsi anonim tersedia.",
  },
  {
    num: "02",
    title: "Smart Triage",
    desc: "Kategori, instansi tujuan, prioritas, dan target SLA terisi otomatis.",
  },
  {
    num: "03",
    title: "Penanganan & SLA",
    desc: "Petugas menerima dan memproses laporan sesuai hitungan mundur SLA.",
  },
  {
    num: "04",
    title: "Selesai & Audit",
    desc: "Bukti penyelesaian dipublikasikan dan dikunci hash SHA-256.",
  },
];

const STATUS_STAGES = [
  { code: "01", name: "BARU", detail: "Masuk & klasifikasi otomatis" },
  { code: "02", name: "DITERIMA", detail: "Verifikasi instansi tujuan" },
  { code: "03", name: "DIPROSES", detail: "Tindak lanjut lapangan" },
  { code: "04", name: "SELESAI / DITOLAK", detail: "Wajib catatan & bukti" },
];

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
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#010038] text-white">
        <div className="absolute inset-0">
          <ResilientImage
            src={HERO_IMAGE}
            alt="Gedung pelayanan publik modern pada senja hari"
            className="h-full w-full object-cover object-center opacity-30"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#010038]/96 via-[#010038]/86 to-[#293A80]/78"
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="inline-flex items-center gap-3 text-xs font-semibold tracking-wide text-[#C6D4F0]">
                <span aria-hidden="true" className="h-px w-8 bg-[#F39422]" />
                Civic Integrity &amp; Transparency System
              </p>

              <h1 className="font-display text-[clamp(2.15rem,4vw,3.4rem)] font-bold leading-[1.12] tracking-tight text-white">
                Sampaikan Aduan Publik, Pantau Penanganan Secara Terbuka.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#D8E2F6] sm:text-lg">
                Lapor cepat tanpa login, penanggung jawab instansi jelas,
                tenggat SLA terukur, dan riwayat terverifikasi SHA-256.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate("/report")}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#F39422] px-6 py-3 text-sm font-bold text-[#010038] transition-colors hover:bg-[#e18516] whitespace-nowrap cursor-pointer"
                >
                  <FilePlus2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Buat Laporan Sekarang
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("/track")}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-white/25 bg-white/6 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/14 whitespace-nowrap cursor-pointer"
                >
                  <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Lacak Laporan
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("/transparency")}
                  className="inline-flex min-h-[46px] items-center gap-1.5 px-3 py-3 text-sm font-semibold text-[#D8E2F6] hover:text-white whitespace-nowrap cursor-pointer"
                >
                  Lihat Transparansi
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#DCE3F1] bg-white p-6 text-[#010038] shadow-sm sm:p-7 space-y-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#010038]">
                    Lacak Cepat Kode Tiket
                  </h2>
                  <p className="mt-1 text-sm text-[#4C5775]">
                    Masukkan kode pelacakan untuk memeriksa progres &amp; SLA.
                  </p>
                </div>

                <form onSubmit={handleQuickTrack} className="space-y-2">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4C5775]"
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
                        className="h-11 w-full rounded-xl border border-[#DCE3F1] bg-[#F6F8FC] pl-10 pr-3 font-mono text-sm text-[#010038] placeholder:text-[#7A86A3] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="h-11 rounded-xl bg-[#293A80] px-5 text-sm font-semibold text-white hover:bg-[#010038] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Cari
                    </button>
                  </div>
                  {quickError && (
                    <p className="text-xs font-medium text-[#B42318]">
                      {quickError}
                    </p>
                  )}
                </form>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[#EDF1F8] pt-3.5 text-xs text-[#4C5775]">
                  <span>Contoh cepat:</span>
                  {["CIV-2026-001", "CIV-2026-002", "CIV-2026-006"].map(
                    (code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => onNavigate(`/track/${code}`)}
                        className="font-mono font-semibold text-[#293A80] hover:text-[#537EC5] hover:underline cursor-pointer"
                      >
                        {code}
                      </button>
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clear 3-Path Quick Navigation */}
      <section className="mx-auto max-w-7xl px-4 pt-10 pb-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          <button
            type="button"
            onClick={() => onNavigate("/report")}
            className="group flex items-start justify-between gap-4 rounded-2xl border border-[#DCE3F1] bg-white p-5 text-left transition-colors hover:border-[#293A80] cursor-pointer"
          >
            <div className="space-y-1">
              <FilePlus2 className="h-5 w-5 text-[#F39422]" aria-hidden="true" />
              <h2 className="pt-1 font-display text-base font-bold text-[#010038] group-hover:text-[#293A80]">
                1. Buat Laporan Baru
              </h2>
              <p className="text-xs text-[#4C5775]">
                Tanpa login, tersedia opsi anonim &amp; deteksi duplikat.
              </p>
            </div>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#537EC5]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate("/track")}
            className="group flex items-start justify-between gap-4 rounded-2xl border border-[#DCE3F1] bg-white p-5 text-left transition-colors hover:border-[#293A80] cursor-pointer"
          >
            <div className="space-y-1">
              <Search className="h-5 w-5 text-[#537EC5]" aria-hidden="true" />
              <h2 className="pt-1 font-display text-base font-bold text-[#010038] group-hover:text-[#293A80]">
                2. Lacak Status Laporan
              </h2>
              <p className="text-xs text-[#4C5775]">
                Lihat progres instansi, sisa SLA, dan bukti penyelesaian.
              </p>
            </div>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#537EC5]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate("/transparency")}
            className="group flex items-start justify-between gap-4 rounded-2xl border border-[#DCE3F1] bg-white p-5 text-left transition-colors hover:border-[#293A80] cursor-pointer"
          >
            <div className="space-y-1">
              <BarChart3 className="h-5 w-5 text-[#293A80]" aria-hidden="true" />
              <h2 className="pt-1 font-display text-base font-bold text-[#010038] group-hover:text-[#293A80]">
                3. Dashboard Transparansi
              </h2>
              <p className="text-xs text-[#4C5775]">
                Pantau grafik tren &amp; kepatuhan SLA tiap instansi.
              </p>
            </div>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#537EC5]" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* 4 KPI Summary */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#010038]">
            Ringkasan Kinerja Pengaduan Publik
          </h2>
          <button
            type="button"
            onClick={() => onNavigate("/transparency")}
            className="text-xs font-semibold text-[#293A80] hover:underline cursor-pointer"
          >
            Buka Dashboard Transparansi →
          </button>
        </div>

        <div className="grid grid-cols-2 divide-y divide-[#DCE3F1] rounded-2xl border border-[#DCE3F1] bg-white lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
          <div className="p-6">
            <p className="text-xs font-medium text-[#4C5775]">Total Laporan Masuk</p>
            <p className="mt-2 font-display text-3xl font-bold text-[#010038] sm:text-4xl tabular-nums">
              {total}
            </p>
            <p className="mt-1 text-xs text-[#4C5775]">
              Di {activeAgencies.length} instansi layanan aktif
            </p>
          </div>
          <div className="border-l border-[#DCE3F1] p-6 lg:border-l-0">
            <p className="text-xs font-medium text-[#4C5775]">Sedang Ditangani</p>
            <p className="mt-2 font-display text-3xl font-bold text-[#293A80] sm:text-4xl tabular-nums">
              {inProgress}
            </p>
            <p className="mt-1 text-xs text-[#4C5775]">
              Status Diterima &amp; Diproses
            </p>
          </div>
          <div className="p-6">
            <p className="text-xs font-medium text-[#4C5775]">Laporan Selesai</p>
            <p className="mt-2 font-display text-3xl font-bold text-[#157A4B] sm:text-4xl tabular-nums">
              {completed}
            </p>
            <p className="mt-1 text-xs text-[#4C5775]">
              Disertai catatan &amp; bukti
            </p>
          </div>
          <div className="border-l border-[#DCE3F1] p-6 lg:border-l-0">
            <p className="text-xs font-medium text-[#4C5775]">Ketepatan Waktu SLA</p>
            <p className="mt-2 font-display text-3xl font-bold text-[#C56E08] sm:text-4xl tabular-nums">
              {onTimePct}%
            </p>
            <p className="mt-1 text-xs text-[#4C5775]">
              {onTimeCompleted} dari {completed} selesai tepat waktu
            </p>
          </div>
        </div>
      </section>

      {/* 4 Workflow Steps + Status Flow */}
      <section className="border-y border-[#DCE3F1] bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#010038]">
              Bagaimana Proses Pelaporan Bekerja
            </h2>
            <p className="mt-1.5 text-sm text-[#4C5775]">
              Alur jelas dari laporan masuk hingga bukti penyelesaian diverifikasi.
            </p>
          </div>

          <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.num}
                className="border-t-2 border-[#293A80] pt-4 space-y-2"
              >
                <span className="font-mono text-xs font-semibold text-[#F39422] tabular-nums">
                  TAHAP {step.num}
                </span>
                <h3 className="font-display text-base font-bold text-[#010038]">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#4C5775]">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-[#DCE3F1] bg-[#F6F8FC] p-5">
            <p className="font-display text-xs font-bold text-[#010038] mb-4">
              Alur Status Penanganan Resmi
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STATUS_STAGES.map((stage, idx) => (
                <div key={stage.code} className="relative flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#293A80] font-mono text-xs font-semibold text-white">
                    {stage.code}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-xs font-bold text-[#010038]">
                      {stage.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#4C5775]">{stage.detail}</p>
                  </div>
                  {idx < STATUS_STAGES.length - 1 && (
                    <ArrowRight
                      aria-hidden="true"
                      className="hidden lg:block absolute -right-2.5 top-1.5 h-4 w-4 text-[#537EC5]"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Privacy & Active Agencies */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#293A80]">
              <Lock className="h-3.5 w-3.5 text-[#537EC5]" aria-hidden="true" />
              Privasi &amp; Integritas
            </p>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#010038]">
              Transparansi Publik Tanpa Membuka Data Pribadi
            </h2>
            <p className="text-sm leading-relaxed text-[#4C5775]">
              Halaman pelacakan publik menayangkan progres dan bukti kerja tanpa
              pernah menampilkan identitas anonim, kontak pelapor, maupun
              catatan internal petugas.
            </p>

            <div className="overflow-hidden rounded-2xl border border-[#DCE3F1] bg-white">
              <div className="aspect-[4/3] w-full overflow-hidden">
                <ResilientImage
                  src={ROAD_REPAIR_IMAGE}
                  alt="Dokumentasi perbaikan jalan dan drainase oleh petugas"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-4 py-3 text-xs text-[#4C5775]">
                <span>Contoh bukti penanganan terbuka</span>
                <button
                  type="button"
                  onClick={() => onNavigate("/track/CIV-2026-006")}
                  className="font-mono font-semibold text-[#293A80] hover:underline cursor-pointer"
                >
                  CIV-2026-006 →
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h3 className="font-display text-lg font-bold text-[#010038]">
                Instansi Terlibat
              </h3>
              <span className="text-xs text-[#4C5775] tabular-nums">
                {activeAgencies.length} Instansi Aktif
              </span>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              {activeAgencies.map((ag) => {
                const agTickets = tickets.filter((t) => t.agencyId === ag.id);
                return (
                  <button
                    key={ag.id}
                    type="button"
                    onClick={() =>
                      onNavigate(`/transparency?agency=${encodeURIComponent(ag.id)}`)
                    }
                    className="group rounded-2xl border border-[#DCE3F1] bg-white p-5 text-left transition-colors hover:border-[#537EC5] cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs text-[#4C5775]">
                      <span className="font-mono font-semibold text-[#537EC5]">
                        {ag.code}
                      </span>
                      <span className="tabular-nums">
                        {agTickets.length} laporan
                      </span>
                    </div>
                    <h4 className="mt-1.5 font-display text-base font-bold text-[#010038] group-hover:text-[#293A80]">
                      {ag.name}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#4C5775]">
                      {ag.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="border-t border-[#DCE3F1] bg-white py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-6 font-display text-2xl font-bold tracking-tight text-[#010038]">
            Pertanyaan yang Sering Diajukan (FAQ)
          </h2>

          <div className="divide-y divide-[#DCE3F1] border-y border-[#DCE3F1]">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    aria-expanded={open}
                    className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-semibold text-[#010038] hover:text-[#293A80] sm:text-base cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#537EC5] transition-transform duration-150 ${
                        open ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {open && (
                    <p className="pb-4 pr-8 text-sm leading-relaxed text-[#4C5775]">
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
