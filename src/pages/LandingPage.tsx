import React, { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  ChevronDown,
  FilePlus2,
  Lock,
  Search,
} from "lucide-react";
import { useCivitas } from "../context/CivitasContext";
import { getSlaMetrics } from "../lib/sla";
import { AppRoute } from "../types/civitas";
import { HERO_IMAGE, ROAD_REPAIR_IMAGE } from "../data/seedData";
import { ResilientImage } from "../components/ResilientImage";

const FAQS = [
  {
    q: "Apakah saya harus membuat akun atau login untuk melapor?",
    a: "Tidak. Warga dapat melapor dan melacak status kapan saja tanpa login, termasuk dengan mode anonim.",
  },
  {
    q: "Bagaimana instansi tujuan laporan ditentukan?",
    a: "Smart Triage membaca kategori dan kata kunci laporan untuk menetapkan instansi tujuan serta target SLA secara otomatis.",
  },
  {
    q: "Apakah target waktu SLA di-reset jika laporan dialihkan?",
    a: "Tidak. Pengalihan wajib disertai alasan terbuka dan tenggat SLA awal tetap berjalan.",
  },
  {
    q: "Apa fungsi Audit Trail SHA-256?",
    a: "Setiap perubahan status dikunci dengan hash SHA-256 agar riwayat penanganan tidak dapat diubah sepihak.",
  },
];

const WORKFLOW_STEPS = [
  {
    num: "01",
    title: "Kirim Laporan",
    desc: "Tulis lokasi dan kondisi tanpa perlu login. Opsi anonim tersedia.",
  },
  {
    num: "02",
    title: "Smart Triage",
    desc: "Instansi tujuan, prioritas, dan target SLA ditetapkan otomatis.",
  },
  {
    num: "03",
    title: "Diproses Instansi",
    desc: "Petugas menindaklanjuti sesuai hitungan mundur SLA aktif.",
  },
  {
    num: "04",
    title: "Selesai & Terverifikasi",
    desc: "Bukti kerja dipublikasikan dan dikunci hash SHA-256.",
  },
];

interface LandingPageProps {
  onNavigate: (next: AppRoute) => void;
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  const { tickets, agencies } = useCivitas();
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
      getSlaMetrics(t).health === "COMPLETED_ONTIME",
  ).length;
  const onTimePct =
    completed > 0 ? Math.round((onTimeCompleted / completed) * 100) : 0;

  const handleQuickTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickCode.trim().toUpperCase();
    if (!cleaned) {
      setQuickError("Masukkan kode tiket, contoh: CIV-2026-001.");
      return;
    }
    setQuickError("");
    onNavigate({ page: "track", code: cleaned });
  };

  return (
    <div>
      {/* Hero Section — Airy, Clear, Accessible for Everyone */}
      <section className="relative overflow-hidden bg-[#010038] text-white">
        <div className="absolute inset-0">
          <ResilientImage
            src={HERO_IMAGE}
            alt="Gedung pelayanan publik modern pada senja hari"
            className="h-full w-full object-cover object-center opacity-30"
            fallbackTitle="CIVITAS — Layanan Publik"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#010038]/96 via-[#010038]/86 to-[#293A80]/78"
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left Core Statement */}
            <div className="lg:col-span-7 space-y-6">
              <p className="inline-flex items-center gap-3 text-xs font-semibold tracking-wide text-[#C6D4F0]">
                <span aria-hidden="true" className="h-px w-8 bg-[#F39422]" />
                Layanan Pengaduan Publik Terbuka
              </p>

              <h1 className="font-display text-[clamp(2.2rem,4vw,3.5rem)] font-bold leading-[1.12] tracking-tight text-white">
                Sampaikan Aduan Publik, Pantau Hingga Selesai.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#D8E2F6] sm:text-lg">
                Lapor cepat tanpa login, tenggat waktu SLA jelas, dan riwayat
                penanganan terbuka untuk semua warga.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "report" })}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#F39422] px-6 py-3 text-sm font-bold text-[#010038] transition-colors hover:bg-[#e18516] whitespace-nowrap cursor-pointer"
                >
                  <FilePlus2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Buat Laporan Sekarang
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate({ page: "track" })}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/25 bg-white/6 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/14 whitespace-nowrap cursor-pointer"
                >
                  <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Lacak Tiket
                </button>
              </div>
            </div>

            {/* Right Clean Quick Track Box */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#DCE3F1] bg-white p-6 text-[#010038] shadow-sm sm:p-7 space-y-5">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#010038]">
                    Lacak Cepat Kode Tiket
                  </h2>
                  <p className="mt-1 text-sm text-[#4C5775]">
                    Cek status laporan Anda dalam satu klik.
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
                        aria-label="Kode pelacakan tiket"
                        className="h-12 w-full rounded-xl border border-[#DCE3F1] bg-[#F6F8FC] pl-10 pr-3 font-mono text-sm text-[#010038] placeholder:text-[#7A86A3] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="h-12 rounded-xl bg-[#293A80] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#010038] whitespace-nowrap shrink-0 cursor-pointer"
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

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[#EDF1F8] pt-4 text-xs text-[#4C5775]">
                  <span>Contoh kode:</span>
                  {["CIV-2026-001", "CIV-2026-002", "CIV-2026-006"].map(
                    (code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => onNavigate({ page: "track", code })}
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

      {/* Primary Service Pathways — Crystal-Clear Navigation for All Ages */}
      <section className="mx-auto max-w-7xl px-4 pt-12 pb-6 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          <button
            type="button"
            onClick={() => onNavigate({ page: "report" })}
            className="group flex items-start justify-between gap-4 rounded-2xl border border-[#DCE3F1] bg-white p-6 text-left transition-colors hover:border-[#293A80] cursor-pointer"
          >
            <div className="space-y-1.5">
              <FilePlus2
                className="h-5 w-5 text-[#F39422]"
                aria-hidden="true"
              />
              <h2 className="pt-1 font-display text-base font-bold text-[#010038] group-hover:text-[#293A80]">
                1. Buat Laporan Baru
              </h2>
              <p className="text-sm text-[#4C5775]">
                Kirim keluhan fasilitas umum tanpa login. Bisa anonim.
              </p>
            </div>
            <ArrowRight
              className="mt-1 h-4 w-4 shrink-0 text-[#537EC5] transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ page: "track" })}
            className="group flex items-start justify-between gap-4 rounded-2xl border border-[#DCE3F1] bg-white p-6 text-left transition-colors hover:border-[#293A80] cursor-pointer"
          >
            <div className="space-y-1.5">
              <Search className="h-5 w-5 text-[#537EC5]" aria-hidden="true" />
              <h2 className="pt-1 font-display text-base font-bold text-[#010038] group-hover:text-[#293A80]">
                2. Lacak Status Laporan
              </h2>
              <p className="text-sm text-[#4C5775]">
                Pantau progres petugas, sisa SLA, dan bukti kerja.
              </p>
            </div>
            <ArrowRight
              className="mt-1 h-4 w-4 shrink-0 text-[#537EC5] transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ page: "transparency" })}
            className="group flex items-start justify-between gap-4 rounded-2xl border border-[#DCE3F1] bg-white p-6 text-left transition-colors hover:border-[#293A80] cursor-pointer"
          >
            <div className="space-y-1.5">
              <BarChart3
                className="h-5 w-5 text-[#293A80]"
                aria-hidden="true"
              />
              <h2 className="pt-1 font-display text-base font-bold text-[#010038] group-hover:text-[#293A80]">
                3. Lihat Transparansi
              </h2>
              <p className="text-sm text-[#4C5775]">
                Cek kinerja seluruh instansi dan unduh data publik.
              </p>
            </div>
            <ArrowRight
              className="mt-1 h-4 w-4 shrink-0 text-[#537EC5] transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </section>

      {/* Live Public Metrics — Clean 4-Column Strip */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#010038]">
            Ringkasan Kinerja Terkini
          </h2>
          <button
            type="button"
            onClick={() => onNavigate({ page: "transparency" })}
            className="text-xs font-semibold text-[#293A80] hover:underline cursor-pointer"
          >
            Lihat detail kinerja →
          </button>
        </div>

        <div className="grid grid-cols-2 divide-y divide-[#DCE3F1] rounded-2xl border border-[#DCE3F1] bg-white lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
          <div className="p-6">
            <p className="text-xs font-medium text-[#4C5775]">Total Laporan</p>
            <p className="mt-2 font-display text-3xl font-bold text-[#010038] sm:text-4xl tabular-nums">
              {total}
            </p>
          </div>

          <div className="border-l border-[#DCE3F1] p-6 lg:border-l-0">
            <p className="text-xs font-medium text-[#4C5775]">
              Sedang Ditangani
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-[#293A80] sm:text-4xl tabular-nums">
              {inProgress}
            </p>
          </div>

          <div className="p-6">
            <p className="text-xs font-medium text-[#4C5775]">
              Laporan Selesai
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-[#157A4B] sm:text-4xl tabular-nums">
              {completed}
            </p>
          </div>

          <div className="border-l border-[#DCE3F1] p-6 lg:border-l-0">
            <p className="text-xs font-medium text-[#4C5775]">
              Tepat Waktu SLA
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-[#C56E08] sm:text-4xl tabular-nums">
              {onTimePct}%
            </p>
          </div>
        </div>
      </section>

      {/* Simple 4-Step Flow */}
      <section className="border-y border-[#DCE3F1] bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#010038]">
              Alur Penanganan Laporan
            </h2>
            <p className="mt-1.5 text-sm text-[#4C5775]">
              Empat tahap jelas dari laporan masuk hingga selesai diverifikasi.
            </p>
          </div>

          <div className="mt-9 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.num}
                className="border-t-2 border-[#293A80] pt-4 space-y-2"
              >
                <span className="font-mono text-xs font-semibold text-[#F39422] tabular-nums">
                  {step.num}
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
        </div>
      </section>

      {/* Agencies & Privacy — Balanced, Scannable */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left 5 columns */}
          <div className="lg:col-span-5 space-y-5">
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#293A80]">
              <Lock className="h-3.5 w-3.5 text-[#537EC5]" aria-hidden="true" />
              Privasi &amp; Transparansi
            </p>

            <h2 className="font-display text-2xl font-bold tracking-tight text-[#010038]">
              Terbuka untuk Publik, Aman bagi Pelapor
            </h2>

            <p className="text-sm leading-relaxed text-[#4C5775]">
              Progres penanganan dan bukti kerja dapat dilihat siapa saja,
              sementara identitas dan kontak pelapor tetap dirahasiakan.
            </p>

            <div className="overflow-hidden rounded-2xl border border-[#DCE3F1] bg-white">
              <div className="aspect-[4/3] w-full overflow-hidden">
                <ResilientImage
                  src={ROAD_REPAIR_IMAGE}
                  alt="Dokumentasi perbaikan jalan dan drainase oleh petugas"
                  className="h-full w-full object-cover"
                  fallbackTitle="Bukti Kerja Lapangan"
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-4 py-3 text-xs text-[#4C5775]">
                <span>Contoh bukti selesai di lapangan</span>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ page: "track", code: "CIV-2026-001" })
                  }
                  className="font-mono font-semibold text-[#293A80] hover:underline cursor-pointer"
                >
                  CIV-2026-001 →
                </button>
              </div>
            </div>
          </div>

          {/* Right 7 columns */}
          <div className="lg:col-span-7">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h3 className="font-display text-lg font-bold text-[#010038]">
                Instansi Layanan Terlibat
              </h3>
              <span className="text-xs text-[#4C5775] tabular-nums">
                {agencies.filter((a) => a.isActive).length} Instansi Aktif
              </span>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              {agencies.map((ag) => (
                <button
                  key={ag.id}
                  type="button"
                  onClick={() =>
                    onNavigate({
                      page: "transparency",
                      agencyFilter: ag.id,
                    })
                  }
                  className="group rounded-2xl border border-[#DCE3F1] bg-white p-5 text-left transition-colors hover:border-[#537EC5] cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs text-[#4C5775]">
                    <span className="font-mono font-semibold text-[#537EC5]">
                      {ag.code}
                    </span>
                    <span className="tabular-nums">
                      SLA {ag.defaultSlaHours} jam
                    </span>
                  </div>
                  <h4 className="mt-1.5 font-display text-base font-bold text-[#010038] group-hover:text-[#293A80]">
                    {ag.shortName}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#4C5775]">
                    {ag.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Compact FAQ */}
      <section className="border-t border-[#DCE3F1] bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-6 font-display text-2xl font-bold tracking-tight text-[#010038]">
            Pertanyaan Umum (FAQ)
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
                    className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-semibold text-[#010038] transition-colors hover:text-[#293A80] sm:text-base cursor-pointer"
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
