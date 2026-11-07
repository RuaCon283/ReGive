import { useTranslations } from "next-intl";
import React from 'react';
import { Tag } from 'antd';
import { CheckCircle2, Clock, AlertCircle, RefreshCw, XCircle } from 'lucide-react';
type StatusType =
  | 'donation'
  | 'volunteer'
  | 'support'
  | 'order'
  | 'payment'
  | 'campaign'
  | 'product';
interface StatusBadgeProps {
  type: StatusType;
  status?: string;
  className?: string;
}



export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const translate = useTranslations("ui");
  const STATUS_CONFIG: Record<
    string,
    { label: string; color: string; icon?: React.ReactNode }
  > = {
    // Common
    pending: { label: translate("pendingReviewProcessing_1459"), color: 'orange', icon: <Clock className="w-3 h-3 mr-1 inline" /> },
    processing: { label: translate("processing_1460"), color: 'blue', icon: <RefreshCw className="w-3 h-3 mr-1 inline animate-spin" /> },
    completed: { label: translate("complete_546"), color: 'green', icon: <CheckCircle2 className="w-3 h-3 mr-1 inline" /> },
    rejected: { label: translate("rejected_1461"), color: 'red', icon: <XCircle className="w-3 h-3 mr-1 inline" /> },
    cancelled: { label: translate("cancelled_676"), color: 'default', icon: <XCircle className="w-3 h-3 mr-1 inline" /> },

    // Volunteer & Support
    approved: { label: translate("approved_182"), color: 'green', icon: <CheckCircle2 className="w-3 h-3 mr-1 inline" /> },
    in_progress: { label: translate("supportInProgress_798"), color: 'cyan', icon: <RefreshCw className="w-3 h-3 mr-1 inline animate-spin" /> },

    // Order
    paid: { label: translate("paid_669"), color: 'cyan', icon: <CheckCircle2 className="w-3 h-3 mr-1 inline" /> },
    shipped: { label: translate("shipped_673"), color: 'purple', icon: <RefreshCw className="w-3 h-3 mr-1 inline" /> },

    // Payment
    success: { label: translate("successful_1462"), color: 'green', icon: <CheckCircle2 className="w-3 h-3 mr-1 inline" /> },
    failed: { label: translate("failed_1463"), color: 'red', icon: <AlertCircle className="w-3 h-3 mr-1 inline" /> },

    // Campaign
    active: { label: translate("fundraising_1464"), color: 'green' },
    closed: { label: translate("ended_139"), color: 'default' },
    draft: { label: translate("draft_1465"), color: 'default' },

    // Product Condition
    new: { label: translate("brandNew_321"), color: 'green' },
    like_new: { label: translate("likeNew_322"), color: 'cyan' },
    good: { label: translate("good_352"), color: 'blue' },
    fair: { label: translate("fairCondition_324"), color: 'gold' },
    poor: { label: translate("used_1466"), color: 'default' },
    damaged: { label: translate("damaged_1467"), color: 'red' },
  };

  if (!status) return null;
  const cfg = STATUS_CONFIG[status.toLowerCase()] || {
    label: status,
    color: 'default',
  };

  return (
    <Tag color={cfg.color} className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full ${className || ''}`}>
      {cfg.icon}
      {cfg.label}
    </Tag>
  );
};
