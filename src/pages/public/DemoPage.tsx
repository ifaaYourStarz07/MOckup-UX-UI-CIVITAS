import {
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  Users,
  Wrench,
} from "lucide-react";
import { useCivitas } from "../../context/CivitasContext";

const TEST_SCENARIOS = [
  {
    code: "CIV-2026-001",
    label: "Kabel putus • Darurat • Mendekati SLA (~85% Warning)",
    path: "/track/CIV-2026-001",
  },
  {
    code: "CIV-2026-002",
    label: "Lampu lalu lintas mati • Anonim • Overdue & Eskalasi",
    path: "/track/CIV-2026-002",
  },
  {
    code: "CIV-2026-006",
    label: "Pohon tumbang • Selesai Tepat Waktu + Bukti Awal & Selesai",
    path: "/track/CIV-2026-006",
  },
  {
    code: "CIV-2026-008",
    label: "Drainase tersumbat • Transfer 1x (SLA tidak di-reset) & Overdue",
    path: "/track/CIV-2026-008",
  },
  {
    code: "CIV-2026-011",
    label: "Lampu jalan mati • Selesai Terlambat",
    path: "/track/CIV-2026-011",
  },
  {
    code: "CIV-2026-014",
    label: "Audit Trail SHA-256 Tampered di Sequence #3 (Uji di Admin Audit Logs)",
    path: "/admin/audit-logs?ticket=CIV-2026-014",
    isAdmin: true,
  },
  {
    code: "CIV-2026-015",
    label: "Kebisingan bengkel • Ditolak dengan Alasan Publik",
    path: "/track/CIV-2026-015",
  },
];

export function DemoPage({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const { tickets, agencies, users, triageRules, auditEvents, setRole, resetAllData } =
    useCivitas();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Banner Demo Environment */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#010038] p-7 text-white sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#F39422]">
            Demo Environment — Frontend Simulation
          </p>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">
            Pusat Simulasi &amp; Skenario Uji CIVITAS
          </h1>
          <p className="max-w-2xl text-sm text-[#C6D4F0]">
            Jelajahi seluruh peran (Warga, Petugas, Admin) tanpa login dengan
            dataset lengkap di memori lokal.
          </p>
        </div>

        <button
          type="button"
          onClick={resetAllData}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-[#F39422] px-5 py-2.5 text-sm font-bold text-[#010038] hover:bg-[#e18516] whitespace-nowrap cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset Data Awal
        </button>
      </div>

      {/* 3 Role Shortcut Cards */}
      <section className="grid gap-5 md:grid-cols-3">
        <button
          type="button"
          onClick={() => {
            setRole("PUBLIC");
            onNavigate("/");
          }}
          className="group flex flex-col justify-between rounded-2xl border border-[#DCE3F1] bg-white p-6 text-left transition-colors hover:border-[#293A80] cursor-pointer"
        >
          <div className="space-y-2.5">
            <Users className="h-6 w-6 text-[#537EC5]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#010038]">
              Mode Warga (Citizen)
            </h2>
            <p className="text-xs leading-relaxed text-[#4C5775]">
              Buat laporan baru, coba Smart Triage &amp; deteksi duplikat, lacak
              kode tiket, dan lihat transparansi publik.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#293A80] group-hover:underline">
            Buka Portal Warga <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setRole("OFFICER");
            onNavigate("/officer");
          }}
          className="group flex flex-col justify-between rounded-2xl border border-[#DCE3F1] bg-white p-6 text-left transition-colors hover:border-[#293A80] cursor-pointer"
        >
          <div className="space-y-2.5">
            <Wrench className="h-6 w-6 text-[#F39422]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#010038]">
              Mode Petugas (Officer)
            </h2>
            <p className="text-xs leading-relaxed text-[#4C5775]">
              Ganti instansi petugas, terima tiket, perbarui status, alihkan
              instansi tanpa reset SLA, dan selesaikan laporan.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#293A80] group-hover:underline">
            Buka Portal Petugas <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setRole("ADMIN");
            onNavigate("/admin");
          }}
          className="group flex flex-col justify-between rounded-2xl border border-[#DCE3F1] bg-white p-6 text-left transition-colors hover:border-[#293A80] cursor-pointer"
        >
          <div className="space-y-2.5">
            <UserCheck className="h-6 w-6 text-[#293A80]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#010038]">
              Mode Admin Sistem
            </h2>
            <p className="text-xs leading-relaxed text-[#4C5775]">
              Monitor SLA &amp; eskalasi, kelola instansi, staf, aturan Smart
              Triage, dan verifikasi Audit Trail SHA-256.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#293A80] group-hover:underline">
            Buka Portal Admin <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>
      </section>

      {/* Dataset Summary */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {[
          { label: "Tiket Simulasi", val: tickets.length },
          { label: "Instansi", val: agencies.length },
          { label: "Akun Staf", val: users.length },
          { label: "Aturan Triage", val: triageRules.length },
          { label: "Blok Audit SHA-256", val: auditEvents.length },
        ].map((d) => (
          <div
            key={d.label}
            className="rounded-xl border border-[#DCE3F1] bg-white p-4"
          >
            <p className="text-xs text-[#4C5775]">{d.label}</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#010038] tabular-nums">
              {d.val}
            </p>
          </div>
        ))}
      </section>

      {/* Mandatory Test Scenarios */}
      <section className="rounded-2xl border border-[#DCE3F1] bg-white p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#293A80]" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-[#010038]">
            Tautan Skenario Uji Wajib
          </h2>
        </div>

        <div className="divide-y divide-[#EDF1F8]">
          {TEST_SCENARIOS.map((sc) => (
            <button
              key={sc.code}
              type="button"
              onClick={() => {
                if (sc.isAdmin) setRole("ADMIN");
                onNavigate(sc.path);
              }}
              className="flex w-full items-center justify-between gap-4 py-3.5 text-left hover:bg-[#F6F8FC] -mx-2 px-2 rounded-lg cursor-pointer"
            >
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-xs font-bold text-[#293A80]">
                  {sc.code}
                </span>
                <span className="text-sm text-[#010038]">{sc.label}</span>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#537EC5]" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
