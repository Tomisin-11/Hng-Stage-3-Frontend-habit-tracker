"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Session } from "@/types/auth";
import { Habit } from "@/types/habit";
import { getHabitsForUser, getHabits, saveHabits } from "@/lib/storage";
import { logout } from "@/lib/auth";
import HabitList from "./HabitList";
import HabitForm from "./HabitForm";

interface DashboardViewProps {
  session: Session;
}

function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function getToday(): string {
  return new Date().toISOString().split("T")[0];
}

export default function DashboardView({ session }: DashboardViewProps) {
  const router = useRouter();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const today = getToday();

  useEffect(() => {
    setHabits(getHabitsForUser(session.userId));
  }, [session.userId]);

  function persistAndSet(updated: Habit[]) {
    // Merge: keep other users' habits, replace this user's
    const allHabits = getHabits().filter((h) => h.userId !== session.userId);
    saveHabits([...allHabits, ...updated]);
    setHabits(updated);
  }

  function handleSaveNew(data: {
    name: string;
    description: string;
    frequency: "daily";
  }) {
    const newHabit: Habit = {
      id: generateId(),
      userId: session.userId,
      name: data.name,
      description: data.description,
      frequency: data.frequency,
      createdAt: new Date().toISOString(),
      completions: [],
    };
    persistAndSet([...habits, newHabit]);
    setShowForm(false);
  }

  function handleSaveEdit(data: {
    name: string;
    description: string;
    frequency: "daily";
  }) {
    if (!editingHabit) return;
    const updated = habits.map((h) =>
      h.id === editingHabit.id
        ? {
            ...h,
            name: data.name,
            description: data.description,
            frequency: data.frequency,
          }
        : h
    );
    persistAndSet(updated);
    setEditingHabit(null);
  }

  function handleUpdate(updated: Habit) {
    const next = habits.map((h) => (h.id === updated.id ? updated : h));
    persistAndSet(next);
  }

  function handleDelete(id: string) {
    const next = habits.filter((h) => h.id !== id);
    persistAndSet(next);
  }

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  const completedToday = habits.filter((h) => h.completions.includes(today)).length;

  return (
    <div
      data-testid="dashboard-page"
      className="min-h-screen"
      style={{ backgroundColor: "var(--cream)" }}
    >
      {/* Header */}
      <header
        className="sticky top-0 z-10 border-b px-4 py-3.5"
        style={{
          backgroundColor: "rgba(250,250,245,0.92)",
          backdropFilter: "blur(8px)",
          borderColor: "var(--sage-100)",
        }}
      >
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: "var(--sage-500)" }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M2.5 8L6 11.5L13.5 4"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span
              className="font-display font-semibold text-lg"
              style={{ color: "var(--sage-700)" }}
            >
              Habit Tracker
            </span>
          </div>

          <button
            data-testid="auth-logout-button"
            onClick={handleLogout}
            aria-label="Log out"
            className="btn-ghost text-sm"
          >
            Log out
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-lg mx-auto px-4 pt-6 pb-20">
        {/* Greeting */}
        <div className="mb-6 animate-fade-in">
          <p className="text-xs uppercase tracking-widest mb-1" style={{ color: "var(--sage-400)" }}>
            {today}
          </p>
          <h2
            className="font-display text-2xl font-semibold"
            style={{ color: "var(--sage-800)" }}
          >
            {completedToday === habits.length && habits.length > 0
              ? "All done! 🎉"
              : "Good day!"}
          </h2>
          {habits.length > 0 && (
            <p className="text-sm mt-1" style={{ color: "var(--sage-500)" }}>
              {completedToday} of {habits.length} habits done today
            </p>
          )}
        </div>

        {/* Progress bar */}
        {habits.length > 0 && (
          <div
            className="mb-6 rounded-full overflow-hidden animate-fade-in delay-100"
            style={{ height: 4, backgroundColor: "var(--sage-100)" }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${(completedToday / habits.length) * 100}%`,
                backgroundColor: "var(--sage-500)",
              }}
            />
          </div>
        )}

        {/* Form (create or edit) */}
        {(showForm || editingHabit) && (
          <div className="mb-5">
            <HabitForm
              initialHabit={editingHabit ?? undefined}
              onSave={editingHabit ? handleSaveEdit : handleSaveNew}
              onCancel={() => {
                setShowForm(false);
                setEditingHabit(null);
              }}
            />
          </div>
        )}

        {/* Habits list */}
        <HabitList
          habits={habits}
          today={today}
          onUpdate={handleUpdate}
          onEdit={(h) => {
            setShowForm(false);
            setEditingHabit(h);
          }}
          onDelete={handleDelete}
        />

        {/* FAB-style create button */}
        {!showForm && !editingHabit && (
          <div className="mt-6 animate-fade-in delay-200">
            <button
              data-testid="create-habit-button"
              onClick={() => setShowForm(true)}
              className="w-full py-3 rounded-xl flex items-center justify-center gap-2 font-medium transition-all duration-150"
              style={{
                backgroundColor: "var(--sage-600)",
                color: "white",
                border: "none",
                cursor: "pointer",
                fontSize: "0.9375rem",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = "var(--sage-700)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = "var(--sage-600)")
              }
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M8 2v12M2 8h12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              New habit
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
