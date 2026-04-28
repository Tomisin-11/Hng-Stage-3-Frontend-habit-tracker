export function calculateCurrentStreak(
  completions: string[],
  today?: string
): number {
  const todayDate = today ?? new Date().toISOString().split("T")[0];

  // Deduplicate
  const unique = Array.from(new Set(completions));

  // Sort ascending
  unique.sort();

  // Today must be completed for streak > 0
  if (!unique.includes(todayDate)) return 0;

  let streak = 0;
  let current = new Date(todayDate);

  while (true) {
    const dateStr = current.toISOString().split("T")[0];
    if (unique.includes(dateStr)) {
      streak++;
      current.setDate(current.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}
