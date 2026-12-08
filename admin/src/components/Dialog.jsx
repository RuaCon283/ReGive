import { useEffect, useRef } from 'react';

// Native dialogs handle focus, Escape and background inertness.
// https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
export default function Dialog({ open, onClose, className, children, ...props }) {
  const ref = useRef(null);
  const backdropPress = useRef(false);
  useEffect(() => {
    const dialog = ref.current;
    if (!open) return;
    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);
  function outside(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
  }

  function keepFocusInside(event) {
    if (event.key !== 'Tab') return;
    const controls = Array.from(ref.current.querySelectorAll('a[href], button, input, select, textarea, [tabindex]'))
      .filter((element) => element.tabIndex >= 0 && !element.matches(':disabled') && element.getClientRects().length);
    const first = controls[0];
    const last = controls.at(-1);
    if (!first) { event.preventDefault(); return; }
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
  return (
    <dialog
      ref={ref}
      className={className}
      onKeyDown={keepFocusInside}
      onCancel={(event) => { event.preventDefault(); onClose?.(); }}
      onPointerDown={(event) => { backdropPress.current = outside(event); }}
      onClick={(event) => { if (backdropPress.current && outside(event)) onClose?.(); backdropPress.current = false; }}
      {...props}
    >
      {open ? children : null}
    </dialog>
  );
}
