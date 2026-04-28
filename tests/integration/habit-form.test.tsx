import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { saveSession, saveHabits } from "@/lib/storage";
import { Habit } from "@/types/habit";

const mockReplace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mockReplace }),
}));

import DashboardView from "@/components/habits/DashboardView";

const session = { userId: "user-1", email: "test@example.com" };
const today = new Date().toISOString().split("T")[0];

beforeEach(() => {
  localStorage.clear();
  saveSession(session);
  saveHabits([]);
  mockReplace.mockClear();
});

describe("habit form", () => {
  it("shows a validation error when habit name is empty", async () => {
    const user = userEvent.setup();
    render(<DashboardView session={session} />);

    await user.click(screen.getByTestId("create-habit-button"));
    await user.click(screen.getByTestId("habit-save-button"));

    await waitFor(() => {
      expect(screen.getByText("Habit name is required")).toBeInTheDocument();
    });
  });

  it("creates a new habit and renders it in the list", async () => {
    const user = userEvent.setup();
    render(<DashboardView session={session} />);

    await user.click(screen.getByTestId("create-habit-button"));
    await user.type(screen.getByTestId("habit-name-input"), "Drink Water");
    await user.type(
      screen.getByTestId("habit-description-input"),
      "Stay hydrated"
    );
    await user.click(screen.getByTestId("habit-save-button"));

    await waitFor(() => {
      expect(screen.getByTestId("habit-card-drink-water")).toBeInTheDocument();
    });
  });

  it("edits an existing habit and preserves immutable fields", async () => {
    const existingHabit: Habit = {
      id: "hab-1",
      userId: "user-1",
      name: "Read Books",
      description: "Read daily",
      frequency: "daily",
      createdAt: "2024-01-01T00:00:00.000Z",
      completions: [today],
    };
    saveHabits([existingHabit]);

    const user = userEvent.setup();
    render(<DashboardView session={session} />);

    await waitFor(() => {
      expect(screen.getByTestId("habit-card-read-books")).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("habit-edit-read-books"));

    // Clear name and type new
    const nameInput = screen.getByTestId("habit-name-input");
    await user.clear(nameInput);
    await user.type(nameInput, "Read Articles");

    await user.click(screen.getByTestId("habit-save-button"));

    await waitFor(() => {
      expect(screen.getByTestId("habit-card-read-articles")).toBeInTheDocument();
    });

    // Original immutable fields should be preserved in storage
    const stored = JSON.parse(
      localStorage.getItem("habit-tracker-habits") ?? "[]"
    ) as Habit[];
    const updated = stored.find((h) => h.id === "hab-1");
    expect(updated?.id).toBe("hab-1");
    expect(updated?.userId).toBe("user-1");
    expect(updated?.createdAt).toBe("2024-01-01T00:00:00.000Z");
    expect(updated?.completions).toContain(today);
  });

  it("deletes a habit only after explicit confirmation", async () => {
    const habit: Habit = {
      id: "hab-del",
      userId: "user-1",
      name: "Exercise",
      description: "",
      frequency: "daily",
      createdAt: "2024-01-01T00:00:00.000Z",
      completions: [],
    };
    saveHabits([habit]);

    const user = userEvent.setup();
    render(<DashboardView session={session} />);

    await waitFor(() => {
      expect(screen.getByTestId("habit-card-exercise")).toBeInTheDocument();
    });

    // Click delete — shows confirmation, habit still present
    await user.click(screen.getByTestId("habit-delete-exercise"));
    expect(screen.getByTestId("habit-card-exercise")).toBeInTheDocument();
    expect(screen.getByTestId("confirm-delete-button")).toBeInTheDocument();

    // Confirm delete
    await user.click(screen.getByTestId("confirm-delete-button"));

    await waitFor(() => {
      expect(screen.queryByTestId("habit-card-exercise")).not.toBeInTheDocument();
    });
  });

  it("toggles completion and updates the streak display", async () => {
    const habit: Habit = {
      id: "hab-tog",
      userId: "user-1",
      name: "Meditate",
      description: "",
      frequency: "daily",
      createdAt: "2024-01-01T00:00:00.000Z",
      completions: [],
    };
    saveHabits([habit]);

    const user = userEvent.setup();
    render(<DashboardView session={session} />);

    await waitFor(() => {
      expect(screen.getByTestId("habit-card-meditate")).toBeInTheDocument();
    });

    const streakBadge = screen.getByTestId("habit-streak-meditate");
    expect(streakBadge).toHaveTextContent("0");

    // Toggle complete
    await user.click(screen.getByTestId("habit-complete-meditate"));

    await waitFor(() => {
      expect(screen.getByTestId("habit-streak-meditate")).toHaveTextContent("1");
    });

    // Toggle back
    await user.click(screen.getByTestId("habit-complete-meditate"));

    await waitFor(() => {
      expect(screen.getByTestId("habit-streak-meditate")).toHaveTextContent("0");
    });
  });
});
