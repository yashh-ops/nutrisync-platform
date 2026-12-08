import { METRIC_LABELS, formatMetric } from '../../utils/measurements.js';

export const GOAL_TYPE_OPTIONS = [
  { value: 'nutrition_days', label: 'Log my food on some days each week' },
  { value: 'hydration_days', label: 'Reach my water target on some days each week' },
  { value: 'workouts_per_week', label: 'Complete some workouts each week' },
  { value: 'measurement_target', label: 'Reach a body measurement or weight' },
];
export const GOAL_TARGET_MAX = { nutrition_days: 7, hydration_days: 7, workouts_per_week: 14 };

export function goalTitle(goal, preferences) {
  const n = goal.target;
  if (goal.type === 'nutrition_days') return `Log your food on ${n} ${n === 1 ? 'day' : 'days'} a week`;
  if (goal.type === 'hydration_days') return `Reach your water target on ${n} ${n === 1 ? 'day' : 'days'} a week`;
  if (goal.type === 'workouts_per_week') return `Complete ${n} ${n === 1 ? 'workout' : 'workouts'} a week`;
  return `Reach ${formatMetric(goal.metric, n, preferences)} (${METRIC_LABELS[goal.metric].toLowerCase()})`;
}

export const RATE_UNIT_WORD = { nutrition_days: 'days with food logged', hydration_days: 'days at your water target', workouts_per_week: 'workouts' };
