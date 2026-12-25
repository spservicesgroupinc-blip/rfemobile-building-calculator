import React, { useEffect, useRef } from 'react';
import { BuildingResults } from '../calculator';
import { ResultsPanel } from './ResultsPanel';

interface ResultsSheetProps {
  open: boolean;
  results: BuildingResults;
  valid: boolean;
  copied: boolean;
  onCopy: () => void;
  onShare: () => void;
  onClose: () => void;
}

export const ResultsSheet: React.FC<ResultsSheetProps> = ({
  open,
  results,
  valid,
  copied,
  onCopy,
  onShare,
  onClose,
}) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-label="Estimate"
      onClose={onClose}
      onCancel={onClose}
    >
      <div className="sheet-body">
        <div className="sheet-grab" aria-hidden="true" />
        <ResultsPanel
          results={results}
          valid={valid}
          copied={copied}
          onCopy={onCopy}
          onShare={onShare}
          flat
        />
        <button
          type="button"
          className="btn primary wide"
          onClick={onClose}
        >
          Done
        </button>
      </div>
    </dialog>
  );
};
