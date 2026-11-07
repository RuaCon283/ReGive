'use client';

import { useTranslations } from "next-intl";
import { Alert } from 'antd';
import Link from 'next/link';
import { useAuthStore } from '@/store/useAuthStore';

/**
 * Banner nhắc xác thực email cho user đã đăng nhập nhưng chưa verify.
 * Hiển thị ở các luồng donate / buy / volunteer. Không chặn thao tác
 * (backend hiện chưa enforce), chỉ nudge + dẫn link xác thực.
 */
export function VerifyEmailNotice() {
  const translate = useTranslations("ui");

  const { user } = useAuthStore();

  if (!user || user.isEmailVerified) return null;

  return (
    <Alert
      type="warning"
      showIcon
      message={translate("yourEmailIsNotVerified_1468")}
      description={
        <span>

          {translate("youCanStillSubmitRequestsButPlease_1469")}{' '}
          <Link href="/verify-email" className="font-bold text-p-s600 hover:text-p-s700 underline">

            {translate("verifyYourEmailHere_1470")}
          </Link>{' '}

          {translate("toReceiveReceiptsDonationAndOrderUpdatesByEmail_1471")}
        </span>
      }
    />
  );
}
