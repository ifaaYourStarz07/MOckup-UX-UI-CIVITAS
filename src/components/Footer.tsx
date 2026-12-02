import { AppRoute } from "../types/civitas";

interface FooterProps {
  onNavigate: (next: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#293A80]/40 bg-[#010038] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-12 md:items-start">
          <div className="md:col-span-5 space-y-3">
            <p className="font-display text-lg font-extrabold tracking-tight text-white">
              CIVITAS
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-[#C6D4F0]">
              Sistem Integritas &amp; Transparansi Pengaduan Publik. Memastikan
              setiap aduan warga memiliki penanggung jawab jelas, tenggat waktu
              SLA terukur, dan riwayat penanganan terverifikasi SHA-256.
            </p>
          </div>

          <div className="md:col-span-7 flex flex-col gap-6 sm:flex-row sm:justify-end sm:gap-12">
            <div className="space-y-2.5">
              <p className="font-display text-xs font-semibold tracking-wide text-[#F39422]">
                Layanan Warga
              </p>
              <ul className="space-y-2 text-sm text-[#D8E2F6]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: "report" })}
                    className="hover:text-white hover:underline cursor-pointer"
                  >
                    Buat Laporan Baru
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: "track" })}
                    className="hover:text-white hover:underline cursor-pointer"
                  >
                    Lacak Kode Tiket
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: "transparency" })}
                    className="hover:text-white hover:underline cursor-pointer"
                  >
                    Dashboard Transparansi
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-display text-xs font-semibold tracking-wide text-[#F39422]">
                Operasional Instansi
              </p>
              <ul className="space-y-2 text-sm text-[#D8E2F6]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: "portal" })}
                    className="hover:text-white hover:underline cursor-pointer"
                  >
                    Portal Petugas &amp; Simulasi
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({ page: "track", code: "CIV-2026-001" })
                    }
                    className="hover:text-white hover:underline cursor-pointer"
                  >
                    Contoh Audit Trail SHA-256
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-[#9FB3DC] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 CIVITAS — Membangun Transparansi, Memberdayakan Warga.
          </p>
          <p>Prototipe Layanan Pengaduan Publik Berbahasa Indonesia</p>
        </div>
      </div>
    </footer>
  );
}
