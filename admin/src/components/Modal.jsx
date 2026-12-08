import { X } from 'lucide-react';
import { useId } from 'react';
import { classNames } from '../lib/format';
import Dialog from './Dialog';

export default function Modal({ open, title, onClose, children, wide, dismissible = true }) {
  const titleId = useId();
  return (
    <Dialog open={open} onClose={dismissible ? onClose : undefined} aria-labelledby={titleId} className={classNames('admin-dialog', wide && 'admin-dialog-wide')}>
      <div className="mb-5 flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
        <h2 id={titleId} className="min-w-0 pt-2 text-xl font-semibold break-words">{title}</h2>
        <button type="button" onClick={onClose} disabled={!dismissible} aria-label="Đóng hộp thoại" className="icon-button -mr-2 -mt-1 disabled:cursor-not-allowed disabled:opacity-50"><X size={20} aria-hidden="true" /></button>
      </div>
      {children}
    </Dialog>
  );
}
