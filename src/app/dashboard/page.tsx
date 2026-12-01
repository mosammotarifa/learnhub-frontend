"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const DashboardPage = () => {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    } else if (!isLoading && user) {
      router.replace(`/dashboard/${user.role}`);
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return <p className="p-10 text-center">Loading...</p>;
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
      <p className="mt-2 text-slate-600">Welcome, {user.name}!</p>
    </div>
  );
};

export default DashboardPage;
