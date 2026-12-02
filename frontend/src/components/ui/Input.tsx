import {
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
  ReactNode,
  forwardRef,
  useId,
} from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  rightElement?: ReactNode;
  containerClassName?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      helperText,
      leftIcon,
      rightElement,
      id,
      className = '',
      containerClassName = '',
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId =
      id ?? (label ? `${label.toLowerCase().replace(/\s+/g, '-')}-${generatedId}` : generatedId);
    const resolvedHint = hint ?? helperText;
    const describedBy = error
      ? `${inputId}-error`
      : resolvedHint
        ? `${inputId}-hint`
        : undefined;

    return (
      <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-ink">
            {label}
            {props.required && <span className="ml-0.5 text-status-error">*</span>}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3.5 flex items-center text-ink-muted">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-describedby={describedBy}
            aria-invalid={!!error}
            className={`w-full min-h-[44px] rounded-xl border py-2.5 text-sm text-ink placeholder:text-ink-muted
              transition-colors duration-150 focus:outline-none focus:ring-2
              disabled:cursor-not-allowed disabled:bg-canvas disabled:text-ink-muted disabled:opacity-75
              [&::-ms-reveal]:hidden [&::-ms-clear]:hidden
              ${leftIcon ? 'pl-10' : 'px-3.5'}
              ${rightElement ? 'pr-12' : 'pr-3.5'}
              ${
                error
                  ? 'border-status-error bg-status-error-bg/40 focus:border-status-error focus:ring-status-error/15'
                  : 'border-line bg-surface hover:border-line-strong focus:border-brand focus:ring-brand/15'
              } ${className}`}
            {...props}
          />
          {rightElement && (
            <span className="absolute right-2 z-10 flex items-center">{rightElement}</span>
          )}
        </div>
        {error && (
          <p id={`${inputId}-error`} role="alert" className="text-xs font-medium text-status-error">
            {error}
          </p>
        )}
        {!error && resolvedHint && (
          <p id={`${inputId}-hint`} className="text-xs text-ink-muted">
            {resolvedHint}
          </p>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, id, className = '', containerClassName = '', ...props }, ref) => {
    const generatedId = useId();
    const textareaId =
      id ?? (label ? `${label.toLowerCase().replace(/\s+/g, '-')}-${generatedId}` : generatedId);

    return (
      <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
        {label && (
          <label htmlFor={textareaId} className="text-sm font-medium text-ink">
            {label}
            {props.required && <span className="ml-0.5 text-status-error">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          aria-describedby={error ? `${textareaId}-error` : hint ? `${textareaId}-hint` : undefined}
          aria-invalid={!!error}
          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted
            transition-colors duration-150 focus:outline-none focus:ring-2
            disabled:cursor-not-allowed disabled:bg-canvas disabled:text-ink-muted disabled:opacity-75
            ${
              error
                ? 'border-status-error bg-status-error-bg/40 focus:border-status-error focus:ring-status-error/15'
                : 'border-line bg-surface hover:border-line-strong focus:border-brand focus:ring-brand/15'
            } ${className}`}
          {...props}
        />
        {error && (
          <p
            id={`${textareaId}-error`}
            role="alert"
            className="text-xs font-medium text-status-error"
          >
            {error}
          </p>
        )}
        {!error && hint && (
          <p id={`${textareaId}-hint`} className="text-xs text-ink-muted">
            {hint}
          </p>
        )}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
  children: ReactNode;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, id, className = '', containerClassName = '', children, ...props }, ref) => {
    const generatedId = useId();
    const selectId =
      id ?? (label ? `${label.toLowerCase().replace(/\s+/g, '-')}-${generatedId}` : generatedId);

    return (
      <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
        {label && (
          <label htmlFor={selectId} className="text-sm font-medium text-ink">
            {label}
            {props.required && <span className="ml-0.5 text-status-error">*</span>}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          aria-describedby={error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined}
          aria-invalid={!!error}
          className={`w-full min-h-[44px] rounded-xl border px-3.5 py-2.5 text-sm text-ink
            transition-colors duration-150 focus:outline-none focus:ring-2
            disabled:cursor-not-allowed disabled:bg-canvas disabled:text-ink-muted disabled:opacity-75
            ${
              error
                ? 'border-status-error bg-status-error-bg/40 focus:border-status-error focus:ring-status-error/15'
                : 'border-line bg-surface hover:border-line-strong focus:border-brand focus:ring-brand/15'
            } ${className}`}
          {...props}
        >
          {children}
        </select>
        {error && (
          <p id={`${selectId}-error`} role="alert" className="text-xs font-medium text-status-error">
            {error}
          </p>
        )}
        {!error && hint && (
          <p id={`${selectId}-hint`} className="text-xs text-ink-muted">
            {hint}
          </p>
        )}
      </div>
    );
  }
);
Select.displayName = 'Select';

export default Input;
