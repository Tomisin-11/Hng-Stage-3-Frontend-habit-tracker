import ProtectedRoute from "@/components/shared/ProtectedRoute";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard — Habit Tracker" };

export default function DashboardPage() {
  return <ProtectedRoute />;
}
