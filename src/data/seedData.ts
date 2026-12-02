import { Agency, AuditEvent, Ticket } from "../types/civitas";
import { sealAuditEvent } from "../lib/sla";

export const HERO_IMAGE = "/src/assets/images/hero_civic_architecture_1796023871300.jpg";
export const ROAD_REPAIR_IMAGE = "/src/assets/images/civic_road_repair_1796023872719.jpg";
export const STREETLIGHT_IMAGE = "/src/assets/images/civic_streetlight_pju_1796023872353.jpg";
export const WASTE_CLEANUP_IMAGE = "/src/assets/images/civic_waste_cleanup_1796023873520.jpg";

export const SEED_AGENCIES: Agency[] = [
  {
    id: "pupr",
    code: "PUPR",
    name: "Dinas Pekerjaan Umum & Penataan Ruang",
    shortName: "Dinas PUPR",
    description: "Jalan berlubang, trotoar, jembatan, dan drainase kota.",
    keywords: [
      "jalan",
      "lubang",
      "berlubang",
      "aspal",
      "trotoar",
      "drainase",
      "gorong",
      "selokan",
      "jembatan",
      "ambles",
      "amblas",
      "banjir",
    ],
    defaultSlaHours: 48,
    isActive: true,
  },
  {
    id: "dishub",
    code: "DISHUB",
    name: "Dinas Perhubungan",
    shortName: "Dinas Perhubungan",
    description: "Penerangan jalan umum (PJU), lampu lalu lintas, dan rambu.",
    keywords: [
      "lampu",
      "pju",
      "kabel",
      "rambu",
      "traffic",
      "parkir",
      "macet",
      "marka",
      "halte",
      "gelap",
    ],
    defaultSlaHours: 36,
    isActive: true,
  },
  {
    id: "dlh",
    code: "DLH",
    name: "Dinas Lingkungan Hidup",
    shortName: "Dinas Lingkungan Hidup",
    description: "Pengangkutan sampah, TPS, pohon tumbang, dan kebersihan taman.",
    keywords: [
      "sampah",
      "tps",
      "bau",
      "limbah",
      "pohon",
      "tumbang",
      "taman",
      "polusi",
      "kebersihan",
      "menumpuk",
    ],
    defaultSlaHours: 24,
    isActive: true,
  },
  {
    id: "pdam",
    code: "PDAM",
    name: "PDAM Tirta Praja",
    shortName: "PDAM Tirta Praja",
    description: "Kebocoran pipa utama dan gangguan aliran air bersih.",
    keywords: [
      "air",
      "pipa",
      "pdam",
      "bocor",
      "kebocoran",
      "keruh",
      "mati air",
      "meteran",
      "tidak mengalir",
    ],
    defaultSlaHours: 24,
    isActive: true,
  },
  {
    id: "dinkes",
    code: "DINKES",
    name: "Dinas Kesehatan & Layanan Sosial",
    shortName: "Dinas Kesehatan",
    description: "Puskesmas, fogging DBD, sanitasi, dan bantuan sosial warga.",
    keywords: [
      "puskesmas",
      "fogging",
      "dbd",
      "nyamuk",
      "obat",
      "kesehatan",
      "sosial",
      "bantuan",
      "ambulans",
    ],
    defaultSlaHours: 36,
    isActive: true,
  },
  {
    id: "satpolpp",
    code: "SATPOLPP",
    name: "Satuan Polisi Pamong Praja",
    shortName: "Satpol PP",
    description: "Penertiban gangguan ketertiban umum dan fasilitas publik.",
    keywords: [
      "ketertiban",
      "bising",
      "spanduk",
      "liar",
      "gangguan",
      "penertiban",
      "satpol",
    ],
    defaultSlaHours: 36,
    isActive: true,
  },
];

function buildChainedEvents(
  ticketCode: string,
  rawEvents: Array<Omit<AuditEvent, "hash" | "previousHash">>,
): AuditEvent[] {
  const result: AuditEvent[] = [];
  let prevHash = "GENESIS-CIVITAS-2026";
  for (const raw of rawEvents) {
    const sealed = sealAuditEvent(ticketCode, {
      ...raw,
      previousHash: prevHash,
    });
    result.push(sealed);
    prevHash = sealed.hash;
  }
  return result;
}

export function createSeedTickets(): Ticket[] {
  const now = Date.now();
  const hoursAgo = (h: number) => new Date(now - h * 3600_000).toISOString();
  const hoursFrom = (baseIso: string, h: number) =>
    new Date(new Date(baseIso).getTime() + h * 3600_000).toISOString();

  const t1Created = hoursAgo(62);
  const t2Created = hoursAgo(26);
  const t3Created = hoursAgo(50);
  const t4Created = hoursAgo(30);
  const t5Created = hoursAgo(12);
  const t6Created = hoursAgo(54);
  const t7Created = hoursAgo(6);
  const t8Created = hoursAgo(80);

  return [
    {
      id: "ticket-1",
      code: "CIV-2026-001",
      title: "Perbaikan jalan berlubang dan penutup saluran Jl. Diponegoro",
      description:
        "Terdapat lubang sedalam 15 cm di jalur kiri dekat halte dan penutup saluran air yang pecah sehingga membahayakan pengendara motor saat hujan.",
      category: "Jalan & Infrastruktur",
      location: "Jl. Diponegoro No. 48, depan Halte Taman Suropati",
      district: "Kec. Menteng",
      kelurahan: "Menteng",
      rtRw: "02/05",
      agencyId: "pupr",
      priority: "HIGH",
      status: "COMPLETED",
      isAnonymous: false,
      reporterName: "Raka Pratama",
      reporterContact: "raka.pratama@example.id",
      createdAt: t1Created,
      slaHours: 48,
      slaDeadline: hoursFrom(t1Created, 48),
      completedAt: hoursFrom(t1Created, 36),
      transferCount: 0,
      supportCount: 14,
      evidenceImage: ROAD_REPAIR_IMAGE,
      evidenceCaption: "Dokumentasi pengaspalan dan pemasangan beton saluran baru oleh tim PUPR.",
      resolutionImage: ROAD_REPAIR_IMAGE,
      resolutionNote:
        "Lubang jalan telah ditambal hotmix dan penutup beton saluran diganti baru. Arus lalu lintas kembali normal.",
      triageRuleSummary:
        'Kata kunci "jalan", "berlubang", "saluran" → Dinas PUPR (Prioritas Tinggi, SLA 48 jam).',
      auditTrail: buildChainedEvents("CIV-2026-001", [
        {
          id: "ev-101",
          timestamp: t1Created,
          actorLabel: "Sistem Smart Triage",
          action: "CREATED",
          publicSummary:
            "Laporan masuk dan ditetapkan ke Dinas Pekerjaan Umum & Penataan Ruang (Target SLA 48 jam).",
        },
        {
          id: "ev-102",
          timestamp: hoursFrom(t1Created, 2),
          actorLabel: "Petugas Dinas PUPR",
          action: "ACCEPTED",
          publicSummary:
            "Laporan diverifikasi oleh koordinator wilayah Menteng dan dijadwalkan survei tim jalan.",
          internalNote: "Koordinasi stok aspal hotmix gudang Cempaka Putih.",
        },
        {
          id: "ev-103",
          timestamp: hoursFrom(t1Created, 14),
          actorLabel: "Tim Lapangan PUPR Unit 04",
          action: "IN_PROGRESS",
          publicSummary:
            "Tim konstruksi tiba di lokasi, memasang rambu pengaman dan membongkar beton saluran rusak.",
        },
        {
          id: "ev-104",
          timestamp: hoursFrom(t1Created, 36),
          actorLabel: "Petugas Dinas PUPR",
          action: "COMPLETED",
          publicSummary:
            "Pekerjaan pengaspalan ulang dan pemasangan penutup saluran selesai dengan dokumentasi bukti.",
        },
      ]),
    },
    {
      id: "ticket-2",
      code: "CIV-2026-002",
      title: "Empat titik lampu jalan mati dan kabel kendur di Jl. Senopati",
      description:
        "Sejak tiga malam terakhir empat tiang lampu penerangan jalan umum padam total sepanjang 180 meter disertai kabel kendur sehingga area penyeberangan sangat gelap.",
      category: "Lalu Lintas & Penerangan",
      location: "Jl. Senopati segmen Simpang Gunawarman",
      district: "Kec. Kebayoran Baru",
      kelurahan: "Senayan",
      rtRw: "04/02",
      agencyId: "dishub",
      priority: "HIGH",
      status: "IN_PROGRESS",
      isAnonymous: true,
      createdAt: t2Created,
      slaHours: 36,
      slaDeadline: hoursFrom(t2Created, 36),
      transferCount: 1,
      supportCount: 23,
      evidenceImage: STREETLIGHT_IMAGE,
      evidenceCaption: "Pengujian jalur penerangan LED pada segmen koridor Senopati.",
      triageRuleSummary:
        "Dialihkan dari Dinas PUPR ke Dinas Perhubungan sesuai kewenangan jaringan PJU (SLA awal tetap dipertahankan).",
      auditTrail: buildChainedEvents("CIV-2026-002", [
        {
          id: "ev-201",
          timestamp: t2Created,
          actorLabel: "Sistem Smart Triage",
          action: "CREATED",
          publicSummary:
            "Laporan anonim tercatat pada pukul awal dan diarahkan ke antrean verifikasi infrastruktur (SLA 36 jam).",
        },
        {
          id: "ev-202",
          timestamp: hoursFrom(t2Created, 3),
          actorLabel: "Petugas Dinas PUPR",
          action: "TRANSFERRED",
          publicSummary:
            "Dialihkan ke Dinas Perhubungan. Alasan: Panel jaringan PJU berada di bawah kewenangan Bidang Penerangan Dishub. Tenggat SLA tidak di-reset.",
          internalNote: "Foto panel KWH milik Dishub terkonfirmasi pada survei cepat.",
        },
        {
          id: "ev-203",
          timestamp: hoursFrom(t2Created, 6),
          actorLabel: "Petugas Dinas Perhubungan",
          action: "ACCEPTED",
          publicSummary:
            "Dinas Perhubungan menerima pengalihan dan menerbitkan surat tugas tim teknisi kelistrikan PJU.",
        },
        {
          id: "ev-204",
          timestamp: hoursFrom(t2Created, 18),
          actorLabel: "Teknisi PJU Dishub",
          action: "IN_PROGRESS",
          publicSummary:
            "Ditemukan gangguan MCB pada panel utama; penggantian relay dan uji nyala sedang berlangsung.",
        },
      ]),
    },
    {
      id: "ticket-3",
      code: "CIV-2026-003",
      title: "Penumpukan sampah meluber di TPS Taman Tebet Timur",
      description:
        "Sampah rumah tangga belum terangkut sejak kemarin pagi sehingga menutup sebagian jalur pejalan kaki di samping taman bermain warga.",
      category: "Lingkungan & Kebersihan",
      location: "TPS Jl. Tebet Timur Dalam Raya No. 12",
      district: "Kec. Tebet",
      kelurahan: "Tebet Timur",
      rtRw: "06/03",
      agencyId: "dlh",
      priority: "HIGH",
      status: "COMPLETED",
      isAnonymous: false,
      reporterName: "Nadia Kusuma",
      reporterContact: "nadia.k@example.id",
      createdAt: t3Created,
      slaHours: 24,
      slaDeadline: hoursFrom(t3Created, 24),
      completedAt: hoursFrom(t3Created, 15),
      transferCount: 0,
      supportCount: 19,
      evidenceImage: WASTE_CLEANUP_IMAGE,
      evidenceCaption: "Kondisi taman dan TPS setelah pengangkutan armada DLH dan pembersihan.",
      resolutionImage: WASTE_CLEANUP_IMAGE,
      resolutionNote:
        "Seluruh timbunan sampah diangkut menggunakan 2 unit truk kompaktor dan area trotoar disemprot disinfektan.",
      triageRuleSummary:
        'Kata kunci "sampah", "tps", "menumpuk" → Dinas Lingkungan Hidup (SLA 24 jam).',
      auditTrail: buildChainedEvents("CIV-2026-003", [
        {
          id: "ev-301",
          timestamp: t3Created,
          actorLabel: "Sistem Smart Triage",
          action: "CREATED",
          publicSummary:
            "Laporan kebersihan diterima dan diteruskan ke Dinas Lingkungan Hidup (SLA 24 jam).",
        },
        {
          id: "ev-302",
          timestamp: hoursFrom(t3Created, 2),
          actorLabel: "Petugas Dinas Lingkungan Hidup",
          action: "ACCEPTED",
          publicSummary:
            "Permintaan pengangkutan tambahan disetujui untuk armada pagi sektor Tebet.",
        },
        {
          id: "ev-303",
          timestamp: hoursFrom(t3Created, 15),
          actorLabel: "Tim Kebersihan DLH",
          action: "COMPLETED",
          publicSummary:
            "Pengangkutan selesai dan area TPS kembali bersih dengan bukti foto lapangan.",
        },
      ]),
    },
    {
      id: "ticket-4",
      code: "CIV-2026-004",
      title: "Kebocoran pipa distribusi air bersih di simpang Jl. KH Mas Mansyur",
      description:
        "Air bersih menyembur dari sambungan pipa bawah trotoar sejak dini hari dan membuat tekanan air warga sekitar melemah.",
      category: "Jalan & Infrastruktur",
      location: "Simpang Jl. KH Mas Mansyur & Jl. Karet Tengsin",
      district: "Kec. Tanah Abang",
      kelurahan: "Karet Tengsin",
      rtRw: "01/04",
      agencyId: "pdam",
      priority: "URGENT",
      status: "IN_PROGRESS",
      isAnonymous: false,
      reporterName: "Budi Santoso",
      reporterContact: "budi.santoso@example.id",
      createdAt: t4Created,
      slaHours: 24,
      slaDeadline: hoursFrom(t4Created, 24),
      transferCount: 0,
      supportCount: 11,
      triageRuleSummary:
        'Kata kunci "kebocoran", "pipa", "air" → PDAM Tirta Praja (Prioritas Darurat, SLA 24 jam).',
      auditTrail: buildChainedEvents("CIV-2026-004", [
        {
          id: "ev-401",
          timestamp: t4Created,
          actorLabel: "Sistem Smart Triage",
          action: "CREATED",
          publicSummary:
            "Laporan prioritas darurat diteruskan ke PDAM Tirta Praja (Target SLA 24 jam).",
        },
        {
          id: "ev-402",
          timestamp: hoursFrom(t4Created, 3),
          actorLabel: "Petugas PDAM Tirta Praja",
          action: "ACCEPTED",
          publicSummary:
            "Katup sektor dikurangi tekanannya dan tim galian kebocoran dikerahkan.",
        },
        {
          id: "ev-403",
          timestamp: hoursFrom(t4Created, 16),
          actorLabel: "Tim Teknis PDAM",
          action: "IN_PROGRESS",
          publicSummary:
            "Penggantian clamp pipa berdiameter 200mm sedang dilakukan; pengawasan eskalasi SLA aktif.",
          internalNote: "Menunggu pengiriman suku cadang gasket khusus dari depo barat.",
        },
      ]),
    },
    {
      id: "ticket-5",
      code: "CIV-2026-005",
      title: "Permintaan fogging berkala pasca 3 kasus DBD di RW 05",
      description:
        "Warga melaporkan tiga kasus demam berdarah dalam seminggu terakhir di lingkungan padat RT 03 dan RT 04, mohon survei jentik dan fogging.",
      category: "Layanan Sosial",
      location: "Lingkungan RW 05, Kelurahan Utan Panjang",
      district: "Kec. Kemayoran",
      kelurahan: "Utan Panjang",
      rtRw: "03/05",
      agencyId: "dinkes",
      priority: "HIGH",
      status: "ACCEPTED",
      isAnonymous: true,
      createdAt: t5Created,
      slaHours: 36,
      slaDeadline: hoursFrom(t5Created, 36),
      transferCount: 0,
      supportCount: 9,
      triageRuleSummary:
        'Kata kunci "fogging", "dbd" → Dinas Kesehatan (Prioritas Tinggi, SLA 36 jam).',
      auditTrail: buildChainedEvents("CIV-2026-005", [
        {
          id: "ev-501",
          timestamp: t5Created,
          actorLabel: "Sistem Smart Triage",
          action: "CREATED",
          publicSummary:
            "Laporan anonim tercatat dan ditetapkan ke Dinas Kesehatan (SLA 36 jam).",
        },
        {
          id: "ev-502",
          timestamp: hoursFrom(t5Created, 4),
          actorLabel: "Petugas Dinas Kesehatan",
          action: "ACCEPTED",
          publicSummary:
            "Tim epidemiologi Puskesmas Kemayoran menjadwalkan penyelidikan jentik besok pukul 08.00 WIB.",
        },
      ]),
    },
    {
      id: "ticket-6",
      code: "CIV-2026-006",
      title: "Penertiban parkir liar dan bongkar muat di jalur sepeda",
      description:
        "Kendaraan niaga rutin berhenti di lajur khusus sepeda depan ruko setiap pukul 07.00–10.00 WIB sehingga memaksa pesepeda masuk ke jalur cepat.",
      category: "Ketertiban Umum",
      location: "Jl. Fatmawati Raya segmen Cipete Utara",
      district: "Kec. Cilandak",
      kelurahan: "Cipete Utara",
      rtRw: "05/07",
      agencyId: "satpolpp",
      priority: "MEDIUM",
      status: "COMPLETED",
      isAnonymous: true,
      createdAt: t6Created,
      slaHours: 36,
      slaDeadline: hoursFrom(t6Created, 36),
      completedAt: hoursFrom(t6Created, 30),
      transferCount: 1,
      supportCount: 16,
      resolutionNote:
        "Operasi gabungan Satpol PP dan Dishub telah menertibkan 7 kendaraan dan memasang cone pembatas jalur sepeda.",
      triageRuleSummary:
        'Kata kunci "penertiban", "parkir" → Dialihkan dari Dishub ke Satpol PP untuk operasi gabungan (SLA tetap 36 jam).',
      auditTrail: buildChainedEvents("CIV-2026-006", [
        {
          id: "ev-601",
          timestamp: t6Created,
          actorLabel: "Sistem Smart Triage",
          action: "CREATED",
          publicSummary:
            "Laporan tercatat dan ditetapkan awal ke Dinas Perhubungan (SLA 36 jam).",
        },
        {
          id: "ev-602",
          timestamp: hoursFrom(t6Created, 5),
          actorLabel: "Petugas Dinas Perhubungan",
          action: "TRANSFERRED",
          publicSummary:
            "Dialihkan ke Satpol PP. Alasan: Memerlukan penertiban penggunaan bahu jalan & lapak ruko oleh Satpol PP. SLA tidak di-reset.",
        },
        {
          id: "ev-603",
          timestamp: hoursFrom(t6Created, 12),
          actorLabel: "Petugas Satpol PP",
          action: "IN_PROGRESS",
          publicSummary:
            "Tim patroli wilayah Cilandak melakukan pendataan dan teguran tertulis di lokasi.",
        },
        {
          id: "ev-604",
          timestamp: hoursFrom(t6Created, 30),
          actorLabel: "Petugas Satpol PP",
          action: "COMPLETED",
          publicSummary:
            "Jalur sepeda kembali steril dan pengawasan jam sibuk pagi telah dijadwalkan rutin.",
        },
      ]),
    },
    {
      id: "ticket-7",
      code: "CIV-2026-007",
      title: "Saluran drainase tersumbat lumpur di Jl. HR Rasuna Said jalur lambat",
      description:
        "Mulut tali air tersumbat endapan lumpur dan daun kering sehingga setiap hujan deras muncul genangan setinggi 20 cm di jalur lambat.",
      category: "Jalan & Infrastruktur",
      location: "Jl. HR Rasuna Said dekat Halte Kuningan Madya",
      district: "Kec. Setiabudi",
      kelurahan: "Kuningan Timur",
      rtRw: "02/01",
      agencyId: "pupr",
      priority: "MEDIUM",
      status: "NEW",
      isAnonymous: false,
      reporterName: "Dimas Wijaya",
      reporterContact: "dimas.w@example.id",
      createdAt: t7Created,
      slaHours: 48,
      slaDeadline: hoursFrom(t7Created, 48),
      transferCount: 0,
      supportCount: 7,
      triageRuleSummary:
        'Kata kunci "drainase", "tersumbat" → Dinas PUPR (Prioritas Sedang, SLA 48 jam).',
      auditTrail: buildChainedEvents("CIV-2026-007", [
        {
          id: "ev-701",
          timestamp: t7Created,
          actorLabel: "Sistem Smart Triage",
          action: "CREATED",
          publicSummary:
            "Laporan masuk dan ditetapkan otomatis ke Dinas Pekerjaan Umum & Penataan Ruang (SLA 48 jam).",
        },
      ]),
    },
    {
      id: "ticket-8",
      code: "CIV-2026-008",
      title: "Lampu lalu lintas berkedip rusak di perempatan Cikini",
      description:
        "Lampu pengatur arah utara mengalami kedipan kuning terus-menerus pada sore hari sehingga menyebabkan antrean panjang.",
      category: "Lalu Lintas & Penerangan",
      location: "Simpang Jl. Cikini Raya & Jl. Raden Saleh",
      district: "Kec. Menteng",
      kelurahan: "Cikini",
      rtRw: "08/02",
      agencyId: "dishub",
      priority: "HIGH",
      status: "COMPLETED",
      isAnonymous: false,
      reporterName: "Siti Rahma",
      reporterContact: "siti.rahma@example.id",
      createdAt: t8Created,
      slaHours: 24,
      slaDeadline: hoursFrom(t8Created, 24),
      completedAt: hoursFrom(t8Created, 29),
      transferCount: 0,
      supportCount: 12,
      resolutionNote:
        "Modul kontroler lampu lalu lintas diganti baru dan sinkronisasi fase kembali normal.",
      triageRuleSummary:
        'Kata kunci "lampu", "lalu lintas" → Dinas Perhubungan (Prioritas Tinggi, SLA 24 jam).',
      auditTrail: buildChainedEvents("CIV-2026-008", [
        {
          id: "ev-801",
          timestamp: t8Created,
          actorLabel: "Sistem Smart Triage",
          action: "CREATED",
          publicSummary:
            "Laporan diterima dan ditetapkan ke Dinas Perhubungan (Target SLA 24 jam).",
        },
        {
          id: "ev-802",
          timestamp: hoursFrom(t8Created, 3),
          actorLabel: "Petugas Dinas Perhubungan",
          action: "ACCEPTED",
          publicSummary:
            "Unit ATCS memverifikasi malfungsi kontroler di Simpang Cikini.",
        },
        {
          id: "ev-803",
          timestamp: hoursFrom(t8Created, 29),
          actorLabel: "Petugas Dinas Perhubungan",
          action: "COMPLETED",
          publicSummary:
            "Modul kontroler selesai diganti dan lampu berfungsi normal (tercatat melewati target SLA 5 jam).",
        },
      ]),
    },
  ];
}
