"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSession } from "@/lib/storage";
import { Session } from "@/types/auth";
import DashboardView from "@/components/habits/DashboardView";

export default function ProtectedRoute() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const s = getSession();
    if (!s) {
      router.replace("/login");
    } else {
      setSession(s);
      setChecking(false);
    }
  }, [router]);

  if (checking || !session) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "var(--cream)" }}
      >
        <div
          className="w-6 h-6 rounded-full animate-pulse-soft"
          style={{ backgroundColor: "var(--sage-400)" }}
        />
      </div>
    );
  }

  return <DashboardView session={session} />;
}
