export function formatCurrency(value, compact = false) {
  const num = Number(value);
  if (Number.isNaN(num)) return '—';

  if (compact && num >= 100000) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(num);
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatPercent(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return '—';
  return `${num.toFixed(2)}%`;
}

export function formatTime(date = new Date()) {
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
