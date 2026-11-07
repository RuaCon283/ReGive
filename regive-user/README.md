This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Localization

The app supports Vietnamese (`vi`, the default) and English (`en`). The language
switcher in the public header and dashboard saves the selection in the `locale`
cookie for one year. Routes stay the same when switching languages.

Interface messages live in `src/locales/vi/ui.json` and `src/locales/en/ui.json`.
Use `useTranslations('ui')` in components and `getTranslations('ui')` in async
server functions. Keep message keys and interpolation parameters identical in
both languages. Pass dynamic values as message parameters instead of building
translated sentences with string concatenation.

Use `useLocalizedFormat` from `src/i18n/useLocalizedFormat.ts` for currency, dates,
times, compact numbers and month labels. VND remains the currency in both languages.
Ant Design controls and page metadata follow the selected language. Campaign
stories, item descriptions and other user/API content remain in their original
language.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
