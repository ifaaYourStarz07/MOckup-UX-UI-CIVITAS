import { Building2, CheckCircle2, Mail, ShieldCheck, UserCircle } from "lucide-react";
import { useCivitas } from "../../context/CivitasContext";

export function OfficerProfilePage() {
  const { users, activeOfficerAgencyId, getAgencyById, tickets } = useCivitas();
  const agency = getAgencyById(activeOfficerAgencyId);
  const officer =
    users.find(
      (u) => u.role === "OFFICER" && u.agencyId === activeOfficerAgencyId && u.isActive,
    ) ||
    users.find((u) => u.role === "OFFICER" && u.agencyId === activeOfficerAgencyId) ||
    users[2];

  const agencyTickets = tickets.filter((t) => t.agencyId === activeOfficerAgencyId);
  const completed = agencyTickets.filter((t) => t.status === "COMPLETED").length;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#537EC5]">Akun Staf Instansi</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#010038]">
          Profil Petugas
        </h1>
      </div>

      <div className="rounded-2xl border border-[#DCE3F1] bg-white p-7 space-y-6">
        <div className="flex flex-wrap items-center gap-4 border-b border-[#EDF1F8] pb-5">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#010038] text-[#F39422]">
            <UserCircle className="h-8 w-8" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#010038]">
              {officer?.name}
            </h2>
            <p className="text-xs text-[#4C5775]">{officer?.title}</p>
          </div>
        </div>

        <dl className="grid gap-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="flex items-center gap-1.5 text-xs text-[#4C5775]">
              <Mail className="h-3.5 w-3.5 text-[#537EC5]" /> Email Kedinasan
            </dt>
            <dd className="mt-1 font-mono text-xs font-semibold text-[#010038]">
              {officer?.email}
            </dd>
          </div>

          <div>
            <dt className="flex items-center gap-1.5 text-xs text-[#4C5775]">
              <Building2 className="h-3.5 w-3.5 text-[#537EC5]" /> Instansi Aktif
            </dt>
            <dd className="mt-1 font-semibold text-[#010038]">
              {agency?.name} ({agency?.code})
            </dd>
          </div>

          <div>
            <dt className="flex items-center gap-1.5 text-xs text-[#4C5775]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#537EC5]" /> Peran Sistem
            </dt>
            <dd className="mt-1 font-semibold text-[#293A80]">
              Petugas Instansi (OFFICER)
            </dd>
          </div>

          <div>
            <dt className="flex items-center gap-1.5 text-xs text-[#4C5775]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#157A4B]" /> Status Akun
            </dt>
            <dd className="mt-1 font-semibold text-[#157A4B]">
              {officer?.isActive ? "Aktif & Terverifikasi" : "Nonaktif"}
            </dd>
          </div>
        </dl>

        <div className="grid grid-cols-2 gap-4 rounded-xl border border-[#DCE3F1] bg-[#F6F8FC] p-4">
          <div>
            <p className="text-xs text-[#4C5775]">Total Tiket Instansi</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#010038] tabular-nums">
              {agencyTickets.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#4C5775]">Tiket Diselesaikan</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#157A4B] tabular-nums">
              {completed}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
