// goals.js
// Pure goal logic. No Firebase, no HTML here, only simple functions.

// Goals in order. The page shows the first goal that is not completed yet.
export const GOALS = [100, 1000, 10000];

// The total can never go above the last goal.
export const MAX_TOTAL = GOALS[GOALS.length - 1];

// Returns the goal that should be shown for the given total.
// Example: 0 -> 100, 150 -> 1000, 5000 -> 10000
export function getCurrentGoal(total) {
  for (const goal of GOALS) {
    if (total < goal) {
      return goal;
    }
  }
  // All goals completed: keep showing the last goal.
  return GOALS[GOALS.length - 1];
}

// True when the final goal (10,000) is reached.
export function isAllCompleted(total) {
  return total >= GOALS[GOALS.length - 1];
}

// Progress bar percentage (0 to 100) based on the total and current goal.
// Example: total 150, goal 1000 -> 15
export function getProgressPercent(total) {
  const goal = getCurrentGoal(total);
  return Math.min(100, Math.floor((total / goal) * 100));
}

// Returns the goals that were crossed when the total moved from oldTotal to newTotal.
// Example: (80, 300) -> [100]   (95, 1200) -> [100, 1000]
export function getCrossedGoals(oldTotal, newTotal) {
  return GOALS.filter((goal) => oldTotal < goal && newTotal >= goal);
}