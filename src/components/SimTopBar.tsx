import { RotateCcw } from "lucide-react";
import { useCivitas } from "../context/CivitasContext";
import { UserRole } from "../types/civitas";

interface SimTopBarProps {
  onNavigate: (path: string) => void;
}

export function SimTopBar({ onNavigate }: SimTopBarProps) {
  const { role, setRole, resetAllData } = useCivitas();

  const handleSwitchRole = (nextRole: UserRole) => {
    setRole(nextRole);
    if (nextRole === "PUBLIC") onNavigate("/");
    else if (nextRole === "OFFICER") onNavigate("/officer");
    else onNavigate("/admin");
  };

  return (
    <div className="sticky top-0 z-50 border-b border-white/15 bg-[#010038] text-white">
      <div className="mx-auto flex min-h-[42px] max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6">
        <div className="flex items-center gap-2.5 text-xs">
          <span className="rounded bg-[#F39422] px-2 py-0.5 font-display text-[11px] font-bold text-[#010038] whitespace-nowrap">
            Interactive Mockup
          </span>
          <span className="hidden text-[#C6D4F0] md:inline">
            Simulasi Portal CIVITAS (Tanpa Login)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Ganti mode peran simulasi"
            className="flex items-center gap-0.5 rounded-lg bg-white/10 p-0.5"
          >
            {(
              [
                { id: "PUBLIC", label: "Warga (Public)" },
                { id: "OFFICER", label: "Petugas (Officer)" },
                { id: "ADMIN", label: "Admin" },
              ] as const
            ).map((item) => {
              const active = role === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSwitchRole(item.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-white text-[#010038]"
                      : "text-[#D8E2F6] hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={resetAllData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-2.5 py-1 text-xs font-medium text-[#D8E2F6] transition-colors hover:bg-white/15 hover:text-white whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Data
          </button>
        </div>
      </div>
    </div>
  );
}
