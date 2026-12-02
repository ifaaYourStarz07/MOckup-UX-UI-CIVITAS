import { AlertTriangle, ArrowRight } from "lucide-react";
import { useCivitas } from "../../context/CivitasContext";
import { formatDateTimeId, getSlaMetrics } from "../../lib/sla";
import { PriorityText, SlaHealthText, TicketStatusText } from "../../components/StatusText";

export function AdminEscalationsPage({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const { tickets, settings, getAgencyById } = useCivitas();

  const escalated = tickets
    .filter((t) => t.isEscalated || getSlaMetrics(t, settings.slaMethod).health === "OVERDUE")
    .sort(
      (a, b) =>
        getSlaMetrics(b, settings.slaMethod).overdueMs -
        getSlaMetrics(a, settings.slaMethod).overdueMs,
    );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#B42318]">
          Eskalasi Otomatis SLA
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#010038]">
          Daftar Tiket Eskalasi ({escalated.length})
        </h1>
        <p className="mt-1 text-sm text-[#4C5775]">
          Tiket yang melewati batas waktu SLA dan memerlukan tindak lanjut
          segera dari pimpinan instansi.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#DCE3F1] bg-white">
        {escalated.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#4C5775]">
            Tidak ada tiket berstatus eskalasi saat ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#DCE3F1] bg-[#F6F8FC] text-xs font-semibold text-[#4C5775]">
                  <th className="px-5 py-3">Kode</th>
                  <th className="px-4 py-3">Laporan &amp; Instansi</th>
                  <th className="px-4 py-3">Prioritas / Status</th>
                  <th className="px-4 py-3">Keterlambatan</th>
                  <th className="px-4 py-3">Alasan Eskalasi</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1F8]">
                {escalated.map((t) => {
                  const sla = getSlaMetrics(t, settings.slaMethod);
                  return (
                    <tr key={t.id} className="hover:bg-[#F6F8FC]">
                      <td className="px-5 py-4 font-mono text-xs font-bold text-[#B42318] whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          {t.trackingCode}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-[#010038]">{t.title}</p>
                        <p className="text-xs text-[#4C5775]">
                          {getAgencyById(t.agencyId)?.name} · Batas{" "}
                          {formatDateTimeId(t.slaDeadline)}
                        </p>
                      </td>
                      <td className="px-4 py-4 space-y-1">
                        <div>
                          <PriorityText priority={t.priority} />
                        </div>
                        <div>
                          <TicketStatusText status={t.status} />
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <SlaHealthText health={sla.health} label={sla.detail} />
                      </td>
                      <td className="px-4 py-4 max-w-xs text-xs text-[#4C5775]">
                        {t.escalationReason ||
                          "Otomatis dieskalasi karena utilisasi SLA mencapai ≥100%."}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => onNavigate(`/officer/tickets/${t.id}`)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#293A80] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#010038] whitespace-nowrap cursor-pointer"
                        >
                          Detail <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
