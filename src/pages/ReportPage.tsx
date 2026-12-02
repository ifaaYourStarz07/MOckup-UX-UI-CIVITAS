import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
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
import { useCivitas } from "../context/CivitasContext";
import {
  CATEGORY_OPTIONS,
  findSimilarTickets,
  formatSlaHoursLabel,
  PRIORITY_LABELS,
  runSmartTriage,
} from "../lib/sla";
import { ROAD_REPAIR_IMAGE, STREETLIGHT_IMAGE, WASTE_CLEANUP_IMAGE } from "../data/seedData";
import { AppRoute, Ticket, TicketAttachment } from "../types/civitas";

interface ReportPageProps {
  onNavigate: (next: AppRoute) => void;
}

const SAMPLE_PRESET_IMAGES = [
  STREETLIGHT_IMAGE,
  ROAD_REPAIR_IMAGE,
  WASTE_CLEANUP_IMAGE,
];

export function ReportPage({ onNavigate }: ReportPageProps) {
  const {
    agencies,
    tickets,
    createTicket,
    supportTicket,
    supportedTicketIds,
    pushToast,
  } = useCivitas();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(CATEGORY_OPTIONS[0]);
  const [location, setLocation] = useState("");
  const [kelurahan, setKelurahan] = useState("");
  const [rtRw, setRtRw] = useState("");
  const [reporterName, setReporterName] = useState("");
  const [reporterContact, setReporterContact] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [files, setFiles] = useState<TicketAttachment[]>([]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdTicket, setCreatedTicket] = useState<Ticket | null>(null);
  const [copied, setCopied] = useState(false);

  const triagePreview = useMemo(() => {
    if (!title.trim() && !description.trim()) return null;
    return runSmartTriage(title, description, category, agencies);
  }, [title, description, category, agencies]);

  const similarTickets = useMemo(() => {
    if (title.trim().length < 5) return [];
    return findSimilarTickets(title, description, category, tickets);
  }, [title, description, category, tickets]);

  const previewAgency = agencies.find((a) => a.id === triagePreview?.agencyId);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    if (picked.length === 0) return;

    const remaining = Math.max(0, 3 - files.length);
    const selected = picked.slice(0, remaining);

    selected.forEach((f) => {
      const baseAttachment: TicketAttachment = {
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
                    ...baseAttachment,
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
        setFiles((prev) => (prev.length >= 3 ? prev : [...prev, baseAttachment]));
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
        previewUrl: SAMPLE_PRESET_IMAGES[idx % SAMPLE_PRESET_IMAGES.length],
      },
    ]);
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (title.trim().length < 8) {
      next.title = "Judul minimal 8 karakter agar jelas bagi petugas.";
    }
    if (description.trim().length < 15) {
      next.description = "Deskripsi kondisi minimal 15 karakter.";
    }
    if (!location.trim()) {
      next.location = "Lokasi atau nama jalan wajib diisi.";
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
        const ticket = createTicket({
          title: title.trim(),
          description: description.trim(),
          category,
          location: location.trim(),
          kelurahan: kelurahan.trim(),
          rtRw: rtRw.trim() || "-",
          reporterName: reporterName.trim(),
          reporterContact: reporterContact.trim(),
          isAnonymous,
          attachments: files,
        });
        setConfirmOpen(false);
        setSubmitting(false);
        setCreatedTicket(ticket);
        pushToast({
          title: "Laporan berhasil dikirim",
          description: `Kode pelacakan: ${ticket.code}`,
          variant: "success",
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {
        setSubmitting(false);
        setSubmitError("Terjadi kendala saat menyimpan laporan. Coba kembali.");
      }
    }, 550);
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const fillEmergencySample = () => {
    setTitle("Kabel putus dan lampu jalan mati di Jl. Pemuda");
    setDescription(
      "Terdapat kabel putus menjuntai di dekat tiang lampu jalan mati depan perkantoran Jl. Pemuda.",
    );
    setCategory("Lalu Lintas & Penerangan");
    setLocation("Jl. Pemuda No. 55");
    setKelurahan("Sekayu");
    setRtRw("02/04");
    setErrors({});
  };

  if (createdTicket) {
    const targetAgency = agencies.find((a) => a.id === createdTicket.agencyId);
    const genesisHash = createdTicket.auditTrail[0]?.hash || "";

    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#DCE3F1] bg-white p-7 sm:p-10 space-y-7">
          <div className="flex items-start gap-3.5">
            <CheckCircle2
              className="mt-0.5 h-6 w-6 shrink-0 text-[#157A4B]"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-semibold text-[#157A4B]">
                Laporan Tercatat &amp; Terkunci SHA-256
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold text-[#010038]">
                Laporan Anda Berhasil Dikirim
              </h1>
              <p className="mt-1.5 text-sm text-[#4C5775]">
                Simpan kode berikut untuk memantau proses penanganan tanpa
                perlu masuk akun.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#DCE3F1] bg-[#F6F8FC] p-5">
            <div>
              <p className="text-xs font-medium text-[#4C5775]">Kode Tiket</p>
              <p className="mt-1 font-mono text-2xl font-bold tracking-tight text-[#010038]">
                {createdTicket.code}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopyCode(createdTicket.code)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DCE3F1] bg-white px-4 py-2 text-xs font-semibold text-[#010038] hover:border-[#537EC5] cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              {copied ? "Kode Tersalin" : "Salin Kode"}
            </button>
          </div>

          <dl className="grid gap-5 border-y border-[#EDF1F8] py-6 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-[#4C5775]">Instansi Tujuan</dt>
              <dd className="mt-1 font-semibold text-[#010038]">
                {targetAgency?.name}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#4C5775]">Target Waktu SLA</dt>
              <dd className="mt-1 font-semibold text-[#293A80] tabular-nums">
                {formatSlaHoursLabel(createdTicket.slaHours)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#4C5775]">Lokasi Kejadian</dt>
              <dd className="mt-1 font-medium text-[#010038]">
                {createdTicket.location}, Kel. {createdTicket.kelurahan}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#4C5775]">Hash Awal SHA-256</dt>
              <dd className="mt-1 truncate font-mono text-xs text-[#4C5775]">
                {genesisHash}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() =>
                onNavigate({ page: "track", code: createdTicket.code })
              }
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#F39422] px-6 py-2.5 text-sm font-bold text-[#010038] hover:bg-[#e18516] whitespace-nowrap cursor-pointer"
            >
              Lacak Laporan Ini
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setCreatedTicket(null);
                setTitle("");
                setDescription("");
                setLocation("");
                setKelurahan("");
                setRtRw("");
                setFiles([]);
                setErrors({});
              }}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[#DCE3F1] bg-white px-5 py-2.5 text-sm font-semibold text-[#010038] hover:border-[#537EC5] whitespace-nowrap cursor-pointer"
            >
              Buat Laporan Lainnya
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Heading */}
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => onNavigate({ page: "landing" })}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#293A80] hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Kembali ke Beranda
          </button>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#010038]">
            Buat Laporan Publik
          </h1>
          <p className="mt-1.5 text-sm text-[#4C5775]">
            Tanpa perlu login. Instansi tujuan dan target SLA ditentukan
            otomatis oleh Smart Triage.
          </p>
        </div>

        <button
          type="button"
          onClick={fillEmergencySample}
          className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#DCE3F1] bg-white px-4 py-2 text-xs font-semibold text-[#293A80] transition-colors hover:border-[#537EC5] hover:bg-[#F6F8FC] whitespace-nowrap self-start sm:self-auto cursor-pointer"
        >
          Isi Contoh Darurat
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Main Form - 8 columns */}
        <form
          onSubmit={handlePreSubmit}
          className="lg:col-span-8 space-y-6"
          noValidate
        >
          {submitError && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-xl border border-[#B42318]/30 bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Section 1: Detail Kejadian */}
          <section className="rounded-2xl border border-[#DCE3F1] bg-white p-6 sm:p-8 space-y-5">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#EDF1F8] pb-4">
              <h2 className="font-display text-lg font-bold text-[#010038]">
                1. Detail Kejadian
              </h2>
              <span className="text-xs text-[#4C5775]">
                Tanda <span className="text-[#B42318]">*</span> wajib diisi
              </span>
            </div>

            <div className="space-y-5">
              <div>
                <label
                  htmlFor="report-title"
                  className="block text-sm font-semibold text-[#010038]"
                >
                  Judul Laporan <span className="text-[#B42318]">*</span>
                </label>
                <input
                  id="report-title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (errors.title) setErrors((p) => ({ ...p, title: "" }));
                  }}
                  placeholder="Contoh: Kabel putus dan lampu jalan mati di Jl. Pemuda"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3.5 text-sm text-[#010038] placeholder:text-[#7A86A3] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                />
                {errors.title && (
                  <p className="mt-1.5 text-xs font-medium text-[#B42318]">
                    {errors.title}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="report-description"
                  className="block text-sm font-semibold text-[#010038]"
                >
                  Deskripsi Kondisi <span className="text-[#B42318]">*</span>
                </label>
                <textarea
                  id="report-description"
                  rows={4}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (errors.description)
                      setErrors((p) => ({ ...p, description: "" }));
                  }}
                  placeholder="Ceritakan singkat kondisi di lapangan, dampak bagi warga, dan patokan terdekat..."
                  className="mt-1.5 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] p-3.5 text-sm text-[#010038] placeholder:text-[#7A86A3] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                />
                {errors.description && (
                  <p className="mt-1.5 text-xs font-medium text-[#B42318]">
                    {errors.description}
                  </p>
                )}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="report-category"
                    className="block text-sm font-semibold text-[#010038]"
                  >
                    Kategori <span className="text-[#B42318]">*</span>
                  </label>
                  <select
                    id="report-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="report-location"
                    className="block text-sm font-semibold text-[#010038]"
                  >
                    Lokasi / Nama Jalan{" "}
                    <span className="text-[#B42318]">*</span>
                  </label>
                  <input
                    id="report-location"
                    type="text"
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value);
                      if (errors.location)
                        setErrors((p) => ({ ...p, location: "" }));
                    }}
                    placeholder="Contoh: Jl. Pandanaran No. 18"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3.5 text-sm text-[#010038] placeholder:text-[#7A86A3] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                  />
                  {errors.location && (
                    <p className="mt-1.5 text-xs font-medium text-[#B42318]">
                      {errors.location}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="report-kelurahan"
                    className="block text-sm font-semibold text-[#010038]"
                  >
                    Kelurahan <span className="text-[#B42318]">*</span>
                  </label>
                  <input
                    id="report-kelurahan"
                    type="text"
                    value={kelurahan}
                    onChange={(e) => {
                      setKelurahan(e.target.value);
                      if (errors.kelurahan)
                        setErrors((p) => ({ ...p, kelurahan: "" }));
                    }}
                    placeholder="Contoh: Mugassari"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3.5 text-sm text-[#010038] placeholder:text-[#7A86A3] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                  />
                  {errors.kelurahan && (
                    <p className="mt-1.5 text-xs font-medium text-[#B42318]">
                      {errors.kelurahan}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="report-rtrw"
                    className="block text-sm font-semibold text-[#010038]"
                  >
                    RT / RW{" "}
                    <span className="font-normal text-[#7A86A3]">
                      (Opsional)
                    </span>
                  </label>
                  <input
                    id="report-rtrw"
                    type="text"
                    value={rtRw}
                    onChange={(e) => setRtRw(e.target.value)}
                    placeholder="Contoh: 03/01"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3.5 text-sm text-[#010038] placeholder:text-[#7A86A3] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Duplicate Detection Banner */}
          {similarTickets.length > 0 && (
            <section className="rounded-2xl border border-[#F39422]/45 bg-[#FFF9F0] p-6 space-y-4">
              <div className="flex items-start gap-2.5">
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#B86407]"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-display text-sm font-bold text-[#010038]">
                    Laporan Serupa Sudah Ada
                  </h2>
                  <p className="mt-0.5 text-xs text-[#4C5775]">
                    Jika masalahnya sama, cukup dukung laporan berikut agar
                    tidak terjadi duplikasi.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {similarTickets.map((st) => {
                  const alreadySupported = supportedTicketIds.includes(st.id);
                  return (
                    <div
                      key={st.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE3F1] bg-white px-4 py-3 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[#4C5775]">
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate({ page: "track", code: st.code })
                            }
                            className="font-mono font-semibold text-[#293A80] hover:underline cursor-pointer"
                          >
                            {st.code}
                          </button>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{st.location}</span>
                        </div>
                        <p className="mt-0.5 font-semibold text-[#010038] truncate">
                          {st.title}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => supportTicket(st.id)}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          alreadySupported
                            ? "border-[#293A80] bg-[#293A80] text-white"
                            : "border-[#DCE3F1] bg-[#F6F8FC] text-[#010038] hover:border-[#537EC5]"
                        }`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                        {alreadySupported ? "Didukung" : "Dukung"} (
                        <span className="tabular-nums">{st.supportCount}</span>)
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Section 2: Lampiran Bukti */}
          <section className="rounded-2xl border border-[#DCE3F1] bg-white p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EDF1F8] pb-4">
              <h2 className="font-display text-lg font-bold text-[#010038]">
                2. Foto Bukti{" "}
                <span className="text-sm font-normal text-[#7A86A3]">
                  (Opsional)
                </span>
              </h2>
              <span className="text-xs text-[#4C5775] tabular-nums">
                {files.length}/3 file · JPG, PNG, atau PDF
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[#537EC5] bg-[#F6F8FC] px-4 py-2 text-xs font-semibold text-[#293A80] transition-colors hover:bg-[#EDF3FC]">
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
                className="inline-flex min-h-[42px] items-center rounded-lg border border-[#DCE3F1] bg-white px-4 py-2 text-xs font-semibold text-[#4C5775] transition-colors hover:border-[#537EC5] hover:text-[#010038] disabled:opacity-50 cursor-pointer"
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
                      <FileImage
                        className="h-4 w-4 shrink-0 text-[#537EC5]"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#010038]">
                          {f.name}
                        </p>
                        <p className="text-[#4C5775] tabular-nums">
                          {f.sizeKb} KB
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setFiles((prev) => prev.filter((_, i) => i !== idx))
                      }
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

          {/* Section 3: Identitas Pelapor */}
          <section className="rounded-2xl border border-[#DCE3F1] bg-white p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EDF1F8] pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#010038]">
                  3. Identitas Pelapor{" "}
                  <span className="text-sm font-normal text-[#7A86A3]">
                    (Opsional)
                  </span>
                </h2>
                <p className="mt-0.5 text-xs text-[#4C5775]">
                  Nama dan kontak tidak pernah ditampilkan di halaman publik.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsAnonymous((v) => !v)}
                aria-pressed={isAnonymous}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isAnonymous
                    ? "border-[#010038] bg-[#010038] text-white"
                    : "border-[#DCE3F1] bg-[#F6F8FC] text-[#010038] hover:border-[#537EC5]"
                }`}
              >
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                {isAnonymous ? "Mode Anonim: Aktif" : "Lapor Sebagai Anonim"}
              </button>
            </div>

            {!isAnonymous ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reporter-name"
                    className="block text-sm font-semibold text-[#010038]"
                  >
                    Nama Pelapor
                  </label>
                  <input
                    id="reporter-name"
                    type="text"
                    value={reporterName}
                    onChange={(e) => setReporterName(e.target.value)}
                    placeholder="Opsional"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3.5 text-sm text-[#010038] placeholder:text-[#7A86A3] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reporter-contact"
                    className="block text-sm font-semibold text-[#010038]"
                  >
                    Kontak (HP / Email)
                  </label>
                  <input
                    id="reporter-contact"
                    type="text"
                    value={reporterContact}
                    onChange={(e) => setReporterContact(e.target.value)}
                    placeholder="Opsional (dirahasiakan)"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3.5 text-sm text-[#010038] placeholder:text-[#7A86A3] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <p className="flex items-center gap-2 text-xs text-[#4C5775]">
                <Lock
                  className="h-3.5 w-3.5 shrink-0 text-[#537EC5]"
                  aria-hidden="true"
                />
                Laporan akan tercatat tanpa nama maupun nomor kontak pelapor.
              </p>
            )}
          </section>

          {/* Submit Footer */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <p className="inline-flex items-center gap-1.5 text-xs text-[#4C5775]">
              <Lock className="h-3.5 w-3.5 text-[#537EC5]" aria-hidden="true" />
              Privasi pelapor dilindungi otomatis.
            </p>
            <button
              type="submit"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#F39422] px-7 py-3 text-sm font-bold text-[#010038] transition-colors hover:bg-[#e18516] whitespace-nowrap cursor-pointer"
            >
              Kirim Laporan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>

        {/* Right Sticky Triage & Compact Guide - 4 columns */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-[#293A80]/20 bg-[#010038] p-6 text-white space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F39422]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Pratinjau Smart Triage</span>
            </div>

            {!triagePreview ? (
              <p className="text-sm leading-relaxed text-[#C6D4F0]">
                Ketik judul atau kondisi laporan Anda (misalnya{" "}
                <span className="text-white font-medium">kabel putus</span>,{" "}
                <span className="text-white font-medium">jalan berlubang</span>,
                atau <span className="text-white font-medium">sampah</span>)
                untuk melihat instansi tujuan dan estimasi SLA secara langsung.
              </p>
            ) : (
              <dl className="space-y-4 border-t border-white/15 pt-4 text-sm">
                <div>
                  <dt className="text-xs text-[#9FB3DC]">Instansi Tujuan</dt>
                  <dd className="mt-1 font-display text-base font-bold text-white">
                    {previewAgency?.name ?? "-"}
                  </dd>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-white/15 pt-4">
                  <div>
                    <dt className="text-xs text-[#9FB3DC]">Prioritas</dt>
                    <dd className="mt-1 font-display font-bold text-[#F39422]">
                      {PRIORITY_LABELS[triagePreview.priority]}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#9FB3DC]">Estimasi SLA</dt>
                    <dd className="mt-1 font-mono font-semibold text-white tabular-nums">
                      {formatSlaHoursLabel(triagePreview.slaHours)}
                    </dd>
                  </div>
                </div>

                {triagePreview.matchedKeywords.length > 0 && (
                  <div className="border-t border-white/15 pt-4">
                    <dt className="text-xs text-[#9FB3DC]">
                      Kata Kunci Terdeteksi
                    </dt>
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
              Tips Laporan Cepat Diproses
            </h2>
            <ul className="space-y-2.5 text-xs text-[#4C5775]">
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#157A4B]"
                  aria-hidden="true"
                />
                <span>Sebutkan kondisi spesifik di lapangan.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#157A4B]"
                  aria-hidden="true"
                />
                <span>Tulis patokan jalan atau bangunan terdekat.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#157A4B]"
                  aria-hidden="true"
                />
                <span>Data kontak Anda tidak pernah muncul ke publik.</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Formal Confirmation Dialog */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-report-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#010038]/55 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#DCE3F1] bg-white p-6 sm:p-7 shadow-xl space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="confirm-report-title"
                  className="font-display text-lg font-bold text-[#010038]"
                >
                  Konfirmasi Pengiriman Laporan
                </h2>
                <p className="mt-1 text-xs text-[#4C5775]">
                  Sistem akan menerbitkan kode pelacakan dan mencatat blok awal
                  SHA-256.
                </p>
              </div>
              <button
                type="button"
                onClick={() => !submitting && setConfirmOpen(false)}
                aria-label="Tutup dialog"
                className="rounded-lg p-1.5 text-[#7A86A3] hover:bg-[#F6F8FC] hover:text-[#010038] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <dl className="space-y-3 rounded-xl border border-[#DCE3F1] bg-[#F6F8FC] p-4 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-[#4C5775]">Judul</dt>
                <dd className="text-right font-semibold text-[#010038]">
                  {title}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#4C5775]">Lokasi</dt>
                <dd className="text-right font-medium text-[#010038]">
                  {location}, Kel. {kelurahan}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#4C5775]">Instansi Tujuan</dt>
                <dd className="text-right font-semibold text-[#293A80]">
                  {previewAgency?.name ?? "-"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#4C5775]">Privasi</dt>
                <dd className="text-right font-medium text-[#010038]">
                  {isAnonymous ? "Anonim" : reporterName || "Tanpa Nama"}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                disabled={submitting}
                className="min-h-[42px] rounded-lg border border-[#DCE3F1] bg-white px-4 py-2 text-xs font-semibold text-[#010038] hover:border-[#537EC5] disabled:opacity-50 cursor-pointer"
              >
                Periksa Lagi
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                disabled={submitting}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#F39422] px-5 py-2 text-xs font-bold text-[#010038] hover:bg-[#e18516] disabled:opacity-70 cursor-pointer"
              >
                {submitting && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                Ya, Kirim Laporan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
