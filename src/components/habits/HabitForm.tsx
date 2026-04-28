"use client";

import { useState, FormEvent } from "react";
import { Habit } from "@/types/habit";
import { validateHabitName } from "@/lib/validators";

interface HabitFormProps {
  initialHabit?: Habit;
  onSave: (data: { name: string; description: string; frequency: "daily" }) => void;
  onCancel: () => void;
}

export default function HabitForm({ initialHabit, onSave, onCancel }: HabitFormProps) {
  const [name, setName] = useState(initialHabit?.name ?? "");
  const [description, setDescription] = useState(initialHabit?.description ?? "");
  const [frequency] = useState<"daily">("daily");
  const [nameError, setNameError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validation = validateHabitName(name);
    if (!validation.valid) {
      setNameError(validation.error);
      return;
    }
    setNameError(null);
    onSave({ name: validation.value, description: description.trim(), frequency });
  }

  return (
    <div
      data-testid="habit-form"
      className="bg-white rounded-2xl p-6 border shadow-sm animate-scale-in"
      style={{ borderColor: "var(--sage-200)" }}
    >
      <h2
        className="font-display text-xl font-semibold mb-5"
        style={{ color: "var(--sage-700)" }}
      >
        {initialHabit ? "Edit habit" : "New habit"}
      </h2>

      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-4">
          <label
            htmlFor="habit-name"
            className="block text-sm font-medium mb-1.5"
            style={{ color: "var(--sage-700)" }}
          >
            Habit name <span style={{ color: "#dc2626" }}>*</span>
          </label>
          <input
            id="habit-name"
            type="text"
            data-testid="habit-name-input"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (nameError) setNameError(null);
            }}
            placeholder="e.g. Drink Water"
            maxLength={80}
            className="input-field"
            aria-describedby={nameError ? "name-error" : undefined}
            aria-invalid={!!nameError}
          />
          {nameError && (
            <p
              id="name-error"
              className="mt-1.5 text-xs font-medium"
              style={{ color: "#dc2626" }}
              role="alert"
            >
              {nameError}
            </p>
          )}
        </div>

        <div className="mb-4">
          <label
            htmlFor="habit-description"
            className="block text-sm font-medium mb-1.5"
            style={{ color: "var(--sage-700)" }}
          >
            Description{" "}
            <span className="font-normal" style={{ color: "var(--sage-400)" }}>
              (optional)
            </span>
          </label>
          <textarea
            id="habit-description"
            data-testid="habit-description-input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Why is this habit important to you?"
            rows={3}
            className="input-field resize-none"
          />
        </div>

        <div className="mb-6">
          <label
            htmlFor="habit-frequency"
            className="block text-sm font-medium mb-1.5"
            style={{ color: "var(--sage-700)" }}
          >
            Frequency
          </label>
          <select
            id="habit-frequency"
            data-testid="habit-frequency-select"
            value={frequency}
            disabled
            className="input-field"
            style={{ cursor: "not-allowed", opacity: 0.7 }}
          >
            <option value="daily">Daily</option>
          </select>
        </div>

        <div className="flex gap-3 justify-end">
          <button type="button" onClick={onCancel} className="btn-ghost">
            Cancel
          </button>
          <button type="submit" data-testid="habit-save-button" className="btn-primary">
            {initialHabit ? "Save changes" : "Create habit"}
          </button>
        </div>
      </form>
    </div>
  );
}
