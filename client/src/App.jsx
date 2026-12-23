import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import { ProtectedRoute, PublicOnly } from "./components/RouteGuards";
import { LogoutProvider } from "./context/LogoutContext";
import Auth from "./pages/Auth";
import Home from "./pages/Home";

// Loaded only when the user opens them
const Statement = lazy(() => import("./pages/Statement"));
const AddTransaction = lazy(() => import("./pages/AddTransaction"));
const Budget = lazy(() => import("./pages/Budget"));
const BudgetPlan = lazy(() => import("./pages/BudgetPlan"));
const Bills = lazy(() => import("./pages/Bills"));
const Goals = lazy(() => import("./pages/Goals"));
const Wealth = lazy(() => import("./pages/Wealth"));
const Profile = lazy(() => import("./pages/Profile"));
const MyAccount = lazy(() => import("./pages/MyAccount"));
const Security = lazy(() => import("./pages/Security"));
const ChangePassword = lazy(() => import("./pages/ChangePassword"));
const Preferences = lazy(() => import("./pages/Preferences"));
const Legal = lazy(() => import("./pages/Legal"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Investments = lazy(() => import("./pages/Investments"));
const Insights = lazy(() => import("./pages/Insights"));
const Categories = lazy(() => import("./pages/Categories"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));

const Loading = () => (
  <div className="flex min-h-dvh w-full items-center justify-center bg-surface">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-700 border-t-transparent" />
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <LogoutProvider>
        <div className="app-frame mx-auto flex min-h-dvh w-full max-w-[430px] flex-1 flex-col overflow-x-clip bg-surface">
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route element={<PublicOnly />}>
                <Route path="/welcome" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Auth mode="login" />} />
                <Route path="/register" element={<Auth mode="register" />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
              </Route>

              <Route element={<ProtectedRoute />}>
                <Route element={<Layout />}>
                  <Route index element={<Home />} />
                  <Route path="statement" element={<Statement />} />
                  <Route path="transactions" element={<Navigate to="/statement" replace />} />
                  <Route path="transactions/add" element={<AddTransaction />} />
                  <Route path="transactions/add/:id" element={<AddTransaction />} />
                  <Route path="budget" element={<Budget />} />
                  <Route path="budget/plan" element={<BudgetPlan />} />
                  <Route path="bills" element={<Bills />} />
                  <Route path="goals" element={<Goals />} />
                  <Route path="wealth" element={<Wealth />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="profile/account" element={<MyAccount />} />
                  <Route path="profile/security" element={<Security />} />
                  <Route path="profile/security/password" element={<ChangePassword />} />
                  <Route path="profile/preferences" element={<Preferences />} />
                  <Route path="profile/legal" element={<Legal />} />
                  <Route path="notifications" element={<Notifications />} />
                  <Route path="investments" element={<Investments />} />
                  <Route path="insights" element={<Insights />} />
                  <Route path="categories" element={<Categories />} />
                  <Route path="settings" element={<Security />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </div>
      </LogoutProvider>
    </BrowserRouter>
  );
}