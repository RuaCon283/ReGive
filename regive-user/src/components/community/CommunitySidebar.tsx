
'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import {
  Newspaper,
  HeartHandshake,
  ShoppingBag,
  Bell,
  HandHeart,
  UserRound,
  LogIn,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';

export const CommunitySidebar: React.FC = () => {
  const translate = useTranslations('ui');
  const { user } = useAuthStore();

  const menuItems = [
    {
      label: translate('communityFeed'),
      href: '/community',
      icon: Newspaper,
      active: true,
    },
    {
      label: translate('communityCampaigns'),
      href: '/campaigns',
      icon: HeartHandshake,
    },
    {
      label: translate('communityVolunteers'),
      href: '/me/volunteers',
      icon: HandHeart,
      requiresAuth: true,
    },
    {
      label: translate('communityMarketplace'),
      href: '/marketplace',
      icon: ShoppingBag,
    },
    {
      label: translate('communityNotifications'),
      href: '/notifications',
      icon: Bell,
      requiresAuth: true,
    },
  ];

  return (
    <aside className="space-y-5">

      {/* ── User Profile ── */}
      {user ? (
        <Link
          href="/profile"
          className="flex items-center gap-3 p-3 rounded-2xl hover:bg-white transition-colors no-underline"
        >
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-p-s100 to-p-s200 text-p-s700 font-black flex items-center justify-center shrink-0">
            {user.fullName.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="text-sm font-bold text-n-s900 truncate">
              {user.fullName}
            </p>
            <p className="text-xs text-n-s500">
              {translate('communityProfile')}
            </p>
          </div>
        </Link>
      ) : (
        <Link
          href="/login"
          className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-n-s200 no-underline"
        >
          <div className="w-11 h-11 rounded-full bg-p-s100 flex items-center justify-center text-p-s600">
            <UserRound className="w-5 h-5" />
          </div>

          <span className="text-sm font-semibold text-n-s700 flex-1">
            {translate('communityLogin')}
          </span>

          <LogIn className="w-4 h-4 text-p-s600" />
        </Link>
      )}

      {/* ── Navigation Menu ── */}
      <nav className="space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={
                item.requiresAuth && !user
                  ? '/login'
                  : item.href
              }
              className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold no-underline transition-all duration-200 ${
                item.active
                  ? 'bg-p-s100 text-p-s700'
                  : 'text-n-s700 hover:bg-white hover:text-p-s600'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0 text-p-s600" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-n-s200 pt-5 px-3">
        <p className="text-xs font-bold text-n-s500 uppercase tracking-wider mb-3">
          ReGive Community
        </p>

        <p className="text-xs leading-relaxed text-n-s500">
          {translate('communityDescription')}
        </p>

        <p className="text-xs text-n-s400 mt-4">
          © {new Date().getFullYear()} ReGive
        </p>
      </div>

    </aside>
  );
};
