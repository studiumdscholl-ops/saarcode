/** Fisher–Yates shuffle. Call only from event handlers or effects, never during render. */
export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Random option order per question key, so every attempt mixes the answers. */
export function optionOrders(questions: { key: string; options?: unknown[] }[]) {
  return Object.fromEntries(
    questions.map((q) => [q.key, shuffle((q.options ?? []).map((_, i) => i))]),
  ) as Record<string, number[]>;
}
