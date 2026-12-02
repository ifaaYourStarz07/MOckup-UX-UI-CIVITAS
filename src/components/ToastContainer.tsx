import { CheckCircle2, Info, AlertCircle, X } from "lucide-react";
import { useCivitas } from "../context/CivitasContext";

export function ToastContainer() {
  const { toasts, dismissToast } = useCivitas();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const isError = toast.variant === "error";
        const isSuccess = toast.variant === "success";
        const Icon = isError
          ? AlertCircle
          : isSuccess
            ? CheckCircle2
            : Info;

        return (
          <div
            key={toast.id}
            role="status"
            className="flex items-start gap-3 rounded-xl border border-[#DCE3F1] bg-white p-4 shadow-lg text-[#010038]"
          >
            <Icon
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                isError
                  ? "text-[#B42318]"
                  : isSuccess
                    ? "text-[#157A4B]"
                    : "text-[#537EC5]"
              }`}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#010038]">
                {toast.title}
              </p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#4C5775]">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Tutup notifikasi"
              className="rounded p-1 text-[#7A86A3] hover:bg-[#F6F8FC] hover:text-[#010038] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
