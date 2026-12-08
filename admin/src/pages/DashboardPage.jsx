import { Link } from 'react-router-dom';
import { HeartHandshake, Package, RefreshCw, ShoppingBag, Wallet } from 'lucide-react';
import { reportApi } from '../api/client';
import { Badge, Button, Card, EmptyState, ErrorBox, PageHeader, Skeleton, StatCard, Table } from '../components/ui';
import { useAsync } from '../lib/hooks';
import { LABELS } from '../lib/constants';
import { displayName, formatDate, formatVnd, oid } from '../lib/format';

const linkClass =
  'rounded text-sm text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

function DashboardSkeleton() {
  return (
    <div role="status" className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-28 rounded-card" />
        ))}
      </div>
      <Skeleton className="h-56 rounded-card" />
      <Skeleton className="h-56 rounded-card" />
      <span className="sr-only">Đang tải báo cáo…</span>
    </div>
  );
}

export default function DashboardPage() {
  const { data, loading, error, reload } = useAsync(() => reportApi.overview(), []);
  const overview = data?.data;

  return (
    <div>
      <PageHeader
        eyebrow="Báo cáo"
        title="Tổng quan vận hành"
        description="Doanh thu marketplace, quyên góp tiền, tồn kho thấp và hoạt động gần đây."
        actions={<Button variant="outline" onClick={reload} disabled={loading}><RefreshCw size={16} aria-hidden="true" /> Làm mới</Button>}
      />

      {loading ? <DashboardSkeleton /> : null}
      <ErrorBox error={error} onRetry={reload} />
      {!loading && !error && !overview ? (
        <EmptyState title="Chưa có dữ liệu báo cáo" description="Báo cáo sẽ xuất hiện khi hệ thống có hoạt động." />
      ) : null}
      {!loading && overview ? <DashboardContent overview={overview} /> : null}
    </div>
  );
}

function DashboardContent({ overview }) {
  const { summary, recentOrders, recentPayments, recentStockMoves } = overview;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Wallet} label="Doanh thu bán hàng" value={formatVnd(summary.orderRevenue)} hint="Thanh toán đơn thành công" />
        <StatCard icon={HeartHandshake} label="Quyên góp tiền" value={formatVnd(summary.donationRevenue)} hint={`${summary.moneyDonationsCompleted} khoản hoàn tất`} />
        <StatCard icon={ShoppingBag} label="Đơn chờ xử lý" value={summary.ordersPending} hint={`${summary.ordersPaid} đơn đã thanh toán/xử lý`} />
        <StatCard icon={Package} label="Tồn kho thấp" value={summary.lowStock} hint={`${summary.listedProducts}/${summary.totalProducts} sản phẩm đang bán`} />
      </div>

      <div className="mt-6 space-y-4">
        <Card>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-semibold text-xl">Đơn gần đây</h2>
            <Link aria-label="Xem tất cả đơn hàng" className={linkClass} to="/orders">
              Xem tất cả
            </Link>
          </div>
          {recentOrders?.length ? (
            <Table
              compact
              label="Đơn hàng gần đây"
              rowKey={(row) => oid(row)}
              rows={recentOrders}
              columns={[
                {
                  key: 'order',
                  header: 'Mã',
                  render: (row) => (
                    <Link
                      aria-label={`Xem đơn hàng ${row.orderCode}`}
                      className="rounded font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      to="/orders"
                    >
                      {row.orderCode}
                    </Link>
                  ),
                },
                {
                  key: 'buyer',
                  header: 'Người mua',
                  render: (row) => displayName(row.buyer),
                },
                {
                  key: 'status',
                  header: 'Trạng thái',
                  render: (row) => <Badge value={row.status} map={LABELS.order} />,
                },
                {
                  key: 'total',
                  header: 'Tổng',
                  render: (row) => formatVnd(row.totalAmount),
                },
                {
                  key: 'at',
                  header: 'Ngày',
                  render: (row) => formatDate(row.createdAt),
                },
              ]}
            />
          ) : (
            <p className="text-sm text-muted-foreground">Chưa có đơn.</p>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-semibold text-xl">Thanh toán</h2>
            <Link aria-label="Xem tất cả thanh toán" className={linkClass} to="/payments">
              Xem tất cả
            </Link>
          </div>
          {recentPayments?.length ? (
            <Table
              compact
              label="Thanh toán gần đây"
              rowKey={(row) => oid(row)}
              rows={recentPayments}
              columns={[
                { key: 'code', header: 'Mã', render: (row) => row.paymentCode },
                { key: 'payer', header: 'Người trả', render: (row) => displayName(row.payer) },
                { key: 'purpose', header: 'Loại', render: (row) => <Badge value={row.purpose} map={LABELS.purpose} /> },
                { key: 'amount', header: 'Số tiền', render: (row) => formatVnd(row.amount) },
                { key: 'at', header: 'Lúc', render: (row) => formatDate(row.paidAt) },
              ]}
            />
          ) : (
            <p className="text-sm text-muted-foreground">Chưa có thanh toán.</p>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-semibold text-xl">Kho gần đây</h2>
            <Link aria-label="Xem tất cả giao dịch kho" className={linkClass} to="/inventory">
              Xem tất cả
            </Link>
          </div>
          {recentStockMoves?.length ? (
            <Table
              compact
              label="Giao dịch kho gần đây"
              rowKey={(row) => oid(row)}
              rows={recentStockMoves}
              columns={[
                { key: 'product', header: 'Sản phẩm', render: (row) => row.product?.name || '—' },
                { key: 'type', header: 'Loại', render: (row) => <Badge value={row.type} map={LABELS.inventory} /> },
                { key: 'qty', header: 'Thay đổi', render: (row) => `${row.previousStock} → ${row.newStock}` },
                { key: 'reason', header: 'Lý do', render: (row) => row.reason || '—' },
                { key: 'at', header: 'Lúc', render: (row) => formatDate(row.createdAt) },
              ]}
            />
          ) : (
            <p className="text-sm text-muted-foreground">Chưa có giao dịch kho.</p>
          )}
        </Card>
      </div>
    </>
  );
}
