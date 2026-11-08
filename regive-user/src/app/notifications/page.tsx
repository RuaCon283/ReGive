'use client';

import { useTranslations } from "next-intl";
import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Button, Alert, Tag } from 'antd';
import { CheckCheck, CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import { notificationService } from '@/services/notificationService';
import { Notification } from '@/types';
import { useLocalizedFormat } from "@/i18n/useLocalizedFormat";
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { TableSkeleton } from '@/components/shared/LoadingSkeleton';
import { EmptyState } from '@/components/shared/EmptyState';

export default function NotificationsPage() {
  const { formatDateTime } = useLocalizedFormat();
  const translate = useTranslations("ui");

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unreadOnly, setUnreadOnly] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await notificationService.listMine(unreadOnly ? { unread: true } : undefined);
      setNotifications(data);
    } catch (err: any) {
      setError(err.message || translate("unableToLoadNotifications_1012"));
    } finally {
      setLoading(false);
    }
  }, [translate, unreadOnly]);

  useEffect(() => {
    fetchNotifications();
  }, [unreadOnly, fetchNotifications]);

  const handleMarkRead = async (id: string) => {
    try {
      await notificationService.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const getNotificationLink = (n: Notification) => {
    if (n.type === 'donation') return '/me/donations';
    if (n.type === 'volunteer') return '/me/volunteers';
    if (n.type === 'order') return '/me/orders';
    if (n.type === 'support') return '/me/support-requests';
    return '/me/dashboard';
  };

  return (
    <DashboardLayout
      title={translate("yourNotifications_1013")}
      subtitle={translate("updatesOnYourDonationsVolunteeringAndOrders_1014")}
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-3">
            <Button
              size="small"
              onClick={() => setUnreadOnly(!unreadOnly)}
              className={unreadOnly ? 'border-p-s600 text-p-s700 bg-p-s50' : ''}
            >
              {unreadOnly ? translate("viewAll_434") : translate("unreadOnly_1015")}
            </Button>
            <Button
              size="small"
              icon={<CheckCheck className="w-3.5 h-3.5" />}
              onClick={handleMarkAllRead}
            >

              {translate("markAllAsRead_1016")}
            </Button>
          </div>

        {error && <Alert message={translate("error_59")} description={error} type="error" showIcon />}

        {loading ? (
          <TableSkeleton rows={4} />
        ) : notifications.length === 0 ? (
          <EmptyState
            title={translate("noNewNotifications_1017")}
            description={translate("youReAllCaughtUp_1018")}
          />
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => {
              const link = getNotificationLink(n);
              return (
                <div
                  key={n._id}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                    n.isRead
                      ? 'bg-white border-gray-100 text-gray-700'
                      : 'bg-p-s50/40 border-p-s200 text-gray-900 shadow-xs'
                  }`}
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-gray-900">{n.title}</span>
                      {!n.isRead && (
                        <span className="w-2 h-2 rounded-full bg-p-s600 shrink-0" />
                      )}
                      <Tag color="cyan" className="text-[10px] uppercase font-bold px-1.5 py-0">
                        {n.type}
                      </Tag>
                    </div>

                    <p className="text-xs text-gray-600 leading-relaxed">{n.message}</p>

                    <div className="flex items-center gap-4 text-[11px] text-gray-400 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatDateTime(n.createdAt)}</span>
                      </span>

                      <Link
                        href={link}
                        className="inline-flex items-center gap-1 text-p-s700 font-semibold hover:underline"
                        onClick={() => !n.isRead && handleMarkRead(n._id)}
                      >
                        <span>{translate("viewDetails_772")}</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>

                  {!n.isRead && (
                    <Button
                      type="text"
                      size="small"
                      onClick={() => handleMarkRead(n._id)}
                      title={translate("markAsRead_1019")}
                      className="text-xs text-gray-400 hover:text-p-s600 shrink-0"
                    >

                      {translate("read_1020")}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
