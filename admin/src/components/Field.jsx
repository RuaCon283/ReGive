import { createContext, isValidElement, useContext, useId } from 'react';
import { classNames } from '../lib/format';

const FieldContext = createContext(null);
const controlClass = 'min-h-11 w-full min-w-0 rounded-control border border-border-control bg-surface px-3 py-2.5 text-base text-foreground transition-colors placeholder:text-placeholder hover:border-primary focus:border-primary focus:outline-2 focus:outline-offset-2 focus:outline-primary aria-[invalid=true]:border-danger disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground sm:text-sm';

export function Field({ label, hint, error, required, children }) {
  const generatedId = useId();
  const id = (isValidElement(children) && children.props.id) || generatedId;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;
  return (
    <FieldContext.Provider value={{ id, describedBy, invalid: Boolean(error), required }}>
      <div className="min-w-0 space-y-1.5">
        <label htmlFor={id} className="block text-sm font-medium text-foreground">
          {label}{required ? <span aria-hidden="true" className="ml-1 text-danger">*</span> : null}
        </label>
        {children}
        {hint ? <p id={hintId} className="text-sm text-muted-foreground">{hint}</p> : null}
        {error ? <p id={errorId} role="alert" className="text-sm text-danger">{error}</p> : null}
      </div>
    </FieldContext.Provider>
  );
}
function useControlProps(props) {
  const field = useContext(FieldContext);
  return {
    ...props,
    id: props.id ?? field?.id,
    'aria-describedby': [props['aria-describedby'], field?.describedBy].filter(Boolean).join(' ') || undefined,
    'aria-invalid': props['aria-invalid'] ?? (field?.invalid || undefined),
    'aria-required': props['aria-required'] ?? (field?.required || undefined),
    className: classNames(controlClass, props.className),
  };
}
export function Input(props) { return <input {...useControlProps(props)} />; }
export function Select({ children, ...props }) { return <select {...useControlProps(props)}>{children}</select>; }
export function Textarea(props) { return <textarea {...useControlProps({ ...props, className: classNames('min-h-28 resize-y', props.className) })} />; }
