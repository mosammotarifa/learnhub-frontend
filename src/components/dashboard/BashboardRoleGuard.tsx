"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AuthUser } from "@/types/auth";

interface DashboardRoleGuardProps {
  allowedRole: AuthUser["role"];
  children: ReactNode;
}

const DashboardRoleGuard = ({
  allowedRole,
  children,
}: DashboardRoleGuardProps) => {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.replace("/login");
      } else if (user.role !== allowedRole) {
        router.replace(`/dashboard/${user.role}`);
      }
    }
  }, [user, isLoading, allowedRole, router]);

  if (isLoading || !user || user.role !== allowedRole) {
    return <p className="p-10 text-center">Loading...</p>;
  }

  return children;
};

export default DashboardRoleGuard;