import { Suspense, lazy, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useSearchParams,
} from "react-router-dom";
import { AuthProvider } from "./features/auth/AuthContext";
import { useAuth } from "./features/auth/useAuth";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Layout } from "./components/Layout";
import { Spinner } from "./components/Spinner";

// Lazy-load all pages for performance
const LoginPage = lazy(() =>
  import("./pages/LoginPage").then((m) => ({ default: m.LoginPage })),
);
const DashboardPage = lazy(() =>
  import("./pages/DashboardPage").then((m) => ({ default: m.DashboardPage })),
);
const PlannerPage = lazy(() =>
  import("./pages/PlannerPage").then((m) => ({ default: m.PlannerPage })),
);
const AvailabilityPage = lazy(() =>
  import("./pages/AvailabilityPage").then((m) => ({
    default: m.AvailabilityPage,
  })),
);
const LeavePage = lazy(() =>
  import("./pages/LeavePage").then((m) => ({ default: m.LeavePage })),
);
const StaffPage = lazy(() =>
  import("./pages/StaffPage").then((m) => ({ default: m.StaffPage })),
);
const UnfilledShiftsPage = lazy(() =>
  import("./pages/UnfilledShiftsPage").then((m) => ({
    default: m.UnfilledShiftsPage,
  })),
);
const SettingsPage = lazy(() =>
  import("./pages/SettingsPage").then((m) => ({ default: m.SettingsPage })),
);
const PrintPage = lazy(() =>
  import("./pages/PrintPage").then((m) => ({ default: m.PrintPage })),
);

// Handles the OAuth redirect — extracts token from URL, stores it, redirects
function AuthCallback() {
  const [params] = useSearchParams();
  const { login } = useAuth();

  useEffect(() => {
    const token = params.get("token");
    if (token) {
      login(token).then(() => {
        window.location.replace("/dashboard");
      });
    } else {
      window.location.replace("/login");
    }
  }, [params, login]);

  return (
    <div className="flex h-screen items-center justify-center">
      <Spinner size="lg" />
    </div>
  );
}

// Loading fallback used by Suspense
function PageLoader() {
  return (
    <div className="flex h-screen items-center justify-center bg-brand-bg">
      <Spinner size="lg" />
    </div>
  );
}

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/auth/callback" element={<AuthCallback />} />

        {/* Protected — wrapped in sidebar Layout */}
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/planner" element={<PlannerPage />} />
          <Route path="/availability" element={<AvailabilityPage />} />
          <Route path="/leave" element={<LeavePage />} />
          <Route
            path="/staff"
            element={
              <ProtectedRoute adminOnly>
                <StaffPage />
              </ProtectedRoute>
            }
          />
          <Route path="/unfilled" element={<UnfilledShiftsPage />} />
          <Route
            path="/settings"
            element={
              <ProtectedRoute adminOnly>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Print — no sidebar */}
        <Route
          path="/print"
          element={
            <ProtectedRoute>
              <PrintPage />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
