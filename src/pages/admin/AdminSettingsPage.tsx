import React, { useEffect, useState } from "react";
import { Clock, RotateCcw, Save, ShieldCheck } from "lucide-react";
import { useCivitas } from "../../context/CivitasContext";
import { SystemSettings } from "../../types/civitas";

export function AdminSettingsPage() {
  const { settings, updateSettings, resetAllData } = useCivitas();

  const [slaMethod, setSlaMethod] = useState<SystemSettings["slaMethod"]>(
    settings.slaMethod,
  );
  const [rateLimitPerMinute, setRateLimitPerMinute] = useState<number>(
    settings.rateLimitPerMinute,
  );
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setSlaMethod(settings.slaMethod);
    setRateLimitPerMinute(settings.rateLimitPerMinute);
  }, [settings]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const clamped = Math.max(1, Math.min(60, Math.round(rateLimitPerMinute)));
    setRateLimitPerMinute(clamped);
    updateSettings({
      slaMethod,
      rateLimitPerMinute: clamped,
    });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#537EC5]">
          Konfigurasi Global Portal
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#010038]">
          Pengaturan Sistem CIVITAS
        </h1>
        <p className="mt-1 text-xs text-[#4C5775]">
          Sesuaikan metode perhitungan tenggat SLA dan batas pengajuan form
          publik untuk seluruh instansi.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* SLA Method */}
        <section className="rounded-2xl border border-[#DCE3F1] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#293A80]" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[#010038]">
              Metode Perhitungan SLA
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label
              className={`flex cursor-pointer flex-col gap-1.5 rounded-xl border p-4 transition-colors ${
                slaMethod === "CALENDAR_24_7"
                  ? "border-[#293A80] bg-[#F6F8FC]"
                  : "border-[#DCE3F1] bg-white hover:bg-[#F6F8FC]"
              }`}
            >
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="slaMethod"
                  checked={slaMethod === "CALENDAR_24_7"}
                  onChange={() => setSlaMethod("CALENDAR_24_7")}
                  className="accent-[#293A80]"
                />
                <span className="font-display text-sm font-bold text-[#010038]">
                  Calendar 24/7
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#4C5775]">
                Jam SLA berjalan penuh 24 jam termasuk akhir pekan. Ideal untuk
                layanan kedaruratan dan fasilitas publik kritis.
              </p>
            </label>

            <label
              className={`flex cursor-pointer flex-col gap-1.5 rounded-xl border p-4 transition-colors ${
                slaMethod === "BUSINESS_HOURS"
                  ? "border-[#293A80] bg-[#F6F8FC]"
                  : "border-[#DCE3F1] bg-white hover:bg-[#F6F8FC]"
              }`}
            >
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="slaMethod"
                  checked={slaMethod === "BUSINESS_HOURS"}
                  onChange={() => setSlaMethod("BUSINESS_HOURS")}
                  className="accent-[#293A80]"
                />
                <span className="font-display text-sm font-bold text-[#010038]">
                  Jam Kerja (Business Hours)
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#4C5775]">
                Perhitungan jendela SLA menyesuaikan hari &amp; jam kerja
                instansi (kelonggaran jendela efektif +25% pada simulasi).
              </p>
            </label>
          </div>
        </section>

        {/* Rate Limiting */}
        <section className="rounded-2xl border border-[#DCE3F1] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#293A80]" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[#010038]">
              Batas Rate Limiting Form Publik
            </h2>
          </div>

          <p className="text-xs text-[#4C5775]">
            Membatasi jumlah pengiriman laporan baru per menit per alamat IP
            untuk mencegah spam sekaligus menjaga aksesibilitas warga.
          </p>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <input
              type="range"
              min={1}
              max={60}
              value={rateLimitPerMinute}
              onChange={(e) => setRateLimitPerMinute(Number(e.target.value))}
              aria-label="Slider batas rate limiting"
              className="flex-1 accent-[#293A80]"
            />
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={60}
                value={rateLimitPerMinute}
                onChange={(e) => setRateLimitPerMinute(Number(e.target.value))}
                aria-label="Input angka batas rate limiting"
                className="h-10 w-20 rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 text-center font-mono text-sm font-bold text-[#010038] tabular-nums"
              />
              <span className="text-xs font-medium text-[#4C5775] whitespace-nowrap">
                / menit / IP (1–60)
              </span>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#293A80] px-5 text-xs font-bold text-white hover:bg-[#010038] cursor-pointer"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              Simpan Pengaturan
            </button>
          </div>
        </section>
      </form>

      {/* Reset Simulation Dataset */}
      <section className="rounded-2xl border border-[#F3B4AF] bg-white p-6 space-y-3">
        <h2 className="font-display text-base font-bold text-[#B42318]">
          Reset Dataset Simulasi
        </h2>
        <p className="text-xs leading-relaxed text-[#4C5775]">
          Mengembalikan seluruh 32 tiket pengaduan, 5 instansi, 8 akun staf, 10
          aturan Smart Triage, rantai audit SHA-256, serta pengaturan sistem ke
          kondisi awal prototipe.
        </p>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#B42318] bg-[#FEF3F2] px-4 text-xs font-bold text-[#B42318] hover:bg-[#fee4e2] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset Dataset Simulasi
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#F3B4AF] bg-[#FEF3F2] p-3">
            <span className="text-xs font-semibold text-[#B42318]">
              Yakin mengembalikan seluruh data ke kondisi awal?
            </span>
            <div className="ml-auto flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="h-8 rounded-lg border border-[#DCE3F1] bg-white px-3 text-xs font-semibold text-[#4C5775] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAllData();
                  setConfirmReset(false);
                }}
                className="h-8 rounded-lg bg-[#B42318] px-3 text-xs font-bold text-white hover:bg-[#912018] cursor-pointer"
              >
                Ya, Reset Sekarang
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
