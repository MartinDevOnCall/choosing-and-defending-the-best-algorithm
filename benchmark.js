// Run node benchmark.js from the repository root. No dependencies.
const assert = require('node:assert/strict');
const { performance } = require('node:perf_hooks');
const { greedy, bruteForce } = require('./scheduling');

// Enumerate feasible subsets in start-time order. The index stack avoids
// recursion depth limits. Skip only branches that already contain a conflict.
// Worst case O(2^n + n log n) time and O(n) space for positive-duration tasks.
// Optional limit bounds runtime on general data. A partial count is a lower bound.
function exhaustive(tasks, limit = Infinity) {
  const a = [...tasks].sort((x,y) => x.start - y.start);
  const stack = [];
  let i = 0, best = 0, attempts = 0;
  while (true) {
    if (i === a.length) {
      if (!stack.length) return { best, complete:true, attempts };
      i = stack.pop() + 1;
      continue;
    }
    if (attempts === limit) return { best, complete:false, attempts };
    attempts++;
    if (!stack.length || a[i].start >= a[stack.at(-1)].end) {
      stack.push(i);
      best = Math.max(best, stack.length);
    }
    i++;
  }
}

let seed = 17;
function rand(n) {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return Math.floor(seed * n / 4294967296);
}
function sample(n, horizon) {
  return Array.from({length:n}, () => {
    const start = rand(horizon);
    return {start, end:start + 1 + rand(50)};
  });
}
for (let n = 0; n <= 14; n++) {
  const a = sample(n, 80);
  const count = bruteForce(a).length;
  assert.equal(exhaustive(a).best, count);
  assert.equal(greedy(a).length, count);
}
function compare(label, a, limit) {
  const t = performance.now();
  const b = exhaustive(a, limit);
  const u = performance.now();
  const g = greedy(a).length;
  const v = performance.now();
  if (b.complete) assert.equal(b.best,g);
  else assert.ok(b.best <= g);
  console.log(label, a.length, 'tasks');
  console.log('  Brute force', (u-t).toFixed(2), 'ms', b);
  console.log('  Greedy', (v-u).toFixed(2), 'ms', g, 'tasks');
}
compare('All overlapping', Array.from({length:10000},(_,i)=>({start:i,end:10001})));
compare('Mixed, brute force capped at 50 million attempts', sample(10000,100000), 50000000);
// Earliest finish leaves at least as much time for every remaining task as
// the first choice of an optimal schedule. Repeat this exchange on the suffix.
// Greedy is exact for this unweighted problem and runs in O(n log n).

// Example run on Node 24 (timings vary by machine)
// 15 small cross-checks passed. On the 10,000 overlapping tasks, both
// found 1. Exhaustive search took 1948.07 ms and greedy took 0.69 ms.
// On the 10,000 mixed tasks, the cap stopped enumeration after 2156.18 ms
// with a lower bound of 2858. Greedy finished in 2.78 ms and selected 3557.
// The first case is unusually favorable for pruning. The second measurement
// is a time to the cap, not a time to finish enumerating all valid schedules.
