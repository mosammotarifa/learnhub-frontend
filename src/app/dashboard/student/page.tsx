import DashboardRoleGuard from "@/components/dashboard/BashboardRoleGuard";
import { useAuth } from "@/context/AuthContext";

const StudentDashboard = () => {
  const { user } = useAuth();

  return (
    <DashboardRoleGuard allowedRole="student">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <h1 className="text-3xl font-bold text-slate-900">
          Student Dashboard
        </h1>

        <p className="mt-2 text-slate-600">
          Welcome, {user?.name}!
        </p>
      </div>
    </DashboardRoleGuard>
  );
};