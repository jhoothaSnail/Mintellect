export const currency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export const dateText = (value) =>
  value
    ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value))
    : '';

export const pct = (spent, budget) => {
  const total = Number(budget || 0);
  if (!total) return 0;
  return Math.min(100, Math.round((Number(spent || 0) / total) * 100));
};
