'use client';

import { useTranslations } from "next-intl";
import React from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { Role } from '@/types';
import { Result, Button } from 'antd';
import Link from 'next/link';

interface RoleGuardProps {
  allowedRoles: Role[];
  children: React.ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({
  allowedRoles,
  children,
  fallbackTitle: providedFallbackTitle,
  fallbackMessage: providedFallbackMessage,
}) => {
  const translate = useTranslations("ui");
  const fallbackTitle = providedFallbackTitle ?? translate("accessDenied_1455");
  const fallbackMessage = providedFallbackMessage ?? translate("thisFeatureIsAvailableOnlyToUsersWithThe_1456");

  const { user } = useAuthStore();

  if (!user || !allowedRoles.includes(user.role)) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4">
        <Result
          status="403"
          title={fallbackTitle}
          subTitle={fallbackMessage}
          extra={
            <Link href="/">
              <Button type="primary" className="bg-p-s600">

                {translate("backToHome_1105")}
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  return <>{children}</>;
};
