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
}) => {
  const id = useId();
  const [text, setText] = useState(() => toText(value));

  useEffect(() => {
    if (Math.abs(parseNumber(text) - value) > 1e-9) setText(toText(value));
  }, [value, text]);

  const commit = (next: string) => {
    setText(next);
    onChange(clampMin(parseNumber(next), min));
  };

  const bump = (delta: number) => {
    onChange(clampMin(round4(value + delta), min));
  };

  return (
    <div className="field">
      <label className={srLabel ? 'sr-only' : 'field-label'} htmlFor={id}>
        {label}
      </label>
      <div className="input-wrap">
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
          onChange={(e) => commit(sanitize(e.target.value))}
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
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
};
