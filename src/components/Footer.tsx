import { AppRoute } from "../types/civitas";

interface FooterProps {
  onNavigate: (next: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#293A80]/40 bg-[#010038] text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="font-display text-base font-extrabold tracking-tight text-white">
              CIVITAS
            </p>
            <p className="text-xs text-[#C6D4F0]">
              Sistem Integritas &amp; Transparansi Pengaduan Publik
            </p>
          </div>

          <nav
            aria-label="Navigasi footer"
            className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-[#D8E2F6]"
          >
            <button
              type="button"
              onClick={() => onNavigate({ page: "report" })}
              className="hover:text-white hover:underline cursor-pointer"
            >
              Buat Laporan
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: "track" })}
              className="hover:text-white hover:underline cursor-pointer"
            >
              Lacak Laporan
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: "transparency" })}
              className="hover:text-white hover:underline cursor-pointer"
            >
              Transparansi
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: "portal" })}
              className="hover:text-white hover:underline cursor-pointer"
            >
              Portal Petugas
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: "login" })}
              className="hover:text-white hover:underline cursor-pointer"
            >
              Login Petugas
            </button>
          </nav>
        </div>

        <div className="mt-6 border-t border-white/10 pt-5 text-xs text-[#9FB3DC]">
          © 2026 CIVITAS — Membangun Transparansi, Memberdayakan Warga.
        </div>
      </div>
    </footer>
  );
}
