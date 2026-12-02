import React, { useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  FilePlus2,
  Lock,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useCivitas } from "../context/CivitasContext";
import { getSlaMetrics } from "../lib/sla";
import { AppRoute } from "../types/civitas";
import { HERO_IMAGE, ROAD_REPAIR_IMAGE } from "../data/seedData";
import { ResilientImage } from "../components/ResilientImage";
import { TicketStatusText } from "../components/StatusText";

const FAQS = [
  {
    q: "Apakah saya harus membuat akun atau login untuk melapor?",
    a: "Tidak. Warga dapat mengirim laporan dan melacak proses penanganannya tanpa login. Anda juga dapat memilih opsi laporan anonim sehingga nama dan kontak tidak perlu dicantumkan.",
  },
  {
    q: "Bagaimana Civitas menentukan instansi tujuan laporan?",
    a: "Sistem menggunakan Smart Triage berbasis aturan kata kunci dan kategori untuk mengisi instansi tujuan, tingkat prioritas, dan target SLA secara otomatis dan transparan.",
  },
  {
    q: "Apakah target waktu (SLA) di-reset jika laporan dialihkan ke instansi lain?",
    a: "Tidak. Pengalihan antarinstansi wajib disertai alasan tertulis yang tampil di riwayat publik, menambah catatan pengalihan (transfer count), dan tidak pernah me-reset tenggat SLA yang sedang berjalan.",
  },
  {
    q: "Apa fungsi Audit Trail SHA-256 di Civitas?",
    a: "Setiap perubahan status, catatan publik, pengalihan instansi, atau penyelesaian dikunci dalam rantai hash kriptografis SHA-256 sehingga integritas riwayat penanganan dapat diverifikasi kapan saja oleh publik.",
  },
  {
    q: "Informasi apa saja yang dirahasiakan dari halaman publik?",
    a: "Identitas pelapor anonim, nomor telepon atau surel pribadi pelapor, serta catatan koordinasi internal antarpetugas tidak pernah ditampilkan pada halaman pelacakan maupun dashboard transparansi.",
  },
];

const WORKFLOW_STEPS = [
  {
    num: "01",
    title: "Kirim Laporan",
    desc: "Sampaikan lokasi kejadian, uraian masalah, dan foto bukti tanpa perlu membuat akun. Opsi pelaporan anonim tersedia sejak awal.",
  },
  {
    num: "02",
    title: "Smart Triage",
    desc: "Aturan kata kunci dan kategori secara transparan menetapkan instansi penanggung jawab, prioritas, serta tenggat waktu SLA.",
  },
  {
    num: "03",
    title: "Penanganan & SLA",
    desc: "Petugas instansi memverifikasi dan menindaklanjuti laporan di lapangan dengan hitungan mundur SLA yang tetap berjalan meski dialihkan.",
  },
  {
    num: "04",
    title: "Selesai & Audit",
    desc: "Catatan serta bukti penyelesaian dipublikasikan dan seluruh rangkaian perubahan dikunci permanen dalam rantai hash SHA-256.",
  },
];

const STATUS_STAGES = [
  {
    code: "01",
    name: "Baru",
    detail: "Laporan masuk & diarahkan otomatis",
  },
  {
    code: "02",
    name: "Diterima",
    detail: "Diverifikasi koordinator instansi",
  },
  {
    code: "03",
    name: "Diproses",
    detail: "Tindak lanjut tim teknis lapangan",
  },
  {
    code: "04",
    name: "Selesai / Ditolak",
    detail: "Wajib disertai catatan & bukti kerja",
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

  const sampleTickets = ["CIV-2026-001", "CIV-2026-002", "CIV-2026-006"]
    .map((code) => tickets.find((t) => t.code === code))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const handleQuickTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickCode.trim().toUpperCase();
    if (!cleaned) {
      setQuickError("Masukkan kode tiket, misalnya CIV-2026-001.");
      return;
    }
    setQuickError("");
    onNavigate({ page: "track", code: cleaned });
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#010038] text-white">
        <div className="absolute inset-0">
          <ResilientImage
            src={HERO_IMAGE}
            alt="Gedung pelayanan publik modern pada senja hari dengan pencahayaan hangat"
            className="h-full w-full object-cover object-center opacity-35"
            fallbackTitle="CIVITAS — Layanan Publik"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#010038]/96 via-[#010038]/86 to-[#293A80]/76"
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
            {/* Left Dominant Editorial Proposition */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="flex items-center gap-3 text-xs font-medium tracking-wide text-[#C6D4F0]">
                <span
                  aria-hidden="true"
                  className="h-px w-8 bg-[#F39422]"
                />
                <span>Sistem Integritas &amp; Transparansi Publik</span>
              </div>

              <h1 className="font-display text-[clamp(2.15rem,4vw,3.4rem)] font-bold leading-[1.12] tracking-tight text-white">
                Sampaikan Aduan Publik, Pantau Penanganan Secara Terbuka.
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-[#D8E2F6] sm:text-lg">
                Civitas memastikan setiap laporan warga memiliki penanggung
                jawab instansi yang jelas, tenggat waktu SLA yang terukur, dan
                riwayat penanganan yang terverifikasi secara kriptografis.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "report" })}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#F39422] px-6 py-3 text-sm font-bold text-[#010038] transition-colors duration-150 hover:bg-[#e18516] whitespace-nowrap cursor-pointer"
                >
                  <FilePlus2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Buat Laporan Sekarang
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate({ page: "transparency" })}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-white/25 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-white/12 whitespace-nowrap cursor-pointer"
                >
                  Lihat Transparansi
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Right Quick Ticket Lookup Panel */}
            <div className="lg:col-span-5 flex flex-col justify-center">
              <div className="rounded-xl border border-[#DCE3F1] bg-white p-6 text-[#010038] shadow-sm sm:p-7">
                <div className="space-y-1.5">
                  <h2 className="font-display text-xl font-bold tracking-tight text-[#010038]">
                    Lacak Cepat Kode Tiket
                  </h2>
                  <p className="text-sm text-[#4C5775]">
                    Masukkan kode pelacakan untuk memeriksa progres penanganan,
                    status SLA, dan verifikasi hash SHA-256.
                  </p>
                </div>

                <form onSubmit={handleQuickTrack} className="mt-5 space-y-2">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4C5775]"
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
                        className="h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] pl-9 pr-3 font-mono text-sm text-[#010038] placeholder:text-[#7A86A3] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="h-11 rounded-lg bg-[#293A80] px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#010038] whitespace-nowrap shrink-0 cursor-pointer"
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

                <div className="mt-5 border-t border-[#DCE3F1] pt-4">
                  <p className="text-xs font-medium text-[#4C5775]">
                    Contoh tiket aktif untuk dicoba
                  </p>
                  <div className="mt-2.5 divide-y divide-[#EDF1F8]">
                    {sampleTickets.map((ticket) => (
                      <button
                        key={ticket.code}
                        type="button"
                        onClick={() =>
                          onNavigate({ page: "track", code: ticket.code })
                        }
                        className="group flex w-full items-center justify-between gap-3 py-2.5 text-left transition-colors hover:bg-[#F6F8FC] -mx-2 px-2 rounded-md cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-mono font-semibold text-[#293A80] group-hover:underline">
                              {ticket.code}
                            </span>
                            <span aria-hidden="true" className="text-[#94A3B8]">
                              ·
                            </span>
                            <span className="truncate text-[#4C5775]">
                              {ticket.district}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs font-medium text-[#010038]">
                            {ticket.title}
                          </p>
                        </div>
                        <TicketStatusText status={ticket.status} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Public Stats Summary (Full-width 4-column KPI strip below hero) */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#010038]">
              Ringkasan Kinerja Pengaduan Publik
            </h2>
            <p className="mt-1 text-sm text-[#4C5775]">
              Rekap langsung dari sistem Civitas yang diperbarui setiap kali
              laporan baru masuk atau ditindaklanjuti.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: "transparency" })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#293A80] hover:text-[#537EC5] hover:underline whitespace-nowrap cursor-pointer"
          >
            Buka Dashboard Transparansi
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#DCE3F1] rounded-xl border border-[#DCE3F1] bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          <div className="p-6">
            <p className="text-xs font-medium text-[#4C5775]">
              Total Laporan Masuk
            </p>
            <p className="mt-2 font-display text-4xl font-bold tracking-tight text-[#010038] tabular-nums">
              {total}
            </p>
            <p className="mt-2 text-xs text-[#4C5775]">
              Tersebar di {agencies.length} instansi layanan publik aktif
            </p>
          </div>

          <div className="p-6 sm:border-l sm:border-[#DCE3F1] lg:border-l-0">
            <p className="text-xs font-medium text-[#4C5775]">
              Sedang Ditangani
            </p>
            <p className="mt-2 font-display text-4xl font-bold tracking-tight text-[#293A80] tabular-nums">
              {inProgress}
            </p>
            <p className="mt-2 text-xs text-[#4C5775]">
              Berstatus Diterima &amp; Diproses oleh petugas lapangan
            </p>
          </div>

          <div className="p-6 sm:border-t sm:border-[#DCE3F1] lg:border-t-0">
            <p className="text-xs font-medium text-[#4C5775]">
              Laporan Selesai
            </p>
            <p className="mt-2 font-display text-4xl font-bold tracking-tight text-[#157A4B] tabular-nums">
              {completed}
            </p>
            <p className="mt-2 text-xs text-[#4C5775]">
              Disertai catatan penyelesaian &amp; dokumentasi terbuka
            </p>
          </div>

          <div className="p-6 sm:border-t sm:border-l sm:border-[#DCE3F1] lg:border-t-0 lg:border-l-0">
            <p className="text-xs font-medium text-[#4C5775]">
              Ketepatan Waktu SLA
            </p>
            <p className="mt-2 font-display text-4xl font-bold tracking-tight text-[#C56E08] tabular-nums">
              {onTimePct}%
            </p>
            <p className="mt-2 text-xs text-[#4C5775]">
              {onTimeCompleted} dari {completed} laporan selesai tepat waktu
            </p>
          </div>
        </div>
      </section>

      {/* How it works & Status Lifecycle */}
      <section className="border-y border-[#DCE3F1] bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#537EC5]">
              Mekanisme Akuntabilitas
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#010038] sm:text-3xl">
              Bagaimana Proses Pelaporan Bekerja
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4C5775] sm:text-base">
              Setiap laporan melewati alur terstruktur agar tidak hilang, tidak
              dialihkan tanpa alasan yang jelas, dan selalu terukur terhadap
              tenggat waktu SLA.
            </p>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.num}
                className="border-t-2 border-[#293A80] pt-5 space-y-2.5"
              >
                <span className="font-mono text-sm font-semibold text-[#F39422] tabular-nums">
                  {step.num}
                </span>
                <h3 className="font-display text-lg font-bold text-[#010038]">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#4C5775]">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Linear Lifecycle Stages */}
          <div className="mt-12 rounded-xl border border-[#DCE3F1] bg-[#F6F8FC] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#DCE3F1]">
              <h3 className="font-display text-sm font-bold text-[#010038]">
                Tahapan Status Penanganan Resmi
              </h3>
              <span className="text-xs text-[#4C5775]">
                Setiap transisi status dicatat pada Audit Trail SHA-256
              </span>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STATUS_STAGES.map((stage, idx) => (
                <div key={stage.code} className="relative flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#293A80] font-mono text-xs font-semibold text-white">
                    {stage.code}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-[#010038]">
                      {stage.name}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#4C5775]">
                      {stage.detail}
                    </p>
                  </div>
                  {idx < STATUS_STAGES.length - 1 && (
                    <ArrowRight
                      aria-hidden="true"
                      className="hidden lg:block absolute -right-3 top-2 h-4 w-4 text-[#537EC5]"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Transparency & Agencies */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left 5 columns: Privacy Guarantee + Documentary Field Evidence */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#293A80]">
              <Lock className="h-3.5 w-3.5 text-[#537EC5]" aria-hidden="true" />
              <span>Privasi &amp; Integritas Data</span>
            </div>

            <h2 className="font-display text-2xl font-bold tracking-tight text-[#010038] sm:text-3xl">
              Transparansi Publik Tanpa Membuka Data Pribadi
            </h2>

            <p className="text-sm leading-relaxed text-[#4C5775] sm:text-base">
              Halaman pelacakan dan dashboard transparansi hanya menayangkan
              informasi layanan yang relevan bagi publik. Identitas pelapor
              anonim, kontak pribadi, serta catatan koordinasi internal petugas
              selalu terlindungi dan tidak pernah dibuka ke publik.
            </p>

            <div className="overflow-hidden rounded-xl border border-[#DCE3F1] bg-white">
              <div className="aspect-[4/3] w-full overflow-hidden">
                <ResilientImage
                  src={ROAD_REPAIR_IMAGE}
                  alt="Petugas Dinas Pekerjaan Umum melakukan pengaspalan jalan dan perbaikan saluran drainase"
                  className="h-full w-full object-cover"
                  fallbackTitle="Bukti Lapangan Instansi"
                />
              </div>
              <div className="px-4 py-3 text-xs text-[#4C5775]">
                Dokumentasi lapangan terbuka pada tiket{" "}
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ page: "track", code: "CIV-2026-001" })
                  }
                  className="font-mono font-semibold text-[#293A80] hover:underline cursor-pointer"
                >
                  CIV-2026-001
                </button>{" "}
                — tanpa menampilkan data pribadi pelapor.
              </div>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => onNavigate({ page: "transparency" })}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#293A80] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#010038] whitespace-nowrap cursor-pointer"
              >
                Eksplorasi Data Transparansi
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right 7 columns: Participating Agencies Directory */}
          <div className="lg:col-span-7">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h3 className="font-display text-lg font-bold text-[#010038]">
                Instansi Layanan Publik Terlibat
              </h3>
              <span className="text-xs font-medium text-[#4C5775] tabular-nums">
                {agencies.filter((a) => a.isActive).length} Instansi Aktif
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {agencies.map((ag) => {
                const agencyTickets = tickets.filter(
                  (t) => t.agencyId === ag.id,
                );
                const doneCount = agencyTickets.filter(
                  (t) => t.status === "COMPLETED",
                ).length;

                return (
                  <button
                    key={ag.id}
                    type="button"
                    onClick={() =>
                      onNavigate({
                        page: "transparency",
                        agencyFilter: ag.id,
                      })
                    }
                    className="group flex flex-col justify-between rounded-xl border border-[#DCE3F1] bg-white p-5 text-left transition-colors duration-150 hover:border-[#537EC5] cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-[#4C5775]">
                        <span className="font-mono font-semibold text-[#537EC5]">
                          {ag.code}
                        </span>
                        <span className="tabular-nums">
                          SLA {ag.defaultSlaHours} jam
                        </span>
                      </div>
                      <h4 className="mt-1.5 font-display text-base font-bold text-[#010038] group-hover:text-[#293A80]">
                        {ag.name}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#4C5775]">
                        {ag.description}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#EDF1F8] pt-3 text-xs">
                      <span className="text-[#4C5775] tabular-nums">
                        {agencyTickets.length} laporan · {doneCount} selesai
                      </span>
                      <span className="font-semibold text-[#293A80] group-hover:underline">
                        Lihat kinerja →
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="border-t border-[#DCE3F1] bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-[#537EC5]">
                Informasi &amp; Panduan
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#010038]">
                Pertanyaan yang Sering Diajukan (FAQ)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: "portal" })}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#293A80] hover:underline cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 text-[#537EC5]" aria-hidden="true" />
              Coba Simulasi Portal Petugas
            </button>
          </div>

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
                    <div className="pb-4 pr-8 text-sm leading-relaxed text-[#4C5775]">
                      {item.a}
                    </div>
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
