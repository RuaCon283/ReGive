import { ImagePlus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Input } from './Field';

export default function ImageUpload({ value, onChange, onRemove, accept = 'image/*', label = 'Tải ảnh lên', disabled = false }) {
  const inputRef = useRef(null);
  const [selection, setSelection] = useState(null);
  const preview = selection?.url || (typeof value === 'string' ? value : null);
  useEffect(() => () => { if (selection?.url) URL.revokeObjectURL(selection.url); }, [selection]);

  function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setSelection({ url: URL.createObjectURL(file) });
    onChange?.(file);
    event.target.value = '';
  }
  function remove() {
    setSelection(null);
    onChange?.(null);
    onRemove?.();
  }
  return (
    <div className="space-y-2">
      <Input ref={inputRef} type="file" accept={accept} disabled={disabled} onChange={handleFile} className="hidden" aria-label={label} />
      {preview ? (
        <div className="relative">
          <img src={preview} alt={label} className="h-48 w-full rounded-control border border-border-subtle object-cover" />
          <button type="button" disabled={disabled} onClick={remove} aria-label="Xoá ảnh" className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-control bg-danger text-white hover:bg-danger-hover disabled:opacity-50"><X size={18} aria-hidden="true" /></button>
        </div>
      ) : (
        <button type="button" disabled={disabled} onClick={() => inputRef.current?.click()} className="flex min-h-40 w-full flex-col items-center justify-center gap-2 rounded-control border border-dashed border-border-control bg-n-s50 px-4 py-6 text-sm text-primary transition-colors hover:border-primary hover:bg-primary-soft disabled:cursor-wait disabled:opacity-60">
          <ImagePlus size={24} aria-hidden="true" />
          <span className="font-medium">{disabled ? 'Đang tải ảnh…' : label}</span>
          <span className="text-xs text-muted-foreground">PNG, JPG, WEBP</span>
        </button>
      )}
    </div>
  );
}
