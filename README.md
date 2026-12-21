# Choosing and Defending the Best Algorithm

Selecting the largest number of non-overlapping delivery tasks for one driver, comparing a brute-force solution with a greedy one. Written in JavaScript (Node.js).

Run it with:

```
node scheduling.js
```

## 1. Implementations

- `bruteForce(tasks)`: tries every subset of tasks and keeps the largest one with no overlaps. Time O(2ⁿ · n log n), space O(n).
- `greedy(tasks)`: sorts tasks by end time and always takes the next task that starts after the last chosen one ends. Time O(n log n), space O(n).

## 2. Results

On the sample input, both algorithms pick 4 tasks: `[1,3] [4,6] [6,7] [8,10]`.

Timings from my run:

| n | Brute force | Greedy | Same result |
|---|---|---|---|
| 10 | 0.67 ms | 0.012 ms | yes |
| 15 | 9.95 ms | 0.009 ms | yes |
| 20 | 403 ms | 0.010 ms | yes |
| 22 | 1,516 ms | 0.010 ms | yes |
| 10,000 | not feasible (2¹⁰⁰⁰⁰ subsets) | 4 ms | — |

## 3. Comparison

**Speed on large inputs.** Greedy is far faster. Brute force doubles its work with every task added, so at 22 tasks it already takes over a second and 10,000 tasks would never finish. Greedy only needs one sort and one pass, so it handles 10,000 tasks in a few milliseconds.

**Maintenance and scaling.** Greedy is easier to maintain: it's about ten lines, with no recursion or pruning to reason about. Its running time grows almost linearly, so it scales with the platform.

**Memory.** Both use O(n) memory. Brute force holds a recursion stack and the current subset. Greedy holds a sorted copy of the tasks and the chosen list. The real cost of brute force is time, not memory.

## 4. Recommendation

I recommend the **greedy algorithm** for the final system. The platform works in real time and has to handle thousands of tasks per second, which only greedy can do. It is also provably optimal for this problem: picking the task that ends earliest always leaves the most room for the tasks after it, so it never selects fewer tasks than brute force.

Brute force can still be useful as a test oracle on small inputs, to check that greedy gives the right answer. It would also be needed if the problem changed so that greedy stops being optimal. For example, if tasks had different values and the goal was to maximise total value, greedy would no longer work, and an exhaustive or dynamic programming approach would be needed.

## 5. Bonus: edge cases

| Case | Brute force | Greedy |
|---|---|---|
| All tasks overlapping | 1 | 1 |
| No tasks overlapping | 12 | 12 |
| Same start time | 1 | 1 |
| Same end time | 1 | 1 |
| Touching ends (`[1,2] [2,3] [3,4]`) | 3 | 3 |
| Empty list | 0 | 0 |

Both algorithms give the same answer in every case. Only brute force fails to scale: it becomes unusable somewhere past about 25 tasks.
