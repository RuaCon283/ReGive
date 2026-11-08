export function formatVND(amount?: number | null, locale = 'vi-VN'): string {
  const value = amount === undefined || amount === null || isNaN(amount) ? 0 : amount;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(dateStr?: string | null, locale = 'vi-VN'): string {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    return new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(d);
  } catch {
    return dateStr;
  }
}

export function formatDateTime(dateStr?: string | null, locale = 'vi-VN'): string {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    return new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return dateStr;
  }
}

export function calculateProgress(raised: number = 0, target: number = 0): number {
  if (!target || target <= 0) return 0;
  const p = Math.round((raised / target) * 100);
  return Math.min(p, 100);
}
