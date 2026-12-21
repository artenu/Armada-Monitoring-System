import { Navigate, useNavigate } from "react-router-dom";
import { useAuthStore, type User } from "@/types/stores/auth-store";
import { ShieldAlert, ArrowLeft } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: User["role"][];
}

export const ProtectedRoute = ({
  children,
  allowedRoles,
}: ProtectedRouteProps) => {
  const { isAuthenticated, isAuthInitialized, user } = useAuthStore();
  const navigate = useNavigate();

  // 0. Tunggu pemulihan sesi awal (/auth/refresh) selesai sebelum redirect ke /login
  if (!isAuthInitialized) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center gap-3 bg-slate-50">
        <div className="w-8 h-8 border-3 border-red-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-slate-500 font-medium">
          Memulihkan sesi...
        </span>
      </div>
    );
  }

  // 1. Cek Autentikasi (Wajib Login)
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // 2. Cek Otorisasi (Hak Akses Peran). Admin & Direktur selalu diizinkan, sama seperti backend.
  const hasFullAccess = user.role === "admin" || user.role === "direktur";
  if (
    !hasFullAccess &&
    allowedRoles &&
    allowedRoles.length > 0 &&
    !allowedRoles.includes(user.role)
  ) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="bg-white max-w-md w-full p-8 rounded-3xl border border-slate-200/90 shadow-xl text-center space-y-4">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto border border-red-100 shadow-xs">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-red-600 uppercase tracking-wider bg-red-50 px-2.5 py-1 rounded-full border border-red-200">
              403 • Akses Terbatas
            </span>
            <h2 className="text-xl font-black text-slate-900 mt-3 tracking-tight">
              Akses Halaman Ditolak
            </h2>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Akun Anda login sebagai{" "}
              <strong className="text-slate-800 font-semibold uppercase">
                {user.role}
              </strong>
              . Halaman ini memerlukan hak akses khusus (
              <span className="font-semibold text-slate-700">
                {allowedRoles.join(", ")}
              </span>
              ).
            </p>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer">
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Dashboard</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
