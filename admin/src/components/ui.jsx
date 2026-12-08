import { AlertCircle, Check, Clock3, Info, PackageOpen } from 'lucide-react';
import { BADGE_TONE } from '../lib/constants';
import { classNames } from '../lib/format';
import Modal from './Modal';
import { Field, Select } from './Field';

export { Field, Input, Select, Textarea } from './Field';
export { default as Modal } from './Modal';
export { default as ImageUpload } from './ImageUpload';

const buttonStyles = {
  primary: 'border-primary bg-primary text-white hover:border-primary-hover hover:bg-primary-hover',
  ghost: 'border-transparent bg-transparent text-primary hover:bg-primary-soft',
  outline: 'border-border-control bg-surface text-primary hover:border-primary hover:bg-primary-soft',
  danger: 'border-danger bg-danger text-white hover:border-danger-hover hover:bg-danger-hover',
  secondary: 'border-p-s200 bg-primary-soft text-primary hover:border-p-s300 hover:bg-p-s100',
};

export function Button({ children, variant = 'primary', className, type = 'button', loading = false, disabled, ...props }) {
  return (
    <button {...props} type={type} disabled={Boolean(disabled || loading)} aria-busy={loading || undefined}
      className={classNames('inline-flex min-h-11 items-center justify-center gap-2 rounded-control border px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:border-border-subtle disabled:bg-muted disabled:text-placeholder', buttonStyles[variant], className)}>
      {loading ? <span aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent" /> : null}
      {children}
    </button>
  );
}

const tones = {
  ok: { icon: Check, style: 'border-success-border bg-success-soft text-success' },
  warn: { icon: Clock3, style: 'border-warning-border bg-warning-soft text-warning' },
  danger: { icon: AlertCircle, style: 'border-danger-border bg-danger-soft text-danger' },
  info: { icon: Info, style: 'border-info-border bg-info-soft text-info' },
  muted: { style: 'border-border-subtle bg-muted text-muted-foreground' },
};

export function Badge({ value, map, className }) {
  const tone = tones[BADGE_TONE[value] || 'muted'] || tones.muted;
  const Icon = tone.icon;
  return <span className={classNames('inline-flex max-w-full items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium leading-5', tone.style, className)}>{Icon ? <Icon size={13} aria-hidden="true" className="shrink-0" /> : null}<span>{map?.[value] || value || '—'}</span></span>;
}

export function Card({ children, className }) {
  return <div className={classNames('min-w-0 rounded-card border border-border-subtle bg-surface p-4 sm:p-5', className)}>{children}</div>;
}

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="mb-6 flex flex-col flex-wrap gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 sm:flex-1 sm:basis-72">
        {eyebrow && eyebrow !== title ? <p className="mb-2 text-sm font-medium text-primary">{eyebrow}</p> : null}
        <h1 className="text-2xl font-semibold tracking-tight break-words text-n-s900 sm:text-3xl">{title}</h1>
        {description ? <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex max-w-full flex-wrap items-center gap-2 sm:pt-1">{actions}</div> : null}
    </div>
  );
}

export function Spinner({ label = 'Đang tải…', className }) {
  return <div role="status" className={classNames('flex items-center justify-center gap-3 py-16 text-sm text-muted-foreground', className)}><span aria-hidden="true" className="h-6 w-6 animate-spin rounded-full border-2 border-p-s200 border-t-primary" /><span>{label}</span></div>;
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-card border border-dashed border-border-control bg-surface px-5 py-12 text-center">
      <PackageOpen size={28} aria-hidden="true" className="mx-auto mb-4 text-primary" />
      <h2 className="text-lg font-semibold">{title}</h2>
      {description ? <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function ErrorBox({ error, onRetry, className }) {
  if (!error) return null;
  return (
    <div role="alert" className={classNames('flex flex-wrap items-center gap-3 rounded-control border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger', className)}>
      <AlertCircle size={18} aria-hidden="true" className="shrink-0" />
      <span className="min-w-0 flex-1 break-words">{error.message || 'Đã xảy ra lỗi. Vui lòng thử lại.'}</span>
      {onRetry ? <button type="button" onClick={onRetry} className="min-h-11 rounded-control border border-danger-border bg-surface px-4 text-sm font-medium hover:bg-danger-soft">Thử lại</button> : null}
    </div>
  );
}

export function Table({ columns, rows, rowKey, compact, label = 'Bảng dữ liệu' }) {
  return (
    <div tabIndex={0} role="region" aria-label={label} className="data-table max-w-full overflow-x-auto rounded-control focus-visible:outline-offset-2">
      <table aria-label={label} className={classNames('w-full border-collapse text-left text-sm tabular-nums', compact ? 'min-w-[520px]' : 'min-w-[640px]')}>
        <thead>
          <tr className="border-b border-border-subtle bg-n-s50 text-muted-foreground">
            {columns.map((col) => <th key={col.key} scope="col" className={classNames('px-3 py-3.5 text-xs font-semibold', col.className)}>{col.header || <span className="sr-only">{col.ariaLabel || 'Thao tác'}</span>}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => <tr key={rowKey(row)} className="border-b border-border-subtle transition-colors last:border-0 hover:bg-primary-soft/60">{columns.map((col) => <td key={col.key} className={classNames('px-3 py-4 align-middle', col.className)}>{col.render ? col.render(row) : row[col.key] ?? '—'}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  );
}

export function StatCard({ label, value, hint, icon: Icon }) {
  return (
    <Card>
      <div className="flex items-center justify-between gap-3"><p className="text-sm font-medium text-muted-foreground">{label}</p>{Icon ? <Icon size={19} aria-hidden="true" className="shrink-0 text-primary" /> : null}</div>
      <p className="mt-3 break-words text-2xl font-semibold tracking-tight text-primary tabular-nums">{value}</p>
      {hint ? <p className="mt-2 text-xs text-muted-foreground">{hint}</p> : null}
    </Card>
  );
}

export function FilterSelect({ value, onChange, options, allLabel = 'Tất cả', label = 'Bộ lọc' }) {
  return (
    <Field label={label}>
      <Select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{allLabel}</option>
        {options.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
      </Select>
    </Field>
  );
}

export function Skeleton({ className }) {
  return <div aria-hidden="true" className={classNames('animate-pulse rounded-control bg-muted', className)} />;
}
export function TableSkeleton({ rows = 5, columns = 5 }) {
  return <Card><div role="status" className="space-y-4">{Array.from({ length: rows }).map((_, i) => <div key={i} className="flex items-center gap-3">{Array.from({ length: columns }).map((__, j) => <Skeleton key={j} className={j === 0 ? 'h-4 flex-[2]' : 'h-4 flex-1'} />)}</div>)}<span className="sr-only">Đang tải dữ liệu…</span></div></Card>;
}

export function DataState({ loading, error, isEmpty, onRetry, skeleton, emptyTitle, emptyDescription, emptyAction, children }) {
  if (loading) return skeleton || <Spinner />;
  if (error) return <ErrorBox error={error} onRetry={onRetry} />;
  if (isEmpty) return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  return children;
}

export function ConfirmDialog({ open, title, description, confirmLabel = 'Xác nhận', cancelLabel = 'Huỷ', tone = 'danger', busy = false, onConfirm, onClose }) {
  return <Modal open={open} title={title} onClose={onClose} dismissible={!busy}>
    {description ? <p className="text-sm leading-6 text-muted-foreground">{description}</p> : null}
    <div className="mt-6 flex flex-wrap justify-end gap-2">
      <Button variant="outline" onClick={onClose} disabled={busy}>{cancelLabel}</Button>
      <Button variant={tone} onClick={onConfirm} loading={busy}>{confirmLabel}</Button>
    </div>
  </Modal>;
}
