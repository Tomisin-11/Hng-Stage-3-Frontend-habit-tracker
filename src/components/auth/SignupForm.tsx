"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signup } from "@/lib/auth";

export default function SignupForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = signup(email, password);
    if (result.success) {
      router.replace("/dashboard");
    } else {
      setError(result.error ?? "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ backgroundColor: "var(--cream)" }}
    >
      {/* Header */}
      <div className="mb-10 text-center animate-fade-in">
        <div
          className="w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center"
          style={{ backgroundColor: "var(--sage-500)" }}
        >
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path
              d="M11 4v14M4 11h14"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <h1
          className="font-display text-3xl font-semibold"
          style={{ color: "var(--sage-700)" }}
        >
          Start your journey
        </h1>
        <p className="mt-1 text-sm" style={{ color: "var(--sage-500)" }}>
          Create an account to track your habits
        </p>
      </div>

      {/* Card */}
      <div
        className="w-full max-w-sm bg-white rounded-2xl p-8 shadow-sm border animate-slide-up"
        style={{ borderColor: "var(--sage-100)" }}
      >
        {error && (
          <div
            className="mb-5 px-4 py-3 rounded-lg text-sm font-medium"
            style={{
              backgroundColor: "#fef2f2",
              color: "#dc2626",
              border: "1px solid #fecaca",
            }}
            role="alert"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-5">
            <label
              htmlFor="signup-email"
              className="block text-sm font-medium mb-1.5"
              style={{ color: "var(--sage-700)" }}
            >
              Email address
            </label>
            <input
              id="signup-email"
              type="email"
              data-testid="auth-signup-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
              className="input-field"
            />
          </div>

          <div className="mb-6">
            <label
              htmlFor="signup-password"
              className="block text-sm font-medium mb-1.5"
              style={{ color: "var(--sage-700)" }}
            >
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              data-testid="auth-signup-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="new-password"
              className="input-field"
            />
          </div>

          <button
            type="submit"
            data-testid="auth-signup-submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>
      </div>

      <p className="mt-6 text-sm animate-fade-in delay-300" style={{ color: "var(--sage-500)" }}>
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium underline underline-offset-2"
          style={{ color: "var(--sage-600)" }}
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
