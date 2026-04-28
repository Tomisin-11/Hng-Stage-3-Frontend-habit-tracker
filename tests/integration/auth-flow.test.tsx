import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { signup, login } from "@/lib/auth";
import { getSession, getUsers } from "@/lib/storage";

// Mock Next.js router
const mockReplace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mockReplace }),
}));

// Mock Next.js Link
vi.mock("next/link", () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

import LoginForm from "@/components/auth/LoginForm";
import SignupForm from "@/components/auth/SignupForm";

beforeEach(() => {
  localStorage.clear();
  mockReplace.mockClear();
});

describe("auth flow", () => {
  it("submits the signup form and creates a session", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByTestId("auth-signup-email"), "test@example.com");
    await user.type(screen.getByTestId("auth-signup-password"), "password123");
    await user.click(screen.getByTestId("auth-signup-submit"));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/dashboard");
    });

    const session = getSession();
    expect(session).not.toBeNull();
    expect(session?.email).toBe("test@example.com");
  });

  it("shows an error for duplicate signup email", async () => {
    // Pre-create user
    signup("dupe@example.com", "pass123");

    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByTestId("auth-signup-email"), "dupe@example.com");
    await user.type(screen.getByTestId("auth-signup-password"), "pass123");
    await user.click(screen.getByTestId("auth-signup-submit"));

    await waitFor(() => {
      expect(screen.getByText("User already exists")).toBeInTheDocument();
    });
    expect(mockReplace).not.toHaveBeenCalledWith("/dashboard");
  });

  it("submits the login form and stores the active session", async () => {
    // Pre-create user
    signup("login@example.com", "secret");
    localStorage.setItem("habit-tracker-session", "null");

    const user = userEvent.setup();
    render(<LoginForm />);

    await user.type(screen.getByTestId("auth-login-email"), "login@example.com");
    await user.type(screen.getByTestId("auth-login-password"), "secret");
    await user.click(screen.getByTestId("auth-login-submit"));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/dashboard");
    });

    const session = getSession();
    expect(session).not.toBeNull();
    expect(session?.email).toBe("login@example.com");
  });

  it("shows an error for invalid login credentials", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.type(screen.getByTestId("auth-login-email"), "nobody@example.com");
    await user.type(screen.getByTestId("auth-login-password"), "wrongpass");
    await user.click(screen.getByTestId("auth-login-submit"));

    await waitFor(() => {
      expect(screen.getByText("Invalid email or password")).toBeInTheDocument();
    });
    expect(mockReplace).not.toHaveBeenCalledWith("/dashboard");
  });
});
