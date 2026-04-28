"use client";

import { useState } from "react";
import { Habit } from "@/types/habit";
import { getHabitSlug } from "@/lib/slug";
import { calculateCurrentStreak } from "@/lib/streaks";
import { toggleHabitCompletion } from "@/lib/habits";

interface HabitCardProps {
  habit: Habit;
  today: string;
  onUpdate: (updated: Habit) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (id: string) => void;
}

export default function HabitCard({
  habit,
  today,
  onUpdate,
  onEdit,
  onDelete,
}: HabitCardProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const slug = getHabitSlug(habit.name);
  const streak = calculateCurrentStreak(habit.completions, today);
  const isComplete = habit.completions.includes(today);

  function handleToggle() {
    const updated = toggleHabitCompletion(habit, today);
    onUpdate(updated);
  }

  return (
    <div
      data-testid={`habit-card-${slug}`}
      className={`relative rounded-2xl border p-5 transition-all duration-200 ${
        isComplete
          ? "habit-card-complete"
          : "bg-white"
      }`}
      style={{
        borderColor: isComplete ? "var(--sage-300)" : "var(--sage-100)",
      }}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <h3
            className="font-display font-semibold text-lg leading-tight truncate"
            style={{ color: "var(--sage-800)" }}
          >
            {habit.name}
          </h3>
          {habit.description && (
            <p
              className="mt-0.5 text-sm line-clamp-2"
              style={{ color: "var(--sage-500)" }}
            >
              {habit.description}
            </p>
          )}
        </div>

        {/* Streak badge */}
        <div
          data-testid={`habit-streak-${slug}`}
          className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold font-mono"
          style={{
            backgroundColor: streak > 0 ? "var(--sage-600)" : "var(--sage-100)",
            color: streak > 0 ? "white" : "var(--sage-500)",
          }}
          aria-label={`${streak} day streak`}
        >
          <span>{streak > 0 ? "🔥" : "○"}</span>
          <span>{streak}</span>
        </div>
      </div>

      {/* Footer row */}
      <div className="flex items-center justify-between gap-2">
        {/* Complete button */}
        <button
          data-testid={`habit-complete-${slug}`}
          onClick={handleToggle}
          aria-pressed={isComplete}
          aria-label={isComplete ? `Unmark ${habit.name} as complete` : `Mark ${habit.name} as complete`}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-150"
          style={{
            backgroundColor: isComplete ? "var(--sage-600)" : "transparent",
            color: isComplete ? "white" : "var(--sage-600)",
            border: `1px solid ${isComplete ? "var(--sage-600)" : "var(--sage-300)"}`,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M2 7L5.5 10.5L12 3.5"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {isComplete ? "Done today" : "Mark done"}
        </button>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button
            data-testid={`habit-edit-${slug}`}
            onClick={() => onEdit(habit)}
            aria-label={`Edit ${habit.name}`}
            className="p-2 rounded-lg transition-colors"
            style={{ color: "var(--sage-500)" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = "var(--sage-100)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "transparent")
            }
          >
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <path
                d="M10.5 2L13 4.5L5 12.5H2.5V10L10.5 2Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <button
            data-testid={`habit-delete-${slug}`}
            onClick={() => setShowDeleteConfirm(true)}
            aria-label={`Delete ${habit.name}`}
            className="p-2 rounded-lg transition-colors"
            style={{ color: "var(--sage-500)" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#fef2f2";
              e.currentTarget.style.color = "#dc2626";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.color = "var(--sage-500)";
            }}
          >
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <path
                d="M2 4h11M5 4V2.5h5V4M6 7v5M9 7v5M3 4l.75 8.5a1 1 0 001 .5h5.5a1 1 0 001-.5L12 4"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Delete confirmation overlay */}
      {showDeleteConfirm && (
        <div
          className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center gap-3 p-5 animate-scale-in"
          style={{ backgroundColor: "rgba(250,250,245,0.97)" }}
        >
          <p
            className="text-sm font-medium text-center"
            style={{ color: "var(--sage-700)" }}
          >
            Delete &ldquo;<strong>{habit.name}</strong>&rdquo;?
          </p>
          <p className="text-xs text-center" style={{ color: "var(--sage-500)" }}>
            This will permanently remove the habit and all its history.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setShowDeleteConfirm(false)}
              className="btn-ghost text-sm px-4 py-1.5"
            >
              Cancel
            </button>
            <button
              data-testid="confirm-delete-button"
              onClick={() => onDelete(habit.id)}
              className="text-sm px-4 py-1.5 rounded-lg font-medium transition-colors"
              style={{
                backgroundColor: "#dc2626",
                color: "white",
                border: "none",
                cursor: "pointer",
              }}
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
