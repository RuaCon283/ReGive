'use client';
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Alert, Button, Input, Modal, Steps, message } from 'antd';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  FileText,
  Hash,
  Info,
  MapPin,
  Package,
  Phone,
  Receipt,
  ShoppingBag,
  Truck,
  UserRound,
  Wallet,
  XCircle,
} from 'lucide-react';
import { orderService } from '@/services/orderService';
import { paymentService } from '@/services/paymentService';
import { Order, OrderStatus } from '@/types';
import { useLocalizedFormat } from "@/i18n/useLocalizedFormat";
import { getErrorMessage } from '@/lib/errors';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { DetailSkeleton } from '@/components/shared/LoadingSkeleton';
import { Timeline, TimelineItem } from '@/components/shared/Timeline';
import {
  CodeChip,
  DetailBreadcrumb,
  DetailSection,
  InfoRow,
  InlineEmpty,
  StatTile,
} from '@/components/shared/DetailPrimitives';


export default function OrderDetailPage() {
  const { formatDateTime, formatVND } = useLocalizedFormat();
  const translate = useTranslations("ui");
  const ORDER_STEPS: { key: OrderStatus; title: string; description: string }[] = [
    {
      key: 'pending',
      title: translate("awaitingPayment_667"),
      description: translate("yourOrderHasBeenCreatedAndIsAwaitingPayment_668"),
    },
    {
      key: 'paid',
      title: translate("paid_669"),
      description: translate("regiveHasReceivedPaymentForTheOrder_670"),
    },
    {
      key: 'processing',
      title: translate("preparing_671"),
      description: translate("itemsAreBeingInspectedAndPacked_672"),
    },
    {
      key: 'shipped',
      title: translate("shipped_673"),
      description: translate("yourOrderHasBeenHandedToTheShippingProvider_674"),
    },
    {
      key: 'completed',
      title: translate("complete_546"),
      description: translate("yourOrderHasBeenDeliveredSuccessfully_675"),
    },
  ];

  const ORDER_STATUS_LABEL: Record<string, string> = {
    pending: translate("awaitingPayment_667"),
    paid: translate("paid_669"),
    processing: translate("preparing_671"),
    shipped: translate("shipped_673"),
    completed: translate("complete_546"),
    cancelled: translate("cancelled_676"),
  };

  const getStepIndex = (status: string): number => {
    if (status === 'cancelled') return -1;
    const index = ORDER_STEPS.findIndex((step) => step.key === status);
    return index >= 0 ? index : 0;
  };

  const getProductRef = (item: Order['items'][number]) =>
    item.product && typeof item.product === 'object' ? item.product : null;

  const params = useParams();
  const id = params?.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setError(null);
        const detail = await orderService.getById(id);
        if (!cancelled) setOrder(detail);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, translate("unableToLoadOrderDetails_677")));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id, translate]);

  const handlePayNow = async () => {
    if (!order) return;
    try {
      setPaying(true);

      let paymentId = '';
      let checkoutUrl: string | undefined;

      if (typeof order.payment === 'object' && order.payment) {
        paymentId = order.payment._id || '';
      } else {
        const created = await paymentService.create({ purpose: 'order', orderId: order._id });
        paymentId = created.id || created._id;
        checkoutUrl = created.checkoutUrl;
      }

      window.location.href = checkoutUrl || `/payments/${paymentId}/checkout`;
    } catch (err) {
      message.error(getErrorMessage(err, translate("unableToCreateAPaymentSessionForThisOrder_646")));
      setPaying(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!order) return;
    try {
      setCancelling(true);
      await orderService.cancelOrder(order._id, cancelReason.trim() || undefined);
      // Backend trả về order chưa populate (items.product, buyer, payment) nên phải tải lại chi tiết.
      const refreshed = await orderService.getById(order._id);
      setOrder(refreshed);
      setCancelOpen(false);
      setCancelReason('');
      message.success(translate("orderCancelledSuccessfully_647"));
    } catch (err) {
      message.error(getErrorMessage(err, translate("unableToCancelTheOrder_648")));
    } finally {
      setCancelling(false);
    }
  };

  const buyer = order && typeof order.buyer === 'object' ? order.buyer : null;
  const payment = order && typeof order.payment === 'object' ? order.payment : null;
  const referenceCode = order ? order.orderCode : '';
  const itemCount = order?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const subtotal = order?.items?.reduce((sum, item) => sum + item.price * item.quantity, 0) || 0;
  const shippingFee = order ? Math.max(order.totalAmount - subtotal, 0) : 0;
  const canPay = order?.status === 'pending';
  const canCancel = order?.status === 'pending';
  const currentStep = order ? getStepIndex(order.status) : 0;

  const stepItems = (() => {
    const historyMap: Record<string, { at?: string; note?: string }> = {};
    order?.statusHistory?.forEach((entry) => {
      if (!historyMap[entry.status]) {
        historyMap[entry.status] = { at: entry.at, note: entry.note };
      }
    });

    return ORDER_STEPS.map((step) => {
      const history = historyMap[step.key];
      return {
        title: step.title,
        description: (
          <span className="text-xs leading-relaxed">
            {step.description}
            {history?.at && (
              <span className="block text-[11px] text-gray-400 mt-0.5 font-mono">
                {formatDateTime(history.at)}
              </span>
            )}
          </span>
        ),
      };
    });
  })();

  const historyItems: TimelineItem[] = (() => {
    if (!order?.statusHistory?.length) return [];
    return [...order.statusHistory]
      .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())
      .map((entry) => ({
        phase: ORDER_STATUS_LABEL[entry.status] || entry.status,
        title: translate("changedTo_678", { value1: ORDER_STATUS_LABEL[entry.status] || entry.status }),
        description: entry.note || translate("orderStatusChangeRecorded_679"),
        date: formatDateTime(entry.at),
        status: 'completed' as const,
      }));
  })();

  if (loading) {
    return (
      <DashboardLayout title={translate("orderDetails_680")} subtitle={translate("loadingOrderDetails_681")}>
        <DetailSkeleton />
      </DashboardLayout>
    );
  }

  if (error || !order) {
    return (
      <DashboardLayout title={translate("orderDetails_680")}>
        <div className="max-w-2xl mx-auto py-8 space-y-4">
          <DetailBreadcrumb
            items={[
              { label: translate("home_199"), href: '/' },
              { label: translate("myOrders_682"), href: '/me/orders' },
              { label: translate("notFound_552") },
            ]}
          />
          <Alert
            type="error"
            showIcon
            message={translate("unableToDisplayThisOrder_683")}
            description={error || translate("orderDetailsNotFound_684")}
            className="rounded-2xl"
          />
          <Link href="/me/orders">
            <Button icon={<ArrowLeft className="w-4 h-4" />} className="rounded-xl">

              {translate("backToOrders_685")}
            </Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={translate("orderDetails_680")} subtitle={translate("order_686", { value1: referenceCode })}>
      <DetailBreadcrumb
        items={[
          { label: translate("home_199"), href: '/' },
          { label: translate("myOrders_682"), href: '/me/orders' },
          { label: referenceCode },
        ]}
      />

      {/* ── HERO ── */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-p-s900 to-p-s700 text-white shadow-xl shadow-p-s900/25">
        <div className="absolute -right-16 -top-20 w-64 h-64 rounded-full bg-p-s400/20 blur-2xl" />
        <div className="absolute -left-12 bottom-0 w-48 h-48 rounded-full bg-sec-s400/15 blur-2xl" />

        <div className="relative p-6 sm:p-8 grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-center">
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-white/15 border border-white/25 rounded-full px-2.5 py-1">
                <ShoppingBag className="w-3.5 h-3.5" />  {translate("marketplaceOrders_464")}
              </span>
              <StatusBadge type="order" status={order.status} />
            </div>

            <h1 className="text-2xl sm:text-3xl font-black leading-tight break-words font-mono">
              {order.orderCode}
            </h1>

            <p className="text-sm text-white/80 leading-relaxed max-w-2xl">
              {order.status === 'cancelled'
                ? translate("thisOrderWasCancelledYouCanPlaceAnotherOrder_687")
                : translate("yourOrderContainsItemsToBeDeliveredTo_688", { value1: itemCount, value2: order.shippingAddress || translate("theAddressYouProvided_689") })}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/75">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />  {translate("orderedOn_690")} {formatDateTime(order.createdAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5" /> {itemCount}  {translate("items_329")}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Hash className="w-3.5 h-3.5" /> {referenceCode}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 border border-white/20 backdrop-blur-sm p-5 space-y-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-white/70">

                {translate("totalPayment_691")}
              </p>
              <p className="text-3xl font-black mt-1 break-words">{formatVND(order.totalAmount)}</p>
              <p className="text-xs text-white/70 mt-1">
                {itemCount}  {translate("items_692")} {order.currency || 'VND'}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              {canPay && (
                <Button
                  size="large"
                  loading={paying}
                  icon={<CreditCard className="w-4 h-4" />}
                  onClick={handlePayNow}
                  className="w-full h-11 rounded-xl bg-white text-p-s800 hover:bg-white border-white font-bold"
                >
                  {payment ? translate("continueToPayment_565") : translate("payNow_514")}
                </Button>
              )}
              <Link href="/marketplace" className="block">
                <Button
                  size="large"
                  icon={<ShoppingBag className="w-4 h-4" />}
                  className="w-full h-11 rounded-xl bg-transparent !text-p-s800 !border-white/40 hover:!border-white font-bold"
                >

                  {translate("continueShopping_693")}
                </Button>
              </Link>
            </div>

            <p className="text-[11px] text-white/60 leading-relaxed flex items-start gap-1.5">
              <Truck className="w-3.5 h-3.5 mt-0.5 shrink-0" />

              {translate("ordersArePackedAndDeliveredWithin23Business_694")}
            </p>
          </div>
        </div>
      </section>

      {/* ── TIẾN ĐỘ ĐƠN HÀNG ── */}
      <DetailSection
        title={translate("orderProgress_695")}
        subtitle={translate("orderProcessingMilestonesAreUpdatedContinuously_696")}
        icon={<Truck className="w-4 h-4" />}
        extra={<StatusBadge type="order" status={order.status} />}
      >
        {order.status === 'cancelled' ? (
          <Alert
            type="error"
            showIcon
            message={translate("orderCancelled_697")}
            description={
              order.statusHistory?.find((entry) => entry.status === 'cancelled')?.note ||
              translate("theOrderWasCancelledAtYourRequestOrBecause_698")
            }
            className="rounded-xl"
          />
        ) : (
          <div className="pt-1 pb-2 overflow-x-auto">
            <Steps current={currentStep} items={stepItems} responsive className="min-w-[560px]" />
          </div>
        )}
      </DetailSection>

      {/* ── SỐ LIỆU NHANH ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <StatTile
          label={translate("status_568")}
          value={ORDER_STATUS_LABEL[order.status] || order.status}
          hint={
            order.status === 'cancelled'
              ? translate("thisOrderIsNoLongerValid_699")
              : translate("updatedInRealTime_700")
          }
          icon={<BadgeCheck className="w-4 h-4" />}
          tone={
            order.status === 'cancelled'
              ? 'rose'
              : order.status === 'completed'
                ? 'green'
                : 'amber'
          }
        />
        <StatTile
          label={translate("totalPayment_691")}
          value={formatVND(order.totalAmount)}
          hint={translate("subtotal_701", { value1: formatVND(subtotal) })}
          icon={<Wallet className="w-4 h-4" />}
          tone="primary"
        />
        <StatTile
          label={translate("quantity_114")}
          value={translate("items_570", { value1: itemCount })}
          hint={translate("productLines_702", { value1: order.items.length })}
          icon={<Package className="w-4 h-4" />}
          tone="sky"
        />
        <StatTile
          label={translate("orderDate_703")}
          value={formatDateTime(order.createdAt)}
          hint={translate("updated_576", { value1: formatDateTime(order.updatedAt) })}
          icon={<Calendar className="w-4 h-4" />}
          tone="slate"
        />
      </div>

      {/* ── NỘI DUNG CHI TIẾT ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          <DetailSection
            title={translate("orderItems_704")}
            subtitle={translate("productLinesItems_705", { value1: order.items.length, value2: itemCount })}
            icon={<Package className="w-4 h-4" />}
            extra={
              <span className="text-[11px] font-bold text-p-s700 bg-p-s50 border border-p-s200 rounded-full px-2.5 py-1">
                {formatVND(order.totalAmount)}
              </span>
            }
          >
            <div className="space-y-3">
              {order.items.map((item, index) => {
                const product = getProductRef(item);
                const productId = product?._id;
                const image = product?.images?.[0];

                return (
                  <div
                    key={`${item.name}-${index}`}
                    className="rounded-2xl border border-gray-100 bg-gray-50/40 p-3 sm:p-4 flex gap-3 sm:gap-4"
                  >
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-white border border-gray-100 shrink-0">
                      {image ? (
                        <img
                          src={image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                          <Package className="w-7 h-7" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-gray-900 leading-snug break-words">
                            {item.name}
                          </h3>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            {product?.status && (
                              <StatusBadge type="product" status={product.status} />
                            )}
                            {productId && (
                              <Link
                                href={`/marketplace/${productId}`}
                                className="text-[11px] font-bold text-p-s700 hover:underline inline-flex items-center gap-1"
                              >

                                {translate("viewProduct_706")}
                                <ExternalLink className="w-3 h-3" />
                              </Link>
                            )}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-black text-p-s700">
                            {formatVND(item.price * item.quantity)}
                          </p>
                          <p className="text-[11px] text-gray-400">
                            {formatVND(item.price)}  {translate("item_707")}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-gray-500 pt-1 border-t border-dashed border-gray-200">
                        <span>{translate("unitPriceQuantity_708")}</span>
                        <span className="font-semibold text-gray-700">
                          {formatVND(item.price)}  {translate("message_350")} {item.quantity}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </DetailSection>

          <DetailSection
            title={translate("paymentSummary_709")}
            subtitle={translate("aBreakdownOfYourOrderTotal_710")}
            icon={<Receipt className="w-4 h-4" />}
          >
            <InfoRow label={translate("subtotal_711")} value={formatVND(subtotal)} />
            <InfoRow
              label={translate("shippingFee_712")}
              value={shippingFee > 0 ? formatVND(shippingFee) : translate("free_713")}
              hint={
                shippingFee > 0
                  ? translate("shippingFeesDependOnTheDeliveryAddress_714")
                  : translate("regiveProvidesFreeShippingForThisOrder_715")
              }
            />
            <InfoRow label={translate("discount_716")} value="—" />
            <InfoRow label={translate("currency_717")} value={order.currency || 'VND'} />

            <div className="mt-4 rounded-2xl bg-p-s50/60 border border-p-s100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-p-s700">

                  {translate("totalPayment_691")}
                </p>
                <p className="text-[11px] text-gray-500 mt-0.5">

                  {translate("includesAllFeesShownAbove_718")}
                </p>
              </div>
              <p className="text-2xl font-black text-p-s800">{formatVND(order.totalAmount)}</p>
            </div>
          </DetailSection>

          <DetailSection
            title={translate("deliveryInformation_719")}
            subtitle={translate("recipientAndAddressProvidedWhenOrdering_720")}
            icon={<MapPin className="w-4 h-4" />}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-4">
                <div className="flex items-center gap-2 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                  <UserRound className="w-3.5 h-3.5" />  {translate("recipient_721")}
                </div>
                <p className="text-sm font-bold text-gray-900 mt-2">{buyer?.fullName || '—'}</p>
                {buyer?.email && (
                  <p className="text-xs text-gray-500 mt-0.5 break-all">{buyer.email}</p>
                )}
              </div>

              <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-4">
                <div className="flex items-center gap-2 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                  <Phone className="w-3.5 h-3.5" />  {translate("phoneNumber_722")}
                </div>
                <p className="text-sm font-bold text-gray-900 mt-2 font-mono">
                  {order.phone || buyer?.phone || '—'}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{translate("usedToContactYouDuringDelivery_723")}</p>
              </div>
            </div>

            <div className="mt-4">
              <InfoRow label={translate("shippingAddress_724")}>
                <span className="block text-left bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-3 text-sm text-gray-700 leading-relaxed">
                  {order.shippingAddress || translate("notProvided_655")}
                </span>
              </InfoRow>
              <InfoRow label={translate("deliveryNotes_725")}>{order.note || '—'}</InfoRow>
              <InfoRow label={translate("orderPlacedOn_726")} value={formatDateTime(order.createdAt)} />
            </div>

            <div className="mt-4 rounded-2xl bg-amber-50 border border-amber-100 p-3.5 text-xs text-amber-900 flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />

              {translate("checkYourDeliveryDetailsCarefullyContactCoordinatorsBeforeYour_727")}
            </div>
          </DetailSection>

          <DetailSection
            title={translate("orderPayment_728")}
            subtitle={translate("paymentTransactionForThisOrder_729")}
            icon={<CreditCard className="w-4 h-4" />}
            tone="info"
            extra={payment ? <StatusBadge type="payment" status={payment.status} /> : undefined}
          >
            {payment ? (
              <div className="space-y-4">
                <div>
                  <InfoRow label={translate("paymentId_610")} mono>
                    {payment.paymentCode ? (
                      <CodeChip value={payment.paymentCode} label={translate("paymentId_611")} />
                    ) : (
                      '—'
                    )}
                  </InfoRow>
                  <InfoRow
                    label={translate("amount_582")}
                    value={
                      <span className="text-base font-black text-p-s700">
                        {formatVND(payment.amount || order.totalAmount)}
                      </span>
                    }
                  />
                  <InfoRow
                    label={translate("status_568")}
                    value={<StatusBadge type="payment" status={payment.status} />}
                  />
                  <InfoRow label={translate("paymentGateway_612")} value={payment.provider || translate("internalSandbox_613")} />
                  <InfoRow
                    label={translate("paymentTime_614")}
                    value={payment.paidAt ? formatDateTime(payment.paidAt) : translate("notPaid_615")}
                  />
                </div>

                {payment.status === 'pending' && (
                  <Button
                    type="primary"
                    block
                    size="large"
                    loading={paying}
                    onClick={handlePayNow}
                    icon={<CreditCard className="w-4 h-4" />}
                    className="rounded-xl"
                  >

                    {translate("continueToPayment_565")}
                  </Button>
                )}

                {payment.status === 'success' && (
                  <Alert
                    type="success"
                    showIcon
                    message={translate("orderPaid_730")}
                    description={translate("regiveHasReceivedYourPaymentAndWillPrepareYour_731")}
                    className="rounded-xl"
                  />
                )}

                {payment.status === 'failed' && (
                  <Alert
                    type="error"
                    showIcon
                    message={translate("paymentUnsuccessful_732")}
                    description={translate("tryAgainOrChooseAnotherPaymentMethod_733")}
                    className="rounded-xl"
                  />
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <InlineEmpty
                  icon={<CreditCard className="w-5 h-5" />}
                  title={translate("noPaymentSession_623")}
                  description={
                    canPay
                      ? translate("yourOrderIsAwaitingPaymentCreateAPaymentSession_734")
                      : translate("thisOrderHasNoOnlinePaymentTransaction_735")
                  }
                />
                {canPay && (
                  <Button
                    type="primary"
                    block
                    size="large"
                    loading={paying}
                    onClick={handlePayNow}
                    icon={<CreditCard className="w-4 h-4" />}
                    className="rounded-xl"
                  >

                    {translate("createPaymentSession_625")}
                  </Button>
                )}
              </div>
            )}
          </DetailSection>

          <DetailSection
            title={translate("statusHistory_736")}
            subtitle={translate("orderUpdatesRecordedByTheSystem_737")}
            icon={<Clock className="w-4 h-4" />}
          >
            {historyItems.length > 0 ? (
              <Timeline items={historyItems} />
            ) : (
              <InlineEmpty
                icon={<Clock className="w-5 h-5" />}
                title={translate("noStatusHistoryYet_738")}
                description={translate("theOrderWasJustCreatedAndHasNoStatus_739")}
              />
            )}
          </DetailSection>
        </div>

        {/* ── CỘT PHẢI: TÓM TẮT / THAO TÁC / HỖ TRỢ ── */}
        <div className="space-y-6">
          <DetailSection
            title={translate("orderSummary_740")}
            subtitle={translate("quickInformationAboutYourOrder_741")}
            icon={<Receipt className="w-4 h-4" />}
          >
            <div className="rounded-2xl bg-gradient-to-br from-p-s700 to-p-s500 text-white p-4">
              <p className="text-[11px] uppercase tracking-wider font-bold text-white/70">

                {translate("totalPayment_691")}
              </p>
              <p className="text-2xl font-black mt-1">{formatVND(order.totalAmount)}</p>
              <p className="text-[11px] text-white/70 mt-1">
                {itemCount}  {translate("items_692")} {order.currency || 'VND'}
              </p>
            </div>

            <div className="mt-3">
              <InfoRow label={translate("orderId_742")} mono>
                <CodeChip value={order.orderCode} label={translate("orderId_743")} />
              </InfoRow>
              <InfoRow
                label={translate("status_568")}
                value={<StatusBadge type="order" status={order.status} />}
              />
              <InfoRow label={translate("orderDate_703")} value={formatDateTime(order.createdAt)} />
              <InfoRow label={translate("lastUpdated_588")} value={formatDateTime(order.updatedAt)} />
              <InfoRow label={translate("productLines_744")} value={order.items.length} />
            </div>
          </DetailSection>

          <DetailSection
            title={translate("actions_745")}
            subtitle={translate("availableActionsForThisOrder_746")}
            icon={<FileText className="w-4 h-4" />}
          >
            <div className="space-y-2">
              {canPay && (
                <Button
                  type="primary"
                  block
                  size="large"
                  loading={paying}
                  onClick={handlePayNow}
                  icon={<CreditCard className="w-4 h-4" />}
                  className="rounded-xl"
                >
                  {payment ? translate("continueToPayment_565") : translate("orderPayment_728")}
                </Button>
              )}

              {canCancel && (
                <Button
                  danger
                  block
                  size="large"
                  onClick={() => setCancelOpen(true)}
                  icon={<XCircle className="w-4 h-4" />}
                  className="rounded-xl"
                >

                  {translate("cancelThisOrder_747")}
                </Button>
              )}

              <Link href="/marketplace" className="block">
                <Button block icon={<ShoppingBag className="w-4 h-4" />} className="rounded-xl">

                  {translate("continueShopping_693")}
                </Button>
              </Link>

              <Link href="/me/orders" className="block">
                <Button block icon={<ArrowLeft className="w-4 h-4" />} className="rounded-xl">

                  {translate("orderList_748")}
                </Button>
              </Link>
            </div>

            {!canPay && !canCancel && (
              <p className="text-[11px] text-gray-400 mt-3 leading-relaxed">

                {translate("thisOrderCannotBePaidOrCancelledOnlineIn_749")}
              </p>
            )}
          </DetailSection>

          <DetailSection
            title={translate("needHelp_636")}
            subtitle={translate("regiveSupportsYouThroughoutYourOrder_750")}
            icon={<Info className="w-4 h-4" />}
          >
            <ul className="space-y-3 text-xs text-gray-600 leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-p-s600 mt-0.5 shrink-0" />

                {translate("checkTheItemsOnDeliveryAndReportAnyIssues_751")}
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-p-s600 mt-0.5 shrink-0" />

                {translate("ifThereIsNoUpdateAfter7DaysSubmit_752")}
              </li>
              <li className="flex items-start gap-2">
                <XCircle className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />

                {translate("onlyTransferMoneyThroughRegiveSOfficialPaymentGateway_753")}
              </li>
            </ul>

            <div className="pt-4 space-y-2">
              <Link href="/support/new" className="block">
                <Button block icon={<Info className="w-4 h-4" />} className="rounded-xl">

                  {translate("submitASupportRequest_641")}
                </Button>
              </Link>
              <Link href="/faq" className="block">
                <Button block icon={<FileText className="w-4 h-4" />} className="rounded-xl">

                  {translate("frequentlyAskedQuestions_642")}
                </Button>
              </Link>
            </div>
          </DetailSection>
        </div>
      </div>

      {/* ── THANH ĐIỀU HƯỚNG CUỐI TRANG ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-3xl border border-gray-100 bg-white p-4 shadow-sm">
        <p className="text-xs text-gray-500 flex items-center gap-2 flex-wrap">
          <Hash className="w-3.5 h-3.5 text-gray-400" />

          {translate("orderId_754")}
          <span className="font-mono font-bold text-gray-800">{order.orderCode}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href="/me/orders">
            <Button icon={<ArrowLeft className="w-4 h-4" />} className="rounded-xl">

              {translate("backToOrderList_755")}
            </Button>
          </Link>
          <Link href="/marketplace">
            <Button
              type="primary"
              icon={<ShoppingBag className="w-4 h-4" />}
              className="rounded-xl"
            >

              {translate("shopMore_756")}
            </Button>
          </Link>
        </div>
      </div>

      {/* ── MODAL HỦY ĐƠN ── */}
      <Modal
        title={translate("confirmOrderCancellation_757")}
        open={cancelOpen}
        onCancel={() => {
          if (cancelling) return;
          setCancelOpen(false);
          setCancelReason('');
        }}
        onOk={handleCancelOrder}
        confirmLoading={cancelling}
        okText={translate("confirmCancellation_661")}
        cancelText={translate("keepOrder_758")}
        okButtonProps={{ danger: true, className: 'rounded-xl' }}
        cancelButtonProps={{ className: 'rounded-xl' }}
        destroyOnHidden
      >
        <div className="py-2 space-y-4 text-sm text-gray-600">
          <Alert
            type="warning"
            showIcon
            message={translate("yourOrderWillBeCancelledImmediately_759")}
            description={translate("youCannotRestoreACancelledOrderItemsWillReturn_760")}
            className="rounded-xl"
          />

          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 space-y-1 text-xs">
            <p>
              <span className="text-gray-500">{translate("orderId_754")} </span>
              <span className="font-mono font-bold text-gray-900">{order.orderCode}</span>
            </p>
            <p>
              <span className="text-gray-500">{translate("total_656")} </span>
              <span className="font-bold text-p-s700">{formatVND(order.totalAmount)}</span>
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700" htmlFor="cancel-reason">

              {translate("cancellationReasonOptional_761")}
            </label>
            <Input.TextArea
              id="cancel-reason"
              rows={3}
              value={cancelReason}
              onChange={(event) => setCancelReason(event.target.value)}
              maxLength={200}
              showCount
              placeholder={translate("eGIWantToChangeTheDeliveryAddress_762")}
              className="!rounded-xl"
            />
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
