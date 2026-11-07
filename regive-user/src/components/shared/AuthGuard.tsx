'use client';

import { useTranslations } from "next-intl";
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { Spin } from 'antd';

interface AuthGuardProps {
  children: React.ReactNode;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const translate = useTranslations("ui");

  const router = useRouter();
  const { user, loading, initialized, loadUser } = useAuthStore();

  useEffect(() => {
    if (!initialized) {
      loadUser();
    }
  }, [initialized, loadUser]);

  useEffect(() => {
    if (initialized && !loading && !user) {
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
    }
  }, [initialized, loading, user, router]);

  if (!initialized || loading || !user) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center p-8">
        <Spin size="large" />
        <p className="mt-4 text-sm text-gray-500">{translate("checkingSignInDetails_1412")}</p>
      </div>
    );
  }

  return <>{children}</>;
};
