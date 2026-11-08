'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { setUserLocale } from '@/i18n/actions';
import { locales } from '@/i18n/config';

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const currentLocale = useLocale();
  const translate = useTranslations('common');
  const [pending, startTransition] = useTransition();

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>): void => {
    const nextLocale = event.target.value as (typeof locales)[number];
    if (nextLocale && nextLocale !== currentLocale) {
      startTransition(async () => {
        await setUserLocale(nextLocale);
      });
    }
  };

  return (
    <select
      value={currentLocale}
      onChange={handleChange}
      disabled={pending}
      aria-busy={pending}
      className="rounded-xl border border-n-s200 bg-white px-3 py-1.5 text-sm font-semibold text-n-s700 shadow-sm outline-none transition focus:border-p-s300/60 focus:shadow-md"
      aria-label={translate('langChange')}
      title={translate(currentLocale)}
    >
      {locales.map((locale) => (
        <option key={locale} value={locale}>
          {compact ? locale.toUpperCase() : translate(locale)}
        </option>
      ))}
    </select>
  );
}

