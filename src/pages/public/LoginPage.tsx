import React, { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  ShieldCheck,
  X,
} from "lucide-react";
import { useCivitas } from "../../context/CivitasContext";
import { HERO_IMAGE } from "../../data/seedData";
import { ResilientImage } from "../../components/ResilientImage";

export function LoginPage({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const { loginAs, pushToast } = useCivitas();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");

  const performLogin = (targetEmail: string, targetPass: string) => {
    setError(null);
    if (!targetEmail.includes("@") || targetPass.length < 6) {
      setError("Email tidak valid atau password kurang dari 6 karakter.");
      return;
    }

    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      if (targetEmail.toLowerCase().includes("admin")) {
        loginAs(targetEmail, "ADMIN");
        pushToast({
          title: "Login berhasil sebagai Admin",
          description: targetEmail,
          variant: "success",
        });
        onNavigate("/admin");
      } else {
        loginAs(targetEmail, "OFFICER");
        pushToast({
          title: "Login berhasil sebagai Officer",
          description: targetEmail,
          variant: "success",
        });
        onNavigate("/officer");
      }
    }, 450);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <button
        type="button"
        onClick={() => onNavigate("/")}
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#293A80] hover:underline cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Kembali ke Beranda
      </button>

      <div className="grid overflow-hidden rounded-2xl border border-[#DCE3F1] bg-white lg:grid-cols-12">
        {/* Left Institutional Column */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-[#010038] p-10 text-white lg:col-span-5 lg:flex">
          <div className="absolute inset-0">
            <ResilientImage
              src={HERO_IMAGE}
              alt="Gedung pelayanan publik CIVITAS"
              className="h-full w-full object-cover opacity-25"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#010038]/92 via-[#010038]/85 to-[#293A80]/92"
            />
          </div>

          <div className="relative space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#F39422]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Akses Resmi Staf CIVITAS</span>
            </div>
            <h1 className="font-display text-3xl font-bold leading-tight text-white">
              Portal Kerja Petugas &amp; Admin
            </h1>
            <p className="text-sm leading-relaxed text-[#C6D4F0]">
              Kelola laporan warga, jaga ketepatan SLA, dan verifikasi rantai
              Audit Trail SHA-256.
            </p>
          </div>

          <ul className="relative space-y-3 border-t border-white/15 pt-6 text-xs text-[#D8E2F6]">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F39422]" />
              <span>Seluruh aksi disegel otomatis dalam Audit Trail SHA-256</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F39422]" />
              <span>Catatan internal terpisah dari halaman pelacakan publik</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F39422]" />
              <span>Warga dapat melapor tanpa perlu membuat akun</span>
            </li>
          </ul>
        </div>

        {/* Right Form Column */}
        <div className="p-7 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="mx-auto max-w-md space-y-6">
            <div>
              <p className="text-xs font-semibold text-[#537EC5]">Masuk Portal</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#010038]">
                Login Petugas &amp; Admin
              </h2>
              <p className="mt-1 text-sm text-[#4C5775]">
                Masuk dengan akun instansi atau gunakan tombol demo cepat di bawah.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-xl border border-[#B42318]/30 bg-[#FEF3F2] px-4 py-3 text-xs font-medium text-[#B42318]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                performLogin(email, password);
              }}
              className="space-y-4"
            >
              <div>
                <label htmlFor="l-email" className="block text-sm font-semibold text-[#010038]">
                  Email
                </label>
                <input
                  id="l-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="petugas@civitas.go.id"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3.5 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="l-pass" className="block text-sm font-semibold text-[#010038]">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="l-pass"
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] pl-3.5 pr-11 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label="Toggle password"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-[#4C5775] hover:text-[#010038] cursor-pointer"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 text-[#4C5775] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 accent-[#293A80]"
                  />
                  Ingat saya
                </label>
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="font-semibold text-[#293A80] hover:underline cursor-pointer"
                >
                  Lupa password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#293A80] text-sm font-semibold text-white hover:bg-[#010038] disabled:opacity-70 cursor-pointer"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
                Masuk
              </button>
            </form>

            <div className="border-t border-[#EDF1F8] pt-5 space-y-3">
              <p className="text-xs font-semibold text-[#4C5775]">
                Akun Demo Cepat (Klik untuk langsung masuk):
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => performLogin("rizky.dishub@civitas.go.id", "demo1234")}
                  className="flex flex-col items-start rounded-xl border border-[#DCE3F1] bg-[#F6F8FC] px-4 py-3 text-left hover:border-[#537EC5] hover:bg-white cursor-pointer"
                >
                  <span className="text-xs font-bold text-[#010038]">Demo Officer</span>
                  <span className="mt-0.5 font-mono text-[11px] text-[#537EC5]">
                    Rizky • Dishub
                  </span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => performLogin("nadia.admin@civitas.go.id", "demo1234")}
                  className="flex flex-col items-start rounded-xl border border-[#DCE3F1] bg-[#F6F8FC] px-4 py-3 text-left hover:border-[#537EC5] hover:bg-white cursor-pointer"
                >
                  <span className="text-xs font-bold text-[#010038]">Demo Admin</span>
                  <span className="mt-0.5 font-mono text-[11px] text-[#F39422]">
                    Nadia • Admin
                  </span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-[#F6F8FC] px-4 py-3 text-xs text-[#4C5775]">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-[#537EC5]" />
                Melapor sebagai warga?
              </span>
              <button
                type="button"
                onClick={() => onNavigate("/report")}
                className="font-semibold text-[#293A80] hover:underline cursor-pointer"
              >
                Lapor Tanpa Login →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#010038]/55 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#DCE3F1] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-[#010038]">
                  Reset Password (Simulasi)
                </h3>
                <p className="mt-1 text-xs text-[#4C5775]">
                  Masukkan email instansi untuk menerima tautan reset password.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="rounded p-1 text-[#7A86A3] hover:bg-[#F6F8FC] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <input
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="nama@civitas.go.id"
              className="h-11 w-full rounded-lg border border-[#DCE3F1] bg-[#F6F8FC] px-3.5 text-sm text-[#010038] focus:border-[#537EC5] focus:bg-white focus:outline-none"
            />

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="min-h-[40px] rounded-lg border border-[#DCE3F1] px-4 py-2 text-xs font-semibold text-[#010038] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setForgotOpen(false);
                  pushToast({
                    title: "Tautan reset dikirim (Simulasi)",
                    description: resetEmail || "Email instansi",
                    variant: "success",
                  });
                  setResetEmail("");
                }}
                className="min-h-[40px] rounded-lg bg-[#293A80] px-4 py-2 text-xs font-semibold text-white hover:bg-[#010038] cursor-pointer"
              >
                Kirim Tautan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
