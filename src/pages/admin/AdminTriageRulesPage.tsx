import React, { useMemo, useState } from "react";
import {
  FlaskConical,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useCivitas } from "../../context/CivitasContext";
import {
  CATEGORIES,
  formatSlaMinutesLabel,
  PRIORITY_DEFAULT_SLA_MINUTES,
  PRIORITY_LABELS,
  runSmartTriage,
} from "../../lib/sla";
import { TicketPriority } from "../../types/civitas";
import { PriorityText } from "../../components/StatusText";

const SAMPLE_TESTS = [
  "Kabel putus menjuntai rendah di dekat persimpangan Jl. Diponegoro",
  "Jalan amblas sedalam 40 cm di akses utama jembatan",
  "Sampah menumpuk di TPS Pasar Baru menimbulkan bau menyengat",
  "Lampu jalan mati sepanjang 200 meter dekat halte sekolah",
];

export function AdminTriageRulesPage() {
  const {
    triageRules,
    agencies,
    getAgencyById,
    addTriageRule,
    toggleTriageRule,
    deleteTriageRule,
  } = useCivitas();

  // Live Simulator state
  const [simText, setSimText] = useState(SAMPLE_TESTS[0]);
  const [simCategory, setSimCategory] = useState(CATEGORIES[0]);

  // Search & Modal state
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [agencyId, setAgencyId] = useState(agencies[0]?.id || "dishub");
  const [priority, setPriority] = useState<TicketPriority>("HIGH");
  const [urgencyScore, setUrgencyScore] = useState(80);
  const [slaMinutes, setSlaMinutes] = useState(
    PRIORITY_DEFAULT_SLA_MINUTES.HIGH,
  );

  const simResult = useMemo(() => {
    if (!simText.trim()) return null;
    return runSmartTriage(simText, "", simCategory, triageRules);
  }, [simText, simCategory, triageRules]);

  const simAgency = simResult ? getAgencyById(simResult.agencyId) : undefined;

  const filteredRules = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return triageRules;
    return triageRules.filter((r) => {
      const ag = getAgencyById(r.agencyId);
      return (
        r.keyword.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        (ag?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [triageRules, search, getAgencyById]);

  const handlePriorityChange = (next: TicketPriority) => {
    setPriority(next);
    setSlaMinutes(PRIORITY_DEFAULT_SLA_MINUTES[next]);
    if (next === "EMERGENCY") setUrgencyScore(94);
    else if (next === "HIGH") setUrgencyScore(80);
    else if (next === "MEDIUM") setUrgencyScore(65);
    else setUrgencyScore(42);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;
    addTriageRule({
      keyword,
      category,
      agencyId,
      priority,
      urgencyScore: Math.max(1, Math.min(100, Number(urgencyScore) || 50)),
      slaMinutes: Math.max(30, Number(slaMinutes) || 1440),
    });
    setKeyword("");
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#537EC5]">
            Otomatisasi Routing &amp; SLA
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#010038]">
            Aturan Klasifikasi Smart Triage ({triageRules.length})
          </h1>
          <p className="mt-1 text-xs text-[#4C5775]">
            Sistem memilih aturan aktif yang cocok dengan skor urgensi tertinggi,
            atau fallback kategori bila tidak ada kata kunci yang cocok.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#F39422] px-4 py-2 text-xs font-bold text-[#010038] hover:bg-[#e18516] cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah Aturan Triage
        </button>
      </div>

      {/* Live Classification Simulator */}
      <section className="rounded-2xl border border-[#DCE3F1] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-[#F39422]" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[#010038]">
              Uji Simulasi Klasifikasi
            </h2>
          </div>
          <span className="text-xs text-[#4C5775]">
            Evaluasi real-time terhadap {triageRules.filter((r) => r.isActive).length}{" "}
            aturan aktif
          </span>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#010038]">
                  Teks Aduan Simulasi
                </label>
                <input
                  type="text"
                  value={simText}
                  onChange={(e) => setSimText(e.target.value)}
                  placeholder="Ketik judul atau deskripsi laporan..."
                  className="mt-1 h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 text-xs text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#010038]">
                  Kategori Fallback
                </label>
                <select
                  value={simCategory}
                  onChange={(e) => setSimCategory(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-2.5 text-xs text-[#010038]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-[#4C5775]">
                Contoh cepat:
              </span>
              {SAMPLE_TESTS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSimText(sample)}
                  className="rounded-md border border-[#DCE3F1] bg-[#F6F8FC] px-2 py-1 text-[11px] font-medium text-[#293A80] hover:border-[#537EC5] hover:bg-white cursor-pointer"
                >
                  {sample.split(" ").slice(0, 3).join(" ")}…
                </button>
              ))}
            </div>
          </div>

          {/* Live Output */}
          <div className="rounded-xl border border-[#DCE3F1] bg-[#F6F8FC] p-4 lg:col-span-5">
            {simResult ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#293A80]">
                    <Sparkles className="h-3.5 w-3.5 text-[#F39422]" />
                    Hasil Smart Triage
                  </span>
                  <span className="font-mono text-xs font-bold text-[#010038] tabular-nums">
                    Skor {simResult.urgencyScore}/100
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <p className="text-[11px] text-[#4C5775]">Instansi Tujuan</p>
                    <p className="font-semibold text-[#010038]">
                      {simAgency?.name || simResult.agencyId}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#4C5775]">Kategori</p>
                    <p className="font-semibold text-[#010038]">
                      {simResult.category}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#4C5775]">Prioritas</p>
                    <PriorityText priority={simResult.priority} />
                  </div>
                  <div>
                    <p className="text-[11px] text-[#4C5775]">Target SLA</p>
                    <p className="font-mono font-bold text-[#293A80] tabular-nums">
                      {formatSlaMinutesLabel(simResult.slaMinutes)}
                    </p>
                  </div>
                </div>

                <p className="border-t border-[#DCE3F1] pt-2 text-[11px] leading-relaxed text-[#4C5775]">
                  {simResult.reason}
                </p>
              </div>
            ) : (
              <p className="text-xs text-[#4C5775]">
                Masukkan teks aduan untuk melihat hasil klasifikasi otomatis.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Rules Table */}
      <div className="overflow-hidden rounded-2xl border border-[#DCE3F1] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE3F1] p-4">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4C5775]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari keyword, kategori, atau instansi..."
              className="h-9 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] pl-9 pr-3 text-xs text-[#010038]"
            />
          </div>
          <span className="text-xs text-[#4C5775] tabular-nums">
            {filteredRules.length} aturan ditampilkan
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#DCE3F1] bg-[#F6F8FC] text-xs font-semibold text-[#4C5775]">
                <th className="px-5 py-3">Kata Kunci</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Instansi Tujuan</th>
                <th className="px-4 py-3">Prioritas</th>
                <th className="px-4 py-3 text-right">Urgensi</th>
                <th className="px-4 py-3">Target SLA</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1F8]">
              {filteredRules.map((rule) => {
                const ag = getAgencyById(rule.agencyId);
                return (
                  <tr
                    key={rule.id}
                    className={`hover:bg-[#F6F8FC] ${
                      rule.isActive ? "" : "opacity-60"
                    }`}
                  >
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#010038]">
                      "{rule.keyword}"
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#4C5775]">
                      {rule.category}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-[#010038]">
                      {ag?.shortName || rule.agencyId}
                    </td>
                    <td className="px-4 py-3.5">
                      <PriorityText priority={rule.priority} />
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-bold text-[#293A80] tabular-nums">
                      {rule.urgencyScore}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#010038] whitespace-nowrap tabular-nums">
                      {formatSlaMinutesLabel(rule.slaMinutes)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`text-xs font-semibold ${
                          rule.isActive ? "text-[#157A4B]" : "text-[#7A86A3]"
                        }`}
                      >
                        {rule.isActive ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleTriageRule(rule.id)}
                          className="h-8 rounded-lg border border-[#DCE3F1] bg-white px-2.5 text-xs font-semibold text-[#293A80] hover:bg-[#F6F8FC] cursor-pointer"
                        >
                          {rule.isActive ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTriageRule(rule.id)}
                          aria-label={`Hapus aturan ${rule.keyword}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE3F1] text-[#B42318] hover:bg-[#FEF3F2] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Triage Rule Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-rule-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#010038]/55 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleAdd}
            className="w-full max-w-md rounded-2xl border border-[#DCE3F1] bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2
                id="add-rule-title"
                className="font-display text-lg font-bold text-[#010038]"
              >
                Tambah Aturan Smart Triage
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal"
                className="p-1 text-[#7A86A3] hover:text-[#010038] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#010038]">
                  Kata Kunci (Keyword) *
                </label>
                <input
                  required
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Contoh: pipa bocor"
                  className="mt-1 h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 font-mono text-xs text-[#010038]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#010038]">
                    Kategori *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-2.5 text-xs text-[#010038]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#010038]">
                    Instansi Tujuan *
                  </label>
                  <select
                    value={agencyId}
                    onChange={(e) => setAgencyId(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-2.5 text-xs text-[#010038]"
                  >
                    {agencies.map((ag) => (
                      <option key={ag.id} value={ag.id}>
                        {ag.shortName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#010038]">
                    Prioritas
                  </label>
                  <select
                    value={priority}
                    onChange={(e) =>
                      handlePriorityChange(e.target.value as TicketPriority)
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-2 text-xs font-semibold text-[#010038]"
                  >
                    {(Object.keys(PRIORITY_LABELS) as TicketPriority[]).map(
                      (p) => (
                        <option key={p} value={p}>
                          {PRIORITY_LABELS[p]}
                        </option>
                      ),
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#010038]">
                    Urgensi (1–100)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    required
                    value={urgencyScore}
                    onChange={(e) => setUrgencyScore(Number(e.target.value))}
                    className="mt-1 h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-2.5 font-mono text-xs text-[#010038]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#010038]">
                    SLA (menit)
                  </label>
                  <input
                    type="number"
                    min={30}
                    step={30}
                    required
                    value={slaMinutes}
                    onChange={(e) => setSlaMinutes(Number(e.target.value))}
                    className="mt-1 h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-2.5 font-mono text-xs text-[#010038]"
                  />
                </div>
              </div>
              <p className="text-[11px] text-[#4C5775]">
                Pratinjau SLA: <strong>{formatSlaMinutesLabel(slaMinutes)}</strong>{" "}
                (240 mnt = 4 jam, 1440 mnt = 24 jam, 4320 mnt = 3 hari).
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 rounded-lg border border-[#DCE3F1] px-4 text-xs font-semibold text-[#4C5775] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="h-9 rounded-lg bg-[#293A80] px-4 text-xs font-semibold text-white hover:bg-[#010038] cursor-pointer"
              >
                Simpan Aturan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
