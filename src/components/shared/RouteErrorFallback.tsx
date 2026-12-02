import {
  isRouteErrorResponse,
  useNavigate,
  useRouteError,
} from "react-router-dom";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui";

export const RouteErrorFallback = () => {
  const error = useRouteError();
  const navigate = useNavigate();

  let title = "Terjadi Gangguan pada Halaman";
  let description =
    "Aplikasi mengalami kendala tak terduga saat memuat halaman ini. Silakan muat ulang atau kembali ke Dashboard.";
  let technicalDetail = "";

  if (isRouteErrorResponse(error)) {
    title =
      error.status === 404
        ? "Halaman Tidak Ditemukan (404)"
        : `Kesalahan ${error.status}`;
    description = error.statusText || description;
  } else if (error instanceof Error) {
    technicalDetail = error.message;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl shadow-xl p-6 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-100 text-red-600 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div className="space-y-1.5">
          <h1 className="text-lg font-extrabold text-slate-900">{title}</h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {description}
          </p>
        </div>

        {technicalDetail && (
          <details className="text-left bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] text-slate-500">
            <summary className="cursor-pointer font-semibold text-slate-700 select-none">
              Detail Teknis
            </summary>
            <p className="mt-1.5 font-mono break-all text-red-600">
              {technicalDetail}
            </p>
          </details>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <Button
            variant="outline"
            leftIcon={Home}
            onClick={() => navigate("/dashboard", { replace: true })}>
            Ke Dashboard
          </Button>
          <Button
            variant="primary"
            leftIcon={RefreshCw}
            onClick={() => window.location.reload()}>
            Muat Ulang Halaman
          </Button>
        </div>
      </div>
    </div>
  );
};
