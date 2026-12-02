import { useState } from "react";
import { Menu, X } from "lucide-react";
import { AppRoute } from "../types/civitas";
import { useCivitas } from "../context/CivitasContext";

interface NavbarProps {
  route: AppRoute;
  onNavigate: (next: AppRoute) => void;
}

export function Navbar({ route, onNavigate }: NavbarProps) {
  const { loggedInEmail, role } = useCivitas();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ label: string; page: AppRoute["page"] }> = [
    { label: "Beranda", page: "landing" },
    { label: "Lacak Laporan", page: "track" },
    { label: "Transparansi", page: "transparency" },
    loggedInEmail
      ? {
          label: role === "ADMIN" ? "Portal Admin" : "Portal Petugas",
          page: "portal",
        }
      : { label: "Login Petugas", page: "login" },
  ];

  const handleNav = (next: AppRoute) => {
    setMobileOpen(false);
    onNavigate(next);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE3F1] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav({ page: "landing" })}
          className="inline-flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-[#010038] whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="CIVITAS Beranda"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#010038] text-[#F39422]">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 2L4 5.5V11.5C4 16.8 7.4 21.4 12 22.8C16.6 21.4 20 16.8 20 11.5V5.5L12 2Z"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M9 12.2L11.2 14.4L15.6 9.8"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          CIVITAS
        </button>

        {/* Zone 2: 4 clear single-line text navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7"
        >
          {navItems.map((item) => {
            const active =
              route.page === item.page ||
              (item.page === "login" && route.page === "portal");
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav({ page: item.page } as AppRoute)}
                className={`relative py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? "text-[#010038] font-semibold"
                    : "text-[#4C5775] hover:text-[#293A80]"
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#F39422]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav({ page: "report" })}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#F39422] px-4 py-2 text-sm font-semibold text-[#010038] transition-colors duration-150 hover:bg-[#e18516] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Buat Laporan
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE3F1] text-[#010038] md:hidden cursor-pointer"
            aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#DCE3F1] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = route.page === item.page;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNav({ page: item.page } as AppRoute)}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-[#293A80]/8 text-[#010038] font-semibold"
                      : "text-[#4C5775] hover:bg-[#F6F8FC] hover:text-[#010038]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav({ page: "report" })}
              className="mt-2 flex min-h-[44px] items-center justify-center rounded-lg bg-[#F39422] px-4 py-2.5 text-sm font-semibold text-[#010038] cursor-pointer"
            >
              Buat Laporan Sekarang
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
