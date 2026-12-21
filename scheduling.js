// Choosing and Defending the Best Algorithm
// Select the maximum number of non-overlapping delivery tasks for one driver.
// A task {start, end} can follow another if its start >= the other's end.

// Brute force ---------------------------------------------------------
// Try every subset (2^n of them) and keep the largest one with no overlaps.
// Time: O(2^n * n log n)   Space: O(n) for the recursion / current subset.
function bruteForce(tasks) {
  const n = tasks.length;
  let best = [];

  function isValid(subset) {
    const sorted = [...subset].sort((a, b) => a.start - b.start);
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i].start < sorted[i - 1].end) return false;
    }
    return true;
  }

  function explore(index, current) {
    if (index === n) {
      if (current.length > best.length && isValid(current)) best = [...current];
      return;
    }
    // pruning: even taking every remaining task cannot beat the best
    if (current.length + (n - index) <= best.length) return;
    current.push(tasks[index]);
    explore(index + 1, current);
    current.pop();
    explore(index + 1, current);
  }

  explore(0, []);
  return best.sort((a, b) => a.start - b.start);
}

// Greedy --------------------------------------------------------------
// Always pick the task that finishes earliest among those still possible.
// Time: O(n log n) for the sort + O(n) scan.   Space: O(n) for the copy.
function greedy(tasks) {
  const sorted = [...tasks].sort((a, b) => a.end - b.end);
  const chosen = [];
  let lastEnd = -Infinity;
  for (const task of sorted) {
    if (task.start >= lastEnd) {
      chosen.push(task);
      lastEnd = task.end;
    }
  }
  return chosen;
}

// Helpers -------------------------------------------------------------
function randomTasks(count, maxTime = 100000, maxLength = 50) {
  return Array.from({ length: count }, () => {
    const start = Math.floor(Math.random() * maxTime);
    return { start, end: start + 1 + Math.floor(Math.random() * maxLength) };
  });
}

function time(fn, ...args) {
  const t0 = process.hrtime.bigint();
  const result = fn(...args);
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  return { result, ms };
}

const show = (list) => list.map((t) => `[${t.start},${t.end}]`).join(" ");

// Run -----------------------------------------------------------------
if (require.main === module) {
  // 1. Validate with the given sample
  const tasks = [
    { start: 1, end: 3 },
    { start: 2, end: 5 },
    { start: 4, end: 6 },
    { start: 6, end: 7 },
    { start: 5, end: 9 },
    { start: 8, end: 10 },
  ];
  const bf = bruteForce(tasks);
  const gr = greedy(tasks);
  console.log("Sample input");
  console.log(`  Brute force: ${bf.length} tasks -> ${show(bf)}`);
  console.log(`  Greedy:      ${gr.length} tasks -> ${show(gr)}`);
  console.log(`  Same count: ${bf.length === gr.length}`);

  // 2. Timing on large input
  const large = randomTasks(10000);
  const g = time(greedy, large);
  console.log(`\nGreedy on 10,000 random tasks: ${g.result.length} tasks selected in ${g.ms.toFixed(2)} ms`);

  // Brute force is 2^n: 10,000 tasks is impossible (2^10000 subsets).
  // Show how quickly it blows up on small inputs instead.
  console.log("\nBrute force vs greedy as n grows (dense random tasks):");
  for (const n of [10, 15, 20, 22]) {
    const input = randomTasks(n, 60, 10);
    const b = time(bruteForce, input);
    const q = time(greedy, input);
    console.log(
      `  n=${String(n).padStart(2)}  brute force ${b.ms.toFixed(2).padStart(9)} ms (${b.result.length})` +
        `   greedy ${q.ms.toFixed(3)} ms (${q.result.length})   match: ${b.result.length === q.result.length}`
    );
  }
  console.log("  n=10,000  brute force: not feasible (2^10000 subsets)");

  // 5. Bonus: edge cases
  console.log("\nEdge cases (brute force / greedy):");
  const cases = {
    "All overlapping": Array.from({ length: 12 }, (_, i) => ({ start: i, end: 100 })),
    "None overlapping": Array.from({ length: 12 }, (_, i) => ({ start: i * 2, end: i * 2 + 1 })),
    "Same start time": Array.from({ length: 12 }, (_, i) => ({ start: 0, end: i + 1 })),
    "Same end time": Array.from({ length: 12 }, (_, i) => ({ start: i, end: 20 })),
    "Touching ends": [{ start: 1, end: 2 }, { start: 2, end: 3 }, { start: 3, end: 4 }],
    "Empty list": [],
  };
  for (const [label, input] of Object.entries(cases)) {
    console.log(`  ${label.padEnd(17)} ${bruteForce(input).length} / ${greedy(input).length}`);
  }
}

module.exports = { bruteForce, greedy, randomTasks };
