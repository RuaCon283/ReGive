import { useTranslations } from "next-intl";
import React from 'react';
import Link from 'next/link';
import { Heart, ShieldCheck, Mail, Phone, MapPin, Sprout } from 'lucide-react';

export const AppFooter: React.FC = () => {
  const translate = useTranslations("ui");

  return (
    <footer className="bg-white text-n-s600 pt-16 pb-10 relative overflow-hidden border-t border-n-s100">
      {/* Decorative blobs */}
      <div
        className="absolute -top-16 -right-16 w-60 h-60 rounded-full bg-[radial-gradient(circle,rgba(24,201,255,0.16)_0%,transparent_70%)] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-10 -left-10 w-44 h-44 rounded-full bg-[radial-gradient(circle,rgba(107,211,243,0.14)_0%,transparent_70%)] pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-n-s100">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center gap-3 no-underline mb-4 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-p-s500 to-p-s400 flex items-center justify-center shadow-lg shadow-p-s500/25 group-hover:scale-105 transition-transform">
                <Heart className="w-6 h-6 fill-white text-white" />
              </div>
              <span className="font-bold text-2xl text-n-s900 tracking-tight">
                Re<span className="text-p-s600">Give</span>
              </span>
            </Link>

            <p className="text-sm leading-relaxed text-n-s500 max-w-sm mb-5">

              {translate("regiveIsATransparentCircularGivingPlatformConnectingDonors_1378")}
            </p>

            {/* Trust Badges */}
            <div className="flex flex-wrap gap-2.5">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-p-s100 border border-p-s200 text-p-s700 text-xs font-bold">
                <ShieldCheck className="w-4 h-4" />

                {translate("100FinancialTransparency_1379")}
              </div>
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-i-s100 border border-i-s200 text-i-s700 text-xs font-bold">
                <Sprout className="w-4 h-4" />

                {translate("circularEconomy_1380")}
              </div>
            </div>
          </div>

          {/* Khám phá */}
          <div>
            <h4 className="font-bold text-sm text-n-s900 tracking-wider uppercase mb-5">

              {translate("explore_1381")}
            </h4>
            <ul className="list-none p-0 m-0 flex flex-col gap-3">
              {[
                { href: '/campaigns', label: translate("fundraisingCampaigns_1382") },
                { href: '/marketplace', label: translate("givingMarketplace_1383") },
                { href: '/transparency', label: translate("transparencyLedger_1384"), highlight: true },
                { href: '/campaigns', label: translate("volunteerRegistration_942") },
                { href: '/support/new', label: translate("supportRequests_466") },
              ].map((item) => (
                <li key={item.href + item.label}>
                  <Link
                    href={item.href}
                    className={`text-sm no-underline transition-colors ${
                      item.highlight
                        ? 'text-p-s600 font-bold hover:text-p-s700'
                        : 'text-n-s500 font-medium hover:text-p-s600'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Về ReGive */}
          <div>
            <h4 className="font-bold text-sm text-n-s900 tracking-wider uppercase mb-5">

              {translate("aboutRegive_1385")}
            </h4>
            <ul className="list-none p-0 m-0 flex flex-col gap-3">
              {[
                { href: '/about', label: translate("ourMission_1386") },
                { href: '/faq', label: translate("frequentlyAskedQuestions_642") },
                { href: '/policy', label: translate("policiesTerms_1387") },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-n-s500 font-medium no-underline hover:text-p-s600 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Liên hệ */}
          <div>
            <h4 className="font-bold text-sm text-n-s900 tracking-wider uppercase mb-5">

              {translate("contactSupport_1388")}
            </h4>
            <ul className="list-none p-0 m-0 flex flex-col gap-3.5">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-p-s500" />
                <span className="text-sm text-n-s500">{translate("hanoiHoChiMinhCityVietnam_1389")}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 shrink-0 text-i-s500" />
                <span className="text-sm text-n-s500">vanvu283tg@gmail.com</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 shrink-0 text-sec-s600" />
                <span className="text-sm text-n-s500">{translate("19008888TollFree_1390")}</span>
              </li>
            </ul>

            {/* CTA mini */}
            <Link
              href="/campaigns"
              className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-full bg-p-s500 hover:bg-p-s600 text-white text-xs font-bold no-underline shadow-md shadow-p-s500/30 transition-colors"
            >
              <Heart className="w-3.5 h-3.5 fill-white" />

              {translate("donateNow_1391")}
            </Link>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-7 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-n-s400 m-0">
            © {new Date().getFullYear()}{' '}
            <span className="text-p-s600 font-bold">ReGive</span>  {translate("platformSharingKindnessTogether_1392")}
          </p>
          <p className="text-xs text-n-s500 m-0">

            {translate("capstone2ProjectRegiveCommunityPlatform_1393")}
          </p>
        </div>
      </div>
    </footer>
  );
};
