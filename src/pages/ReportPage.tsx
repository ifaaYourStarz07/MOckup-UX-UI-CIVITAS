import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  ImagePlus,
  Lock,
  Sparkles,
} from "lucide-react";
import { useCivitas } from "../context/CivitasContext";
import {
  CATEGORY_OPTIONS,
  DISTRICT_OPTIONS,
  runSmartTriage,
} from "../lib/sla";
import {
  ROAD_REPAIR_IMAGE,
  STREETLIGHT_IMAGE,
  WASTE_CLEANUP_IMAGE,
} from "../data/seedData";
import { AppRoute, Ticket } from "../types/civitas";
import { ResilientImage } from "../components/ResilientImage";

interface ReportPageProps {
  onNavigate: (next: AppRoute) => void;
}

const SAMPLE_PHOTOS = [
  {
    label: "Jalan & Drainase",
    src: ROAD_REPAIR_IMAGE,
    caption: "Foto lokasi kerusakan jalan dan saluran drainase.",
  },
  {
    label: "Lampu PJU",
    src: STREETLIGHT_IMAGE,
    caption: "Foto kondisi penerangan jalan umum pada malam hari.",
  },
  {
    label: "TPS & Taman",
    src: WASTE_CLEANUP_IMAGE,
    caption: "Foto area kebersihan taman dan tempat pembuangan sementara.",
  },
];

export function ReportPage({ onNavigate }: ReportPageProps) {
  const { agencies, createTicket } = useCivitas();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORY_OPTIONS[0]);
  const [district, setDistrict] = useState(DISTRICT_OPTIONS[0]);
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [reporterName, setReporterName] = useState("");
  const [reporterContact, setReporterContact] = useState("");
  const [evidenceImage, setEvidenceImage] = useState<string>("");
  const [evidenceCaption, setEvidenceCaption] = useState<string>("");
  const [formError, setFormError] = useState("");
  const [createdTicket, setCreatedTicket] = useState<Ticket | null>(null);
  const [copied, setCopied] = useState(false);

  const liveTriage = useMemo(
    () => runSmartTriage(title, description, category, agencies),
    [title, description, category, agencies],
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setFormError("Ukuran foto maksimal 4 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setEvidenceImage(reader.result);
        setEvidenceCaption(`Foto bukti dari warga: ${file.name}`);
        setFormError("");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 8) {
      setFormError("Judul laporan minimal 8 karakter agar mudah dipahami petugas.");
      return;
    }
    if (location.trim().length < 5) {
      setFormError("Mohon cantumkan detail lokasi kejadian dengan jelas.");
      return;
    }
    if (description.trim().length < 20) {
      setFormError("Uraian laporan minimal 20 karakter agar Smart Triage akurat.");
      return;
    }
    if (!isAnonymous && !reporterName.trim()) {
      setFormError(
        "Isi nama pelapor atau aktifkan opsi Laporan Anonim untuk melindungi identitas Anda.",
      );
      return;
    }

    setFormError("");
    const ticket = createTicket({
      title,
      description,
      category,
      location,
      district,
      isAnonymous,
      reporterName: isAnonymous ? undefined : reporterName,
      reporterContact: isAnonymous ? undefined : reporterContact,
      evidenceImage: evidenceImage || undefined,
      evidenceCaption: evidenceCaption || undefined,
    });
    setCreatedTicket(ticket);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  if (createdTicket) {
    const targetAgency = agencies.find((a) => a.id === createdTicket.agencyId);
    const genesisHash = createdTicket.auditTrail[0]?.hash || "";

    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-[#DCE3F1] bg-white p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-6 w-6 shrink-0 text-[#157A4B]"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-semibold text-[#157A4B]">
                Laporan Berhasil Dicatat &amp; Dikunci SHA-256
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold text-[#010038]">
                Terima Kasih, Laporan Anda Telah Diterima
              </h1>
              <p className="mt-1 text-sm text-[#4C5775]">
                Simpan kode tiket berikut untuk memantau perkembangan penanganan
                secara terbuka tanpa perlu login.
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#4C5775]">
                Kode Pelacakan Tiket
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tracking-tight text-[#010038]">
                {createdTicket.code}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopyCode(createdTicket.code)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#DCE3F1] bg-white px-4 py-2 text-xs font-semibold text-[#010038] hover:border-[#537EC5] cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              {copied ? "Kode Tersalin" : "Salin Kode"}
            </button>
          </div>

          <dl className="grid gap-4 border-y border-[#DCE3F1] py-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-[#4C5775]">Instansi Penanggung Jawab</dt>
              <dd className="mt-1 font-semibold text-[#010038]">
                {targetAgency?.name}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#4C5775]">Target Waktu SLA</dt>
              <dd className="mt-1 font-semibold text-[#293A80] tabular-nums">
                {createdTicket.slaHours} Jam (Hitungan mundur aktif)
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#4C5775]">Status Identitas</dt>
              <dd className="mt-1 font-medium text-[#010038]">
                {createdTicket.isAnonymous
                  ? "Anonim (Identitas tidak dicatat)"
                  : "Terdaftar (Dirahasiakan dari tampilan publik)"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#4C5775]">Hash Genesis SHA-256</dt>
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
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#F39422] px-5 py-2.5 text-sm font-bold text-[#010038] hover:bg-[#e18516] cursor-pointer"
            >
              Lacak Tiket Sekarang
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setCreatedTicket(null);
                setTitle("");
                setLocation("");
                setDescription("");
                setEvidenceImage("");
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#DCE3F1] bg-white px-5 py-2.5 text-sm font-semibold text-[#010038] hover:border-[#537EC5] cursor-pointer"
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
      <button
        type="button"
        onClick={() => onNavigate({ page: "landing" })}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#293A80] hover:underline cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Kembali ke Beranda
      </button>

      <div className="mt-4 max-w-2xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#010038]">
          Buat Laporan Pengaduan Publik
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#4C5775]">
          Tidak perlu akun atau login. Sistem Smart Triage akan menentukan
          instansi tujuan dan target SLA secara otomatis berdasarkan detail yang
          Anda tulis.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Form Left 8 Columns */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 space-y-6 rounded-xl border border-[#DCE3F1] bg-white p-6 sm:p-8"
        >
          <div className="space-y-4">
            <div>
              <label
                htmlFor="report-title"
                className="block text-sm font-semibold text-[#010038]"
              >
                Judul Singkat Laporan
              </label>
              <input
                id="report-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Jalan berlubang cukup dalam di depan SMPN 12"
                className="mt-1.5 h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3.5 text-sm text-[#010038] placeholder:text-[#7A86A3] focus:border-[#537EC5] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="report-category"
                  className="block text-sm font-semibold text-[#010038]"
                >
                  Kategori Permasalahan
                </label>
                <select
                  id="report-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="report-district"
                  className="block text-sm font-semibold text-[#010038]"
                >
                  Wilayah Kecamatan
                </label>
                <select
                  id="report-district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                >
                  {DISTRICT_OPTIONS.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="report-location"
                className="block text-sm font-semibold text-[#010038]"
              >
                Alamat / Patokan Lokasi Spesifik
              </label>
              <input
                id="report-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Contoh: Jl. Merdeka Selatan No. 14, seberang Halte Balai Kota"
                className="mt-1.5 h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3.5 text-sm text-[#010038] placeholder:text-[#7A86A3] focus:border-[#537EC5] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="report-description"
                className="block text-sm font-semibold text-[#010038]"
              >
                Uraian Kondisi di Lapangan
              </label>
              <textarea
                id="report-description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan kondisi, sejak kapan terjadi, dan dampaknya terhadap warga sekitar..."
                className="mt-1.5 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] p-3.5 text-sm text-[#010038] placeholder:text-[#7A86A3] focus:border-[#537EC5] focus:bg-white focus:outline-none"
              />
            </div>

            {/* Evidence Photo Section */}
            <div className="space-y-3 border-t border-[#EDF1F8] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-sm font-semibold text-[#010038]">
                  Foto Bukti Lapangan (Opsional)
                </label>
                <span className="text-xs text-[#4C5775]">
                  Unggah foto atau gunakan contoh dokumentasi simulasi
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3.5 py-2 text-xs font-semibold text-[#010038] hover:border-[#537EC5] cursor-pointer">
                  <ImagePlus className="h-4 w-4 text-[#293A80]" aria-hidden="true" />
                  Pilih File Foto
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>

                {SAMPLE_PHOTOS.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => {
                      setEvidenceImage(sample.src);
                      setEvidenceCaption(sample.caption);
                    }}
                    className={`min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      evidenceImage === sample.src
                        ? "border-[#293A80] bg-[#293A80] text-white"
                        : "border-[#DCE3F1] bg-white text-[#4C5775] hover:border-[#537EC5] hover:text-[#010038]"
                    }`}
                  >
                    Contoh: {sample.label}
                  </button>
                ))}
              </div>

              {evidenceImage && (
                <div className="flex items-center gap-4 rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] p-3">
                  <div className="h-16 w-24 shrink-0 overflow-hidden rounded-md">
                    <ResilientImage
                      src={evidenceImage}
                      alt="Pratinjau foto bukti laporan"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-[#010038]">
                      Foto bukti siap dilampirkan
                    </p>
                    <p className="truncate text-xs text-[#4C5775]">
                      {evidenceCaption}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEvidenceImage("");
                      setEvidenceCaption("");
                    }}
                    className="text-xs font-semibold text-[#B42318] hover:underline cursor-pointer"
                  >
                    Hapus
                  </button>
                </div>
              )}
            </div>

            {/* Reporter Privacy Section */}
            <div className="space-y-4 border-t border-[#EDF1F8] pt-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#010038]">
                    Kirim sebagai Laporan Anonim
                  </p>
                  <p className="text-xs text-[#4C5775]">
                    Aktifkan jika Anda tidak ingin menyertakan nama dan kontak
                    sama sekali.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isAnonymous}
                  onClick={() => setIsAnonymous((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors duration-150 cursor-pointer ${
                    isAnonymous ? "bg-[#293A80]" : "bg-[#CBD5E1]"
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-150 mt-0.5 ${
                      isAnonymous ? "translate-x-5.5" : "translate-x-0.5"
                    }`}
                  />
                </button>
              </div>

              {!isAnonymous && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="reporter-name"
                      className="block text-xs font-semibold text-[#010038]"
                    >
                      Nama Pelapor (Dirahasiakan dari Publik)
                    </label>
                    <input
                      id="reporter-name"
                      type="text"
                      value={reporterName}
                      onChange={(e) => setReporterName(e.target.value)}
                      placeholder="Nama lengkap Anda"
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reporter-contact"
                      className="block text-xs font-semibold text-[#010038]"
                    >
                      Email / WhatsApp (Opsional)
                    </label>
                    <input
                      id="reporter-contact"
                      type="text"
                      value={reporterContact}
                      onChange={(e) => setReporterContact(e.target.value)}
                      placeholder="nama@email.id atau 08xx"
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {formError && (
            <p
              role="alert"
              className="rounded-lg border border-[#B42318]/30 bg-[#FEF3F2] px-4 py-3 text-xs font-semibold text-[#B42318]"
            >
              {formError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#EDF1F8] pt-5">
            <p className="inline-flex items-center gap-1.5 text-xs text-[#4C5775]">
              <Lock className="h-3.5 w-3.5 text-[#537EC5]" aria-hidden="true" />
              Data pribadi tidak pernah tampil di halaman publik.
            </p>
            <button
              type="submit"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#F39422] px-6 py-2.5 text-sm font-bold text-[#010038] transition-colors duration-150 hover:bg-[#e18516] whitespace-nowrap cursor-pointer"
            >
              Kirim Laporan Publik
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>

        {/* Live Smart Triage Preview Right 4 Columns */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-xl border border-[#DCE3F1] bg-[#010038] p-6 text-white">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F39422]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Pratinjau Smart Triage Langsung</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#C6D4F0]">
              Klasifikasi otomatis berdasarkan aturan transparan terhadap judul,
              kategori, dan kata kunci laporan Anda.
            </p>

            <dl className="mt-5 space-y-4 border-t border-white/15 pt-4 text-sm">
              <div>
                <dt className="text-xs text-[#9FB3DC]">Instansi Tujuan</dt>
                <dd className="mt-1 font-display text-base font-bold text-white">
                  {liveTriage.agencyName}
                </dd>
                <dd className="font-mono text-xs text-[#537EC5]">
                  Kode Unit: {liveTriage.agencyCode}
                </dd>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-white/15 pt-4">
                <div>
                  <dt className="text-xs text-[#9FB3DC]">Prioritas</dt>
                  <dd className="mt-1 font-display font-bold text-[#F39422]">
                    {liveTriage.priorityLabel}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#9FB3DC]">Target SLA</dt>
                  <dd className="mt-1 font-mono font-semibold text-white tabular-nums">
                    {liveTriage.slaHours} Jam
                  </dd>
                </div>
              </div>

              <div className="border-t border-white/15 pt-4">
                <dt className="text-xs text-[#9FB3DC]">Dasar Penetapan</dt>
                <dd className="mt-1 text-xs leading-relaxed text-[#D8E2F6]">
                  {liveTriage.reason}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-[#DCE3F1] bg-white p-5 space-y-2.5">
            <h2 className="font-display text-sm font-bold text-[#010038]">
              Jaminan SLA Tanpa Reset
            </h2>
            <p className="text-xs leading-relaxed text-[#4C5775]">
              Apabila instansi tujuan mengalihkan laporan Anda ke instansi lain
              yang lebih berwenang, tenggat waktu SLA awal tetap berjalan dan
              alasan pengalihan wajib dicatat secara terbuka.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
