import React, { useEffect, useRef } from 'react';
import { BuildingInputs } from '../calculator';
import { NumberField } from './NumberField';
import { ResetIcon, XIcon } from './Icons';

type MaterialSettings = Pick<BuildingInputs, 'yields' | 'costs' | 'markupPercentage'>;

interface SettingsSheetProps {
  open: boolean;
  settings: MaterialSettings;
  onChange: (settings: MaterialSettings) => void;
  onRestoreDefaults: () => void;
  onClose: () => void;
}

export const SettingsSheet: React.FC<SettingsSheetProps> = ({
  open,
  settings,
  onChange,
  onRestoreDefaults,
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
      aria-label="Settings"
      onClose={onClose}
      onCancel={onClose}
    >
      <div className="sheet-head">
        <div>
          <h2>Settings</h2>
          <p>Your foam costs, yields and markup. Saved on this device.</p>
        </div>
        <button type="button" className="btn icon" onClick={onClose} aria-label="Close settings">
          <XIcon />
        </button>
      </div>

      <div className="sheet-scroll">
        <div className="group">
          <h3>Cost per set</h3>
          <div className="grid-2">
            <NumberField
              label="Open cell"
              unit="$"
              step={50}
              value={settings.costs.openCell}
              onChange={(openCell) => onChange({ ...settings, costs: { ...settings.costs, openCell } })}
            />
            <NumberField
              label="Closed cell"
              unit="$"
              step={50}
              value={settings.costs.closedCell}
              onChange={(closedCell) =>
                onChange({ ...settings, costs: { ...settings.costs, closedCell } })
              }
            />
          </div>
        </div>

        <div className="group">
          <h3>Markup</h3>
          <NumberField
            label="Markup percentage"
            hint="Added on top of material and square-foot costs"
            unit="%"
            value={settings.markupPercentage}
            onChange={(markupPercentage) => onChange({ ...settings, markupPercentage })}
          />
        </div>

        <div className="group">
          <h3>Yields</h3>
          <div className="grid-2">
            <NumberField
              label="Open cell yield"
              error={settings.yields.openCell <= 0 ? 'Enter a yield above zero' : undefined}
              unit="bd ft"
              step={500}
              value={settings.yields.openCell}
              onChange={(openCell) =>
                onChange({ ...settings, yields: { ...settings.yields, openCell } })
              }
            />
            <NumberField
              label="Closed cell yield"
              error={settings.yields.closedCell <= 0 ? 'Enter a yield above zero' : undefined}
              unit="bd ft"
              step={500}
              value={settings.yields.closedCell}
              onChange={(closedCell) =>
                onChange({ ...settings, yields: { ...settings.yields, closedCell } })
              }
            />
          </div>
        </div>

        <div className="group">
          <h3>Strokes per set</h3>
          <div className="grid-2">
            <NumberField
              label="Open cell"
              unit="/ set"
              step={100}
              value={settings.yields.openCellStrokes}
              onChange={(openCellStrokes) =>
                onChange({ ...settings, yields: { ...settings.yields, openCellStrokes } })
              }
            />
            <NumberField
              label="Closed cell"
              unit="/ set"
              step={100}
              value={settings.yields.closedCellStrokes}
              onChange={(closedCellStrokes) =>
                onChange({ ...settings, yields: { ...settings.yields, closedCellStrokes } })
              }
            />
          </div>
        </div>
      </div>

      <div className="sheet-foot">
        <button type="button" className="btn destructive" onClick={onRestoreDefaults}>
          <ResetIcon />
          Restore defaults
        </button>
        <button type="button" className="btn primary" onClick={onClose}>
          Done
        </button>
      </div>
    </dialog>
  );
};
