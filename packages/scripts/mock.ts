import { Direction } from "@bluehealth/shared";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`POST ${path} failed (${res.status}): ${text}`);
  }
  return res.json() as Promise<T>;
}

async function checkApi(): Promise<void> {
  try {
    const res = await fetch(`${API_URL}/health`);
    if (!res.ok) throw new Error(`Status ${res.status}`);
  } catch {
    throw new Error(
      `API not reachable at ${API_URL}. Start it first with: pnpm dev`,
    );
  }
}

function daysAgo(n: number, hour: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

// ---------------------------------------------------------------------------
// Mock data definitions
// ---------------------------------------------------------------------------

interface MetricDef {
  name: string;
  unit: string;
  direction: Direction;
  thresholdRed: number;
  thresholdYellow: number;
  thresholdGreen: number;
  entries: { daysAgo: number; hour: number; value: number }[];
}

const metrics: MetricDef[] = [
  {
    name: "Water Intake",
    unit: "L",
    direction: Direction.HIGHER_IS_BETTER,
    thresholdRed: 1,
    thresholdYellow: 1.5,
    thresholdGreen: 2,
    entries: [
      { daysAgo: 6, hour: 8, value: 0.8 },
      { daysAgo: 6, hour: 20, value: 0.5 },
      { daysAgo: 5, hour: 8, value: 1.0 },
      { daysAgo: 5, hour: 20, value: 0.7 },
      { daysAgo: 4, hour: 8, value: 1.2 },
      { daysAgo: 4, hour: 20, value: 0.8 },
      { daysAgo: 3, hour: 8, value: 1.5 },
      { daysAgo: 3, hour: 20, value: 0.9 },
      { daysAgo: 2, hour: 8, value: 1.8 },
      { daysAgo: 2, hour: 20, value: 0.7 },
      { daysAgo: 1, hour: 8, value: 2.1 },
      { daysAgo: 1, hour: 20, value: 0.4 },
      { daysAgo: 0, hour: 8, value: 1.9 },
      { daysAgo: 0, hour: 20, value: 0.6 },
    ],
  },
  {
    name: "Resting Heart Rate",
    unit: "bpm",
    direction: Direction.LOWER_IS_BETTER,
    thresholdRed: 100,
    thresholdYellow: 80,
    thresholdGreen: 60,
    entries: [
      { daysAgo: 6, hour: 7, value: 85 },
      { daysAgo: 5, hour: 7, value: 82 },
      { daysAgo: 4, hour: 7, value: 79 },
      { daysAgo: 3, hour: 7, value: 76 },
      { daysAgo: 2, hour: 7, value: 74 },
      { daysAgo: 1, hour: 7, value: 70 },
      { daysAgo: 0, hour: 7, value: 68 },
    ],
  },
  {
    name: "Sleep Duration",
    unit: "hrs",
    direction: Direction.HIGHER_IS_BETTER,
    thresholdRed: 5,
    thresholdYellow: 6,
    thresholdGreen: 7,
    entries: [
      { daysAgo: 6, hour: 6, value: 5.5 },
      { daysAgo: 5, hour: 6, value: 7.2 },
      { daysAgo: 4, hour: 6, value: 6.0 },
      { daysAgo: 3, hour: 6, value: 8.1 },
      { daysAgo: 2, hour: 6, value: 5.8 },
      { daysAgo: 1, hour: 6, value: 7.5 },
      { daysAgo: 0, hour: 6, value: 6.3 },
    ],
  },
];

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

interface CreatedMetric {
  id: string;
  name: string;
}

async function main(): Promise<void> {
  process.stdout.write(`Checking API at ${API_URL}... `);
  await checkApi();
  process.stdout.write("OK\n");

  process.stdout.write("Creating metrics...\n");

  const createdMetrics: { id: string; entries: MetricDef["entries"] }[] = [];

  for (const m of metrics) {
    const created = await post<CreatedMetric>("/metrics", {
      name: m.name,
      unit: m.unit,
      direction: m.direction,
      thresholdRed: m.thresholdRed,
      thresholdYellow: m.thresholdYellow,
      thresholdGreen: m.thresholdGreen,
    });
    process.stdout.write(`  + ${created.name}\n`);
    createdMetrics.push({ id: created.id, entries: m.entries });
  }

  process.stdout.write("Creating entries (7 days)...\n");

  let entryCount = 0;
  for (const { id, entries } of createdMetrics) {
    for (const e of entries) {
      await post("/entries", {
        metricId: id,
        value: e.value,
        loggedAt: daysAgo(e.daysAgo, e.hour),
      });
      entryCount++;
    }
  }
  process.stdout.write(`  + ${entryCount} entries created\n`);

  process.stdout.write(
    "\nDone! Open http://localhost:3000 to see the app with data.\n",
  );
}

main().catch((err: Error) => {
  process.stderr.write(`\nError: ${err.message}\n`);
  process.exit(1);
});
