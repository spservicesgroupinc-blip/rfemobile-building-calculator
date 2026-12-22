import React, { useEffect, useId, useState } from 'react';
import { clampMin, parseNumber, round4 } from '../format';

interface NumberFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  unit?: string;
  step?: number;
  min?: number;
  hint?: string;
  /** Render +/- steppers. Off for tight inline rows. */
  stepper?: boolean;
  /** Visually hide the label but keep it for screen readers. */
  srLabel?: boolean;
  /** Error message to display (sets error state on input) */
  error?: string;
  /** Warning message to display (sets warning state on input) */
  warning?: string;
}

const toText = (value: number): string => (value ? String(value) : '');

// Keeps the raw string so decimals like "1." survive typing.
const sanitize = (raw: string): string => {
  const cleaned = raw.replace(/[^\d.]/g, '');
  const firstDot = cleaned.indexOf('.');
  if (firstDot === -1) return cleaned;
  return cleaned.slice(0, firstDot + 1) + cleaned.slice(firstDot + 1).replace(/\./g, '');
};

export const NumberField: React.FC<NumberFieldProps> = ({
  label,
  value,
  onChange,
  unit,
  step = 1,
  min = 0,
  hint,
  stepper = true,
  srLabel = false,
  error,
  warning,
}) => {
  const id = useId();
  const [text, setText] = useState(() => toText(value));
  const [hasError, setHasError] = useState(false);
  const [hasWarning, setHasWarning] = useState(false);

  useEffect(() => {
    if (Math.abs(parseNumber(text) - value) > 1e-9) setText(toText(value));
  }, [value, text]);

  const commit = (next: string) => {
    const sanitized = sanitize(next);
    const hadNonNumeric = sanitized !== next;
    const parsed = parseNumber(sanitized);
    const isEmpty = next.trim() === '';
    const isInvalid = !isEmpty && (hadNonNumeric || (parsed === 0 && next !== '0' && next !== '0.'));
    
    setHasError(isInvalid);
    setHasWarning(false);
    setText(sanitized);
    onChange(clampMin(parsed, min));
  };

  const bump = (delta: number) => {
    onChange(clampMin(round4(value + delta), min));
    setHasError(false);
    setHasWarning(false);
  };

  const inputWrapClass = `input-wrap${hasError ? ' error' : ''}${hasWarning ? ' warning' : ''}${error ? ' error' : ''}${warning ? ' warning' : ''}`;

  return (
    <div className="field">
      <label className={srLabel ? 'sr-only' : 'field-label'} htmlFor={id}>
        {label}
      </label>
      <div className={inputWrapClass}>
        {stepper && (
          <button
            type="button"
            className="step"
            onClick={() => bump(-step)}
            aria-label={`Decrease ${label}`}
            tabIndex={-1}
          >
            −
          </button>
        )}
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          enterKeyHint="done"
          value={text}
          onChange={(e) => commit(e.target.value)}
          aria-invalid={hasError || !!error}
          aria-describedby={error ? `${id}-error` : warning ? `${id}-warning` : undefined}
        />
        {unit && <span className="unit">{unit}</span>}
        {stepper && (
          <button
            type="button"
            className="step"
            onClick={() => bump(step)}
            aria-label={`Increase ${label}`}
            tabIndex={-1}
          >
            +
          </button>
        )}
      </div>
      {(error || (hasError && !error)) && (
        <p id={`${id}-error`} className="field-hint" style={{ color: 'var(--brand)' }}>
          {error || 'Enter a valid number'}
        </p>
      )}
      {(warning || (hasWarning && !warning)) && (
        <p id={`${id}-warning`} className="field-hint" style={{ color: '#e6a800' }}>
          {warning}
        </p>
      )}
      {!error && !warning && !hasError && !hasWarning && hint && <p className="field-hint">{hint}</p>}
    </div>
  );
};
