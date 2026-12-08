// The API always stores kilograms and centimetres. These helpers convert for display and input.
const KG_PER_LB = 0.45359237;
const CM_PER_INCH = 2.54;

export const round1 = (n) => Math.round(n * 10) / 10;

export const toKg = (value, unit) => (unit === 'lb' ? value * KG_PER_LB : value);
export const fromKg = (kg, unit) => round1(unit === 'lb' ? kg / KG_PER_LB : kg);

export const feetInchesToCm = (feet, inches) => (feet * 12 + inches) * CM_PER_INCH;

export function cmToFeetInches(cm) {
  const totalInches = Math.round(cm / CM_PER_INCH);
  return { feet: Math.floor(totalInches / 12), inches: totalInches % 12 };
}

// Water is stored in millilitres; screens can show US fluid ounces if the user prefers.
const ML_PER_FL_OZ = 29.5735;

export const mlToUnit = (ml, unit) => (unit === 'fl_oz' ? round1(ml / ML_PER_FL_OZ) : ml);
export const unitToMl = (value, unit) => Math.round(unit === 'fl_oz' ? value * ML_PER_FL_OZ : value);
export const volumeLabel = (unit) => (unit === 'fl_oz' ? 'fl oz' : 'ml');
export const formatVolume = (ml, unit) => `${mlToUnit(ml, unit).toLocaleString()} ${volumeLabel(unit)}`;

// Imperial units an admin can switch off (see the "imperialUnitsEnabled" platform setting).
export const IMPERIAL_UNITS = ['lb', 'ft_in', 'fl_oz'];

// Hides imperial choices when the setting is off, but never hides the unit the person is already using
// (so their own selection still displays correctly). The server enforces the same rule.
export function availableUnitOptions(options, current, settings) {
  if (settings?.imperialUnitsEnabled !== false) return options;
  return options.filter((o) => !IMPERIAL_UNITS.includes(o.value) || o.value === current);
}
