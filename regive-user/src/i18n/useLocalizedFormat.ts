import { useLocale } from 'next-intl';
import { formatDate, formatDateTime, formatVND } from '@/lib/format';

export function useLocalizedFormat() {
  const language = useLocale();
  const locale = language === 'vi' ? 'vi-VN' : 'en-US';

  return {
    locale,
    formatVND: (amount?: number | null) => formatVND(amount, locale),
    formatDate: (value?: string | null) => formatDate(value, locale),
    formatDateTime: (value?: string | null) => formatDateTime(value, locale),
    formatCompact: (value: number) => new Intl.NumberFormat(locale, {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value),
    formatMonth: (value: Date) => new Intl.DateTimeFormat(locale, { month: 'short' }).format(value),
  };
}
