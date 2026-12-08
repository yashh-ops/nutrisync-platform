// 1250 g -> "1.25 kg", 800 ml -> "800 ml"
export function formatAmount(quantity, unit) {
  if (quantity >= 1000) return `${Math.round((quantity / 1000) * 100) / 100} ${unit === 'ml' ? 'l' : 'kg'}`;
  return `${quantity} ${unit}`;
}

export const formatMinutes = (minutes) => {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
};
