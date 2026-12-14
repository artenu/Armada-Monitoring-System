import { lazy, Suspense } from "react";
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import { AppLayout } from "@/components/shared/AppLayout";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { RouteErrorFallback } from "@/components/shared/RouteErrorFallback";

// Route-based Code Splitting (Lazy Loading)
const LoginPage = lazy(() =>
  import("@/pages/LoginPage").then((m) => ({ default: m.LoginPage })),
);
const DashboardPage = lazy(() =>
  import("@/pages/Dashboard").then((m) => ({ default: m.DashboardPage })),
);
const JobsPage = lazy(() =>
  import("@/pages/JobsPage").then((m) => ({ default: m.JobsPage })),
);
const EditJobPage = lazy(() =>
  import("@/pages/EditJobPage").then((m) => ({ default: m.EditJobPage })),
);
const OperationalPage = lazy(() =>
  import("@/pages/OperationalPage").then((m) => ({
    default: m.OperationalPage,
  })),
);
const LocationTrackingPage = lazy(() =>
  import("@/pages/LocationTrackingPage").then((m) => ({
    default: m.LocationTrackingPage,
  })),
);
const UsersPage = lazy(() =>
  import("@/pages/UsersPage").then((m) => ({ default: m.UsersPage })),
);
const MasterDataPage = lazy(() =>
  import("@/pages/MasterDataPage").then((m) => ({ default: m.MasterDataPage })),
);
const AnalyticsPage = lazy(() =>
  import("@/pages/AnalyticsPage").then((m) => ({ default: m.AnalyticsPage })),
);
const BillingPage = lazy(() =>
  import("@/pages/BillingPage").then((m) => ({ default: m.BillingPage })),
);

// Loading Fallback saat halaman di-download oleh browser
const PageLoader = () => (
  <div className="w-full h-96 flex flex-col items-center justify-center gap-3">
    <div className="w-8 h-8 border-3 border-red-600 border-t-transparent rounded-full animate-spin" />
    <span className="text-xs text-slate-400 font-medium">
      Memuat halaman...
    </span>
  </div>
);

const router = createBrowserRouter([
  {
    path: "/login",
    errorElement: <RouteErrorFallback />,
    element: (
      <Suspense fallback={<PageLoader />}>
        <LoginPage />
      </Suspense>
    ),
  },
  {
    path: "/",
    errorElement: <RouteErrorFallback />,
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        errorElement: <RouteErrorFallback />,
        children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: "dashboard",
        element: (
          <Suspense fallback={<PageLoader />}>
            <DashboardPage />
          </Suspense>
        ),
      },
      {
        path: "jobs",
        element: (
          <ProtectedRoute
            allowedRoles={["admin", "direktur", "sales_ops", "sales", "operasional"]}>
            <Suspense fallback={<PageLoader />}>
              <JobsPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "jobs/:id/edit",
        element: (
          // Operasional butuh akses baca detail order ("Lihat Berkas & Detail" di Job Operational).
          // Form tetap terkunci (read-only) untuk order yang sudah bukan Draft Sales.
          <ProtectedRoute
            allowedRoles={["admin", "direktur", "sales", "operasional", "sales_ops"]}>
            <Suspense fallback={<PageLoader />}>
              <EditJobPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "operational",
        element: (
          <ProtectedRoute allowedRoles={["admin", "direktur", "operasional", "sales_ops"]}>
            <Suspense fallback={<PageLoader />}>
              <OperationalPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "tracking-lokasi",
        element: (
          <ProtectedRoute
            allowedRoles={["admin", "direktur", "operasional", "sales_ops", "sales"]}>
            <Suspense fallback={<PageLoader />}>
              <LocationTrackingPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "billing",
        element: (
          <ProtectedRoute allowedRoles={["admin", "direktur", "finance"]}>
            <Suspense fallback={<PageLoader />}>
              <BillingPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "analytics",
        element: (
          <ProtectedRoute allowedRoles={["admin", "direktur", "finance"]}>
            <Suspense fallback={<PageLoader />}>
              <AnalyticsPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "users",
        element: (
          <ProtectedRoute allowedRoles={["admin", "direktur"]}>
            <Suspense fallback={<PageLoader />}>
              <UsersPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "master-data",
        element: (
          <ProtectedRoute allowedRoles={["admin", "direktur"]}>
            <Suspense fallback={<PageLoader />}>
              <MasterDataPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "master-data/:resource",
        element: (
          <ProtectedRoute allowedRoles={["admin", "direktur"]}>
            <Suspense fallback={<PageLoader />}>
              <MasterDataPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/dashboard" replace />,
  },
]);

export const AppRouter = () => {
  return <RouterProvider router={router} />;
};
