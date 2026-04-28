export default function SplashScreen() {
  return (
    <div
      data-testid="splash-screen"
      className="min-h-screen flex flex-col items-center justify-center"
      style={{ backgroundColor: "var(--cream)" }}
    >
      {/* Decorative circle */}
      <div className="relative mb-8">
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center animate-scale-in"
          style={{ backgroundColor: "var(--sage-100)" }}
        >
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ backgroundColor: "var(--sage-500)" }}
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M6 16L12 22L26 8"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
        {/* Orbiting dot */}
        <div
          className="absolute -top-1 -right-1 w-4 h-4 rounded-full animate-pulse-soft"
          style={{ backgroundColor: "var(--sage-300)" }}
        />
      </div>

      <h1
        className="font-display text-4xl font-semibold mb-3 animate-fade-in delay-100"
        style={{ color: "var(--sage-700)" }}
      >
        Habit Tracker
      </h1>

      <p
        className="text-sm tracking-widest uppercase animate-fade-in delay-200"
        style={{ color: "var(--sage-400)" }}
      >
        Build lasting habits
      </p>

      {/* Loading indicator */}
      <div className="mt-12 flex gap-1.5 animate-fade-in delay-300">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-1.5 h-1.5 rounded-full animate-pulse-soft"
            style={{
              backgroundColor: "var(--sage-400)",
              animationDelay: `${i * 200}ms`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
