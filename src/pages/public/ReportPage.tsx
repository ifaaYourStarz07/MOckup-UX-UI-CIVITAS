import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  EyeOff,
  FileImage,
  Info,
  Loader2,
  Lock,
  Sparkles,
  ThumbsUp,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useCivitas } from "../../context/CivitasContext";
import {
  CATEGORIES,
  findSimilarTickets,
  formatSlaMinutesLabel,
  PRIORITY_LABELS,
  runSmartTriage,
} from "../../lib/sla";
import { ROAD_REPAIR_IMAGE, STREETLIGHT_IMAGE, WASTE_CLEANUP_IMAGE } from "../../data/seedData";

const SAMPLE_IMGS = [STREETLIGHT_IMAGE, ROAD_REPAIR_IMAGE, WASTE_CLEANUP_IMAGE];

export function ReportPage({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const {
    agencies,
    triageRules,
    tickets,
    submitReport,
    supportTicket,
    supportedTicketIds,
  } = useCivitas();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [location, setLocation] = useState("");
  const [kelurahan, setKelurahan] = useState("");
  const [rtRw, setRtRw] = useState("");
  const [reporterName, setReporterName] = useState("");
  const [reporterContact, setReporterContact] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [files, setFiles] = useState<
    Array<{ name: string; sizeKb: number; type: string; previewUrl?: string }>
  >([]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const triagePreview = useMemo(() => {
    if (!title.trim() && !description.trim()) return null;
    return runSmartTriage(title, description, category, triageRules);
  }, [title, description, category, triageRules]);

  const similarTickets = useMemo(() => {
    if (title.trim().length < 5) return [];
    return findSimilarTickets(title, description, category, tickets);
  }, [title, description, category, tickets]);

  const previewAgency = agencies.find((a) => a.id === triagePreview?.agencyId);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    if (picked.length === 0) return;

    const remaining = Math.max(0, 3 - files.length);
    picked.slice(0, remaining).forEach((f) => {
      const base = {
        name: f.name,
        sizeKb: Math.max(1, Math.round(f.size / 1024)),
        type: f.type || "image/jpeg",
      };
      if (f.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = () => {
          setFiles((prev) =>
            prev.length >= 3
              ? prev
              : [
                  ...prev,
                  {
                    ...base,
                    previewUrl:
                      typeof reader.result === "string"
                        ? reader.result
                        : undefined,
                  },
                ],
          );
        };
        reader.readAsDataURL(f);
      } else {
        setFiles((prev) => (prev.length >= 3 ? prev : [...prev, base]));
      }
    });
    e.target.value = "";
  };

  const addSampleFile = () => {
    if (files.length >= 3) return;
    const idx = files.length;
    setFiles((prev) => [
      ...prev,
      {
        name: `foto-bukti-${idx + 1}.jpg`,
        sizeKb: 485,
        type: "image/jpeg",
        previewUrl: SAMPLE_IMGS[idx % SAMPLE_IMGS.length],
      },
    ]);
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (title.trim().length < 8) {
      next.title = "Judul laporan minimal 8 karakter agar mudah ditindaklanjuti.";
    }
    if (description.trim().length < 15) {
      next.description = "Deskripsi minimal 15 karakter.";
    }
    if (!location.trim()) {
      next.location = "Lokasi kejadian wajib diisi.";
    }
    if (!kelurahan.trim()) {
      next.kelurahan = "Kelurahan wajib diisi.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handlePreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;
    setConfirmOpen(true);
  };

  const handleConfirmSubmit = () => {
    setSubmitting(true);
    setSubmitError(null);
    window.setTimeout(() => {
      try {
        submitReport({
          title: title.trim(),
          description: description.trim(),
          category,
          location: location.trim(),
          kelurahan: kelurahan.trim(),
          rtRw: rtRw.trim() || "-",
          reporterName: reporterName.trim(),
          reporterContact: reporterContact.trim(),
          isAnonymous,
          files,
        });
        setConfirmOpen(false);
        setSubmitting(false);
        onNavigate("/report/success");
      } catch {
        setSubmitting(false);
        setSubmitError("Terjadi kesalahan saat mengirim laporan simulasi.");
      }
    }, 550);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => onNavigate("/")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#293A80] hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Kembali ke Beranda
          </button>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#010038]">
            Buat Laporan Permasalahan Publik
          </h1>
          <p className="mt-1.5 text-sm text-[#4C5775]">
            Tanpa login. Sistem menjalankan Smart Triage untuk menentukan
            instansi tujuan, prioritas, dan target SLA.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setTitle("Kabel putus dan lampu jalan mati di Jl. Pemuda");
            setDescription(
              "Terdapat kabel putus menjuntai di dekat tiang lampu jalan mati depan perkantoran Jl. Pemuda.",
            );
            setCategory("Lalu Lintas & Penerangan");
            setLocation("Jl. Pemuda No. 55");
            setKelurahan("Sekayu");
            setRtRw("02/04");
            setErrors({});
          }}
          className="inline-flex min-h-[40px] items-center rounded-lg border border-[#DCE3F1] bg-white px-4 py-2 text-xs font-semibold text-[#293A80] hover:border-[#537EC5] whitespace-nowrap self-start sm:self-auto cursor-pointer"
        >
          Isi Contoh Darurat
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <form onSubmit={handlePreSubmit} className="lg:col-span-8 space-y-6" noValidate>
          {submitError && (
            <div className="flex items-center gap-2 rounded-xl border border-[#B42318]/30 bg-[#FEF3F2] p-3.5 text-sm text-[#B42318]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {submitError}
            </div>
          )}

          {/* 1. Detail Kejadian */}
          <section className="rounded-2xl border border-[#DCE3F1] bg-white p-6 sm:p-8 space-y-5">
            <div className="flex items-baseline justify-between border-b border-[#EDF1F8] pb-4">
              <h2 className="font-display text-lg font-bold text-[#010038]">
                1. Detail Kejadian
              </h2>
              <span className="text-xs text-[#4C5775]">
                <span className="text-[#B42318]">*</span> wajib diisi
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="r-title" className="block text-sm font-semibold text-[#010038]">
                  Judul Laporan <span className="text-[#B42318]">*</span>
                </label>
                <input
                  id="r-title"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (errors.title) setErrors((p) => ({ ...p, title: "" }));
                  }}
                  placeholder="Contoh: Kabel putus menjuntai di Jl. Pemuda"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3.5 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                />
                {errors.title && (
                  <p className="mt-1 text-xs font-medium text-[#B42318]">{errors.title}</p>
                )}
              </div>

              <div>
                <label htmlFor="r-desc" className="block text-sm font-semibold text-[#010038]">
                  Deskripsi Laporan <span className="text-[#B42318]">*</span>
                </label>
                <textarea
                  id="r-desc"
                  rows={4}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (errors.description) setErrors((p) => ({ ...p, description: "" }));
                  }}
                  placeholder="Jelaskan kondisi di lapangan, dampak bagi warga, dan patokan lokasi..."
                  className="mt-1.5 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] p-3.5 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                />
                {errors.description && (
                  <p className="mt-1 text-xs font-medium text-[#B42318]">{errors.description}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="r-cat" className="block text-sm font-semibold text-[#010038]">
                    Kategori <span className="text-[#B42318]">*</span>
                  </label>
                  <select
                    id="r-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="r-loc" className="block text-sm font-semibold text-[#010038]">
                    Lokasi / Nama Jalan <span className="text-[#B42318]">*</span>
                  </label>
                  <input
                    id="r-loc"
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value);
                      if (errors.location) setErrors((p) => ({ ...p, location: "" }));
                    }}
                    placeholder="Contoh: Jl. Pandanaran No. 18"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3.5 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                  />
                  {errors.location && (
                    <p className="mt-1 text-xs font-medium text-[#B42318]">{errors.location}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="r-kel" className="block text-sm font-semibold text-[#010038]">
                    Kelurahan <span className="text-[#B42318]">*</span>
                  </label>
                  <input
                    id="r-kel"
                    value={kelurahan}
                    onChange={(e) => {
                      setKelurahan(e.target.value);
                      if (errors.kelurahan) setErrors((p) => ({ ...p, kelurahan: "" }));
                    }}
                    placeholder="Contoh: Mugassari"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3.5 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                  />
                  {errors.kelurahan && (
                    <p className="mt-1 text-xs font-medium text-[#B42318]">{errors.kelurahan}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="r-rtrw" className="block text-sm font-semibold text-[#010038]">
                    RT / RW <span className="font-normal text-[#7A86A3]">(Opsional)</span>
                  </label>
                  <input
                    id="r-rtrw"
                    value={rtRw}
                    onChange={(e) => setRtRw(e.target.value)}
                    placeholder="Contoh: 03/01"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3.5 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Duplicate Detection (FR-09) */}
          {similarTickets.length > 0 && (
            <section className="rounded-2xl border border-[#F39422]/45 bg-[#FFF9F0] p-6 space-y-4">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B86407]" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-sm font-bold text-[#010038]">
                    Laporan Serupa Terdeteksi
                  </h2>
                  <p className="mt-0.5 text-xs text-[#4C5775]">
                    Dukung laporan yang sudah aktif agar tidak terjadi duplikasi
                    (+1 dukungan, +2 skor urgensi).
                  </p>
                </div>
              </div>
              <div className="space-y-2.5">
                {similarTickets.map((st) => {
                  const supported = supportedTicketIds.includes(st.id);
                  return (
                    <div
                      key={st.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE3F1] bg-white px-4 py-3 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[#4C5775]">
                          <button
                            type="button"
                            onClick={() => onNavigate(`/track/${st.trackingCode}`)}
                            className="font-mono font-semibold text-[#293A80] hover:underline cursor-pointer"
                          >
                            {st.trackingCode}
                          </button>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{st.location}</span>
                        </div>
                        <p className="mt-0.5 truncate font-semibold text-[#010038]">
                          {st.title}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => supportTicket(st.id)}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                          supported
                            ? "border-[#293A80] bg-[#293A80] text-white"
                            : "border-[#DCE3F1] bg-[#F6F8FC] text-[#010038] hover:border-[#537EC5]"
                        }`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                        {supported ? "Didukung" : "Dukung"} ({st.supportCount})
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 2. Foto Bukti */}
          <section className="rounded-2xl border border-[#DCE3F1] bg-white p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EDF1F8] pb-4">
              <h2 className="font-display text-lg font-bold text-[#010038]">
                2. Foto / Bukti Pendukung{" "}
                <span className="text-sm font-normal text-[#7A86A3]">(Opsional)</span>
              </h2>
              <span className="text-xs text-[#4C5775] tabular-nums">
                {files.length}/3 file · JPG/PNG/PDF
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[#537EC5] bg-[#F6F8FC] px-4 py-2 text-xs font-semibold text-[#293A80] hover:bg-[#EDF3FC]">
                <Upload className="h-4 w-4" aria-hidden="true" />
                Pilih File Bukti
                <input
                  type="file"
                  accept="image/*,.pdf"
                  multiple
                  disabled={files.length >= 3}
                  onChange={handleFilePick}
                  className="sr-only"
                />
              </label>

              <button
                type="button"
                onClick={addSampleFile}
                disabled={files.length >= 3}
                className="inline-flex min-h-[42px] items-center rounded-lg border border-[#DCE3F1] bg-white px-4 py-2 text-xs font-semibold text-[#4C5775] hover:border-[#537EC5] hover:text-[#010038] disabled:opacity-50 cursor-pointer"
              >
                + Simulasi Lampirkan Foto
              </button>
            </div>

            {files.length > 0 && (
              <div className="grid gap-3 pt-1 sm:grid-cols-2">
                {files.map((f, idx) => (
                  <div
                    key={`${f.name}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#DCE3F1] bg-[#F6F8FC] px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileImage className="h-4 w-4 shrink-0 text-[#537EC5]" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#010038]">{f.name}</p>
                        <p className="text-[#4C5775] tabular-nums">{f.sizeKb} KB</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label={`Hapus ${f.name}`}
                      className="rounded-md p-1.5 text-[#B42318] hover:bg-[#FEF3F2] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 3. Identitas Pelapor */}
          <section className="rounded-2xl border border-[#DCE3F1] bg-white p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EDF1F8] pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#010038]">
                  3. Identitas Pelapor{" "}
                  <span className="text-sm font-normal text-[#7A86A3]">(Opsional)</span>
                </h2>
                <p className="mt-0.5 text-xs text-[#4C5775]">
                  Aktifkan mode anonim bila tidak ingin menyertakan nama &amp; kontak.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAnonymous((v) => !v)}
                aria-pressed={isAnonymous}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  isAnonymous
                    ? "border-[#010038] bg-[#010038] text-white"
                    : "border-[#DCE3F1] bg-[#F6F8FC] text-[#010038] hover:border-[#537EC5]"
                }`}
              >
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                {isAnonymous ? "Mode Anonim: AKTIF" : "Lapor Sebagai Anonim"}
              </button>
            </div>

            {!isAnonymous ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="r-name" className="block text-sm font-semibold text-[#010038]">
                    Nama Pelapor
                  </label>
                  <input
                    id="r-name"
                    value={reporterName}
                    onChange={(e) => setReporterName(e.target.value)}
                    placeholder="Opsional"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3.5 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="r-contact" className="block text-sm font-semibold text-[#010038]">
                    Kontak (HP / Email)
                  </label>
                  <input
                    id="r-contact"
                    value={reporterContact}
                    onChange={(e) => setReporterContact(e.target.value)}
                    placeholder="Opsional (tidak dipublikasikan)"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3.5 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <p className="flex items-center gap-2 text-xs text-[#4C5775]">
                <Lock className="h-3.5 w-3.5 text-[#537EC5]" aria-hidden="true" />
                Identitas pelapor tidak disimpan dan tidak tampil pada sistem.
              </p>
            )}
          </section>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <p className="inline-flex items-center gap-1.5 text-xs text-[#4C5775]">
              <Lock className="h-3.5 w-3.5 text-[#537EC5]" aria-hidden="true" />
              Kontak pribadi tidak pernah tampil di halaman publik.
            </p>
            <button
              type="submit"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#F39422] px-7 py-3 text-sm font-bold text-[#010038] hover:bg-[#e18516] whitespace-nowrap cursor-pointer"
            >
              Kirim Laporan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>

        {/* Live Smart Triage Preview */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-28">
          <div className="rounded-2xl border border-[#293A80]/20 bg-[#010038] p-6 text-white space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F39422]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Simulasi Smart Triage</span>
            </div>

            {!triagePreview ? (
              <p className="text-sm leading-relaxed text-[#C6D4F0]">
                Mulai ketik judul/deskripsi (mis.{" "}
                <span className="font-medium text-white">kabel putus</span>,{" "}
                <span className="font-medium text-white">jalan amblas</span>,{" "}
                <span className="font-medium text-white">pohon tumbang</span>)
                untuk melihat hasil triage otomatis.
              </p>
            ) : (
              <dl className="space-y-3.5 border-t border-white/15 pt-4 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-xs text-[#9FB3DC]">Kategori</dt>
                  <dd className="text-right font-semibold text-white">
                    {triagePreview.category}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-xs text-[#9FB3DC]">Instansi Tujuan</dt>
                  <dd className="text-right font-semibold text-white">
                    {previewAgency?.name ?? "-"}
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-2 border-t border-white/15 pt-3.5">
                  <div>
                    <dt className="text-[11px] text-[#9FB3DC]">Prioritas</dt>
                    <dd className="mt-0.5 font-display text-sm font-bold text-[#F39422]">
                      {PRIORITY_LABELS[triagePreview.priority]}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#9FB3DC]">Urgensi</dt>
                    <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums">
                      {triagePreview.urgencyScore}/100
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#9FB3DC]">Target SLA</dt>
                    <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums">
                      {formatSlaMinutesLabel(triagePreview.slaMinutes)}
                    </dd>
                  </div>
                </div>
                {triagePreview.matchedKeywords.length > 0 && (
                  <div className="border-t border-white/15 pt-3">
                    <dt className="text-[11px] text-[#9FB3DC]">Keyword terdeteksi</dt>
                    <dd className="mt-1 font-mono text-xs text-[#D8E2F6]">
                      {triagePreview.matchedKeywords.join(" · ")}
                    </dd>
                  </div>
                )}
                <p className="border-t border-white/15 pt-3 text-xs leading-relaxed text-[#C6D4F0]">
                  {triagePreview.reason}
                </p>
              </dl>
            )}
          </div>

          <div className="rounded-2xl border border-[#DCE3F1] bg-white p-6 space-y-3">
            <h2 className="font-display text-sm font-bold text-[#010038]">
              Panduan Laporan yang Baik
            </h2>
            <ul className="space-y-2.5 text-xs text-[#4C5775]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#157A4B]" />
                <span>Sebutkan kondisi spesifik (mis. kabel putus, lubang jalan).</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#157A4B]" />
                <span>Sertakan patokan lokasi yang jelas agar petugas cepat tiba.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#157A4B]" />
                <span>Kontak pelapor tidak pernah ditampilkan ke publik.</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#010038]/55 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#DCE3F1] bg-white p-6 sm:p-7 shadow-xl space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="confirm-title" className="font-display text-lg font-bold text-[#010038]">
                  Konfirmasi Pengiriman Laporan
                </h2>
                <p className="mt-1 text-xs text-[#4C5775]">
                  Sistem akan membuat kode tracking dan mencatat blok awal SHA-256.
                </p>
              </div>
              <button
                type="button"
                onClick={() => !submitting && setConfirmOpen(false)}
                aria-label="Tutup dialog"
                className="rounded-lg p-1.5 text-[#7A86A3] hover:bg-[#F6F8FC] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="space-y-2.5 rounded-xl border border-[#DCE3F1] bg-[#F6F8FC] p-4 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-[#4C5775]">Judul</dt>
                <dd className="text-right font-semibold text-[#010038]">{title}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#4C5775]">Lokasi</dt>
                <dd className="text-right font-medium text-[#010038]">
                  {location}, Kel. {kelurahan}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#4C5775]">Instansi Triage</dt>
                <dd className="text-right font-semibold text-[#293A80]">
                  {previewAgency?.name ?? "-"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#4C5775]">Mode Privasi</dt>
                <dd className="text-right font-medium text-[#010038]">
                  {isAnonymous ? "Anonim" : reporterName || "Tanpa Nama"}
                </dd>
              </div>
            </dl>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                disabled={submitting}
                className="min-h-[42px] rounded-lg border border-[#DCE3F1] bg-white px-4 py-2 text-xs font-semibold text-[#010038] hover:border-[#537EC5] cursor-pointer"
              >
                Periksa Lagi
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                disabled={submitting}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#F39422] px-5 py-2 text-xs font-bold text-[#010038] hover:bg-[#e18516] cursor-pointer"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Ya, Kirim Laporan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
