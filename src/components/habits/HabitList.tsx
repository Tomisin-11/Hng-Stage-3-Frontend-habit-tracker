"use client";

import { Habit } from "@/types/habit";
import HabitCard from "./HabitCard";

interface HabitListProps {
  habits: Habit[];
  today: string;
  onUpdate: (updated: Habit) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (id: string) => void;
}

export default function HabitList({
  habits,
  today,
  onUpdate,
  onEdit,
  onDelete,
}: HabitListProps) {
  if (habits.length === 0) {
    return (
      <div
        data-testid="empty-state"
        className="flex flex-col items-center justify-center py-16 px-4 text-center"
      >
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
          style={{ backgroundColor: "var(--sage-100)" }}
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <circle
              cx="14"
              cy="14"
              r="10"
              stroke="var(--sage-400)"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <path
              d="M14 9v5M14 17v1"
              stroke="var(--sage-400)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <h3
          className="font-display text-xl font-semibold mb-2"
          style={{ color: "var(--sage-600)" }}
        >
          No habits yet
        </h3>
        <p className="text-sm max-w-xs" style={{ color: "var(--sage-400)" }}>
          Create your first habit and start building the life you want, one day at a time.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {habits.map((habit, i) => (
        <div
          key={habit.id}
          className="animate-slide-up"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <HabitCard
            habit={habit}
            today={today}
            onUpdate={onUpdate}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
      ))}
    </div>
  );
}
