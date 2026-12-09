'use client';

import { useId } from 'react';
import { FileTextIcon, UploadIcon } from './Icons';

export interface FileUploadFieldProps {
  label: string;
  accept?: string;
  required?: boolean;
  file: File | null;
  onChange: (file: File | null) => void;
  hint?: string;
  error?: string;
}

export default function FileUploadField({
  label,
  accept = 'image/jpeg,image/png,image/webp,application/pdf',
  required = false,
  file,
  onChange,
  hint = 'JPEG, PNG, WEBP, or PDF. Maximum file size: 10 MB.',
  error,
}: FileUploadFieldProps) {
  const id = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
        {required && <span className="ml-0.5 text-status-error">*</span>}
      </label>

      <label
        htmlFor={id}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
          error
            ? 'border-status-error bg-status-error-bg/30'
            : file
              ? 'border-brand-border bg-brand-subtle/60'
              : 'border-line-strong bg-canvas/50 hover:border-brand-border hover:bg-brand-subtle/30'
        }`}
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface border border-line text-brand">
          {file ? <FileTextIcon size={18} /> : <UploadIcon size={18} />}
        </span>
        {file ? (
          <div>
            <p className="text-sm font-semibold text-ink break-all">{file.name}</p>
            <p className="mt-0.5 text-xs text-ink-muted">
              {(file.size / (1024 * 1024)).toFixed(2)} MB · Click to replace file
            </p>
          </div>
        ) : (
          <div>
            <p className="text-sm font-medium text-ink">
              <span className="font-semibold text-brand">Choose a file</span> from your device
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">{hint}</p>
          </div>
        )}
        <input
          id={id}
          type="file"
          accept={accept}
          required={required}
          onChange={(e) => onChange(e.target.files?.[0] ?? null)}
          className="sr-only"
        />
      </label>

      {error && (
        <p role="alert" className="text-xs font-medium text-status-error">
          {error}
        </p>
      )}
    </div>
  );
}
