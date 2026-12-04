import { fromKg, round1, toKg } from './units.js';

export const METRIC_LABELS = { weight: 'Weight', waist: 'Waist', chest: 'Chest', hips: 'Hips', arm: 'Arm', thigh: 'Thigh', body_fat: 'Body fat' };
// Allowed values in the stored units (kg, cm, %), same as the API.
export const METRIC_LIMITS = { weight: [20, 500], waist: [30, 250], chest: [40, 250], hips: [40, 250], arm: [10, 100], thigh: [20, 150], body_fat: [3, 60] };

const CM_PER_INCH = 2.54;

// Weight follows the weight unit, lengths follow the height unit (cm, or inches for ft/in), body fat is always %.
export function unitFor(metric, preferences = {}) {
  if (metric === 'weight') return preferences.weightUnit === 'lb' ? 'lb' : 'kg';
  if (metric === 'body_fat') return '%';
  return preferences.heightUnit === 'ft_in' ? 'in' : 'cm';
}

export function toDisplay(metric, stored, preferences) {
  const unit = unitFor(metric, preferences);
  if (unit === 'lb') return fromKg(stored, 'lb');
  if (unit === 'in') return round1(stored / CM_PER_INCH);
  return round1(stored);
}

export function toStored(metric, shown, preferences) {
  const unit = unitFor(metric, preferences);
  if (unit === 'lb') return Math.round(toKg(shown, 'lb') * 100) / 100;
  if (unit === 'in') return Math.round(shown * CM_PER_INCH * 10) / 10;
  return shown;
}

export const formatMetric = (metric, stored, preferences) => `${toDisplay(metric, stored, preferences)} ${unitFor(metric, preferences)}`;
// A change keeps its sign: "-0.6 kg", "+1.2 cm".
export const formatChange = (metric, change, preferences) => `${change > 0 ? '+' : ''}${formatMetric(metric, change, preferences)}`.replace('+-', '-');

// Allowed range expressed in the unit the user types in (for validation messages).
export function displayLimits(metric, preferences) {
  const [min, max] = METRIC_LIMITS[metric];
  return [toDisplay(metric, min, preferences), toDisplay(metric, max, preferences)];
}
