import { useEffect, useMemo, useState } from 'react';
import {
  AdditionalArea,
  BuildingInputs,
  CalculationMode,
  DEFAULT_BUILDING_INPUTS,
  calculateBuildingMaterials,
  parsePitch,
} from './calculator';
import { fmt, money } from './format';
import { buildSummary } from './summary';
import { FoamCard } from './components/FoamCard';
import { NumberField } from './components/NumberField';
import { ResultsPanel } from './components/ResultsPanel';
import { ResultsSheet } from './components/ResultsSheet';
import { Segmented } from './components/Segmented';
import { SettingsSheet } from './components/SettingsSheet';
import { Toggle } from './components/Toggle';
import { GearIcon, ResetIcon, XIcon } from './components/Icons';
import { InstallPrompt } from './components/InstallPrompt';
import { OfflineBanner } from './components/OfflineBanner';

// User material settings (Settings.tsx in RFEMOBILE: yields, strokes/set,
// cost/set). These change every sets/strokes/cost result, so they persist
// on this device instead of resetting with the calculation inputs.
const SETTINGS_KEY = 'building-calculator:materialSettings:v1';

const MODE_OPTIONS = [
  { value: 'full', label: 'Full building' },
  { value: 'walls', label: 'Walls only' },
] as const;

type MaterialSettings = Pick<BuildingInputs, 'yields' | 'costs'>;

const loadMaterialSettings = (): MaterialSettings => {
  const defaults: MaterialSettings = {
    yields: { ...DEFAULT_BUILDING_INPUTS.yields },
    costs: { ...DEFAULT_BUILDING_INPUTS.costs },
  };
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<MaterialSettings>;
    const pick = (obj: Record<string, unknown> | undefined, fallback: Record<string, number>) => {
      const out = { ...fallback };
      for (const key of Object.keys(fallback)) {
        const v = obj?.[key];
        if (typeof v === 'number' && Number.isFinite(v)) out[key] = v;
      }
      return out;
    };
    return {
      yields: pick(
        parsed.yields as Record<string, unknown> | undefined,
        defaults.yields,
      ) as MaterialSettings['yields'],
      costs: pick(
        parsed.costs as Record<string, unknown> | undefined,
        defaults.costs,
      ) as MaterialSettings['costs'],
    };
  } catch {
    return defaults;
  }
};

function App() {
  const [inputs, setInputs] = useState<BuildingInputs>(() => ({
    ...structuredClone(DEFAULT_BUILDING_INPUTS),
    ...loadMaterialSettings(),
  }));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [undoState, setUndoState] = useState<{ label: string; restore: () => void } | null>(null);
  const [resetConfirm, setResetConfirm] = useState(false);

  const showUndo = (label: string, restore: () => void) => {
    setUndoState({ label, restore });
    setTimeout(() => setUndoState(null), 5000);
  };

  useEffect(() => {
    try {
      const settings: MaterialSettings = { yields: inputs.yields, costs: inputs.costs };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Storage unavailable (e.g. private mode); settings still apply this session.
    }
  }, [inputs.yields, inputs.costs]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    if (!dockOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDockOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [dockOpen]);

  const results = useMemo(() => calculateBuildingMaterials(inputs), [inputs]);

  const pitchData = useMemo(() => parsePitch(inputs.roofPitch), [inputs.roofPitch]);

  const totalArea = results.totalWallArea + results.totalRoofArea;
  const totalBdFt = results.wallBdFt + results.roofBdFt;
  const totalSets = results.openCellSets + results.closedCellSets;

  const set = <K extends keyof BuildingInputs>(field: K, value: BuildingInputs[K]) =>
    setInputs((prev) => ({ ...prev, [field]: value }));

  const wallsOnly = inputs.calculationMode === 'walls';

  const selectMode = (mode: CalculationMode) =>
    setInputs((prev) => ({
      ...prev,
      calculationMode: mode,
      // Roof sections become wall sections so no area is silently dropped.
      additionalAreas:
        mode === 'walls'
          ? prev.additionalAreas.map((area) => ({ ...area, type: 'Wall' as const }))
          : prev.additionalAreas,
    }));

  const resetCalculation = () => {
    setInputs((prev) => {
      const restored = {
        ...structuredClone(DEFAULT_BUILDING_INPUTS),
        yields: prev.yields,
        costs: prev.costs,
      };
      showUndo('Calculation reset', () => setInputs(prev));
      if (navigator.vibrate) navigator.vibrate(50);
      return restored;
    });
    setResetConfirm(false);
  };

  const addArea = () =>
    set('additionalAreas', [...inputs.additionalAreas, { type: 'Wall', length: 0, width: 0 }]);

  const updateArea = (index: number, patch: Partial<AdditionalArea>) =>
    setInputs((prev) => ({
      ...prev,
      additionalAreas: prev.additionalAreas.map((area, i) =>
        i === index ? { ...area, ...patch } : area,
      ),
    }));

  const removeArea = (index: number) => {
    const removed = inputs.additionalAreas[index];
    set(
      'additionalAreas',
      inputs.additionalAreas.filter((_, i) => i !== index),
    );
    showUndo('Area removed', () => setInputs((prev) => ({
      ...prev,
      additionalAreas: [...prev.additionalAreas.slice(0, index), removed, ...prev.additionalAreas.slice(index)],
    })));
  };

  const copySummary = async () => {
    const text = buildSummary(inputs, results);
    let success = false;
    try {
      await navigator.clipboard.writeText(text);
      success = true;
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        success = true;
      } catch {
        // Clipboard fully blocked
      }
      area.remove();
    }
    if (success) {
      setCopied(true);
      if (navigator.vibrate) navigator.vibrate(10);
    } else {
      alert('Copy failed. Please select and copy manually:\n\n' + text);
    }
  };

  const shareSummary = async () => {
    const text = buildSummary(inputs, results);
    if (navigator.share) {
      try {
        await navigator.share({ title: 'RFE Quick Quote Calculator', text });
        if (navigator.vibrate) navigator.vibrate([10, 50, 10]);
        return;
      } catch (error) {
        // Dismissing the share sheet is not a failure — don't fall through to SMS.
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    // Fallback where Web Share is unavailable: open the messaging app, prefilled.
    if (navigator.vibrate) navigator.vibrate([10, 50, 10]);
    window.location.href = `sms:?&body=${encodeURIComponent(text)}`;
  };

  const anySheetOpen = dockOpen || settingsOpen;

  return (
    <>
      <div className={`page${anySheetOpen ? ' sheet-open' : ''}`}>
        <header className="topbar">
          <img
            className="brand-logo"
            src="/assets/rfe-logo.png"
            width={200}
            height={64}
            alt="RFE Foam Equipment. Innovative Equipment Solutions."
          />
          <div className="topbar-title">
            <h1>Quick Quote Calculator</h1>
            <p>Spray foam material take-off</p>
          </div>
          <div className="header-actions">
            <button
              type="button"
              className="btn ghost"
              onClick={() => setResetConfirm(true)}
              aria-label="Reset calculation"
            >
              <ResetIcon />
              <span className="btn-label">Reset</span>
            </button>
            <button
              type="button"
              className="btn icon"
              onClick={() => setSettingsOpen(true)}
              aria-label="Material settings"
            >
              <GearIcon />
            </button>
          </div>
        </header>

        <OfflineBanner />
        <InstallPrompt />

        <div className="layout">
          <div className="col">
            <section className="card">
              <div className="card-head">
                <h2 className="card-title">Building dimensions</h2>
                <span className="pill">{fmt(results.perimeter)} ft perimeter</span>
              </div>

              <div className="field">
                <span className="field-label">Calculation</span>
                <Segmented
                  label="Calculation type"
                  value={inputs.calculationMode}
                  options={MODE_OPTIONS}
                  onChange={selectMode}
                />
              </div>

              <div className="grid-2 stack-top">
                <NumberField
                  label="Length"
                  unit="ft"
                  value={inputs.length}
                  onChange={(value) => set('length', value)}
                />
                <NumberField
                  label="Width"
                  unit="ft"
                  value={inputs.width}
                  onChange={(value) => set('width', value)}
                />
                <NumberField
                  label="Wall height"
                  unit="ft"
                  value={inputs.wallHeight}
                  onChange={(value) => set('wallHeight', value)}
                />
                {!wallsOnly && (
                <div className="field">
                  <label className="field-label" htmlFor="roof-pitch">
                    Roof pitch
                  </label>
                  <div className="input-wrap">
                    <input
                      id="roof-pitch"
                      type="text"
                      inputMode="text"
                      autoComplete="off"
                      placeholder="4/12"
                      value={inputs.roofPitch}
                      onChange={(e) => set('roofPitch', e.target.value)}
                    />
                    <span className="unit">{results.slopeFactor.toFixed(2)}×</span>
                  </div>
                  {inputs.roofPitch && results.slopeFactor === 1 && pitchData.display.startsWith('Invalid') && (
                    <p className="field-hint" style={{ color: 'var(--destructive)' }}>{pitchData.display}</p>
                  )}
                  {!inputs.roofPitch || !pitchData.display.startsWith('Invalid') ? (
                    <p className="field-hint">4/12, 18 deg, or 0</p>
                  ) : null}
                </div>
                )}
              </div>

              <div className="toggles">
                {!wallsOnly && (
                  <Toggle
                    label="Include gables"
                    hint="Adds triangular end-wall area from pitch"
                    checked={inputs.includeGables}
                    onChange={(value) => set('includeGables', value)}
                  />
                )}
                <Toggle
                  label="Metal surface"
                  hint="Adds 15% corrugation coverage"
                  checked={inputs.isMetalSurface}
                  onChange={(value) => set('isMetalSurface', value)}
                />
              </div>

              <div className="chips">
                <span className="chip">
                  Walls <b>{fmt(results.totalWallArea)} sq ft</b>
                </span>
                {!wallsOnly && (
                  <span className="chip">
                    Roof <b>{fmt(results.totalRoofArea)} sq ft</b>
                  </span>
                )}
                {!wallsOnly && inputs.includeGables && (
                  <span className="chip">
                    Gables <b>{fmt(results.gableArea)} sq ft</b>
                  </span>
                )}
              </div>

              <div className="sub-head">
                <h3 className="card-title">Additional areas</h3>
                <button type="button" className="btn small" onClick={addArea}>
                  + Add area
                </button>
              </div>

              {inputs.additionalAreas.length === 0 ? (
                <p className="empty">No extra sections yet. Tap "+ Add area" above to include more walls or roof sections.</p>
              ) : (
                <div className="area-list">
                  {inputs.additionalAreas.map((area, index) => (
                    <div className="area-row" key={index}>
                      <select
                        aria-label={`Area ${index + 1} type`}
                        value={area.type}
                        onChange={(e) =>
                          updateArea(index, { type: e.target.value as AdditionalArea['type'] })
                        }
                      >
                        <option value="Wall">Wall</option>
                        {!wallsOnly && <option value="Roof">Roof</option>}
                      </select>
                      <NumberField
                        label={`Area ${index + 1} length in feet`}
                        srLabel
                        stepper={false}
                        value={area.length}
                        onChange={(value) => updateArea(index, { length: value })}
                      />
                      <span className="times" aria-hidden="true">
                        ×
                      </span>
                      <NumberField
                        label={`Area ${index + 1} width in feet`}
                        srLabel
                        stepper={false}
                        value={area.width}
                        onChange={(value) => updateArea(index, { width: value })}
                      />
                      <span className="area-total">{fmt(area.length * area.width)} sq ft</span>
                      <button
                        type="button"
                        className="remove"
                        aria-label={`Remove area ${index + 1}`}
                        onClick={() => removeArea(index)}
                      >
                        <XIcon />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <div className={`foam-grid${wallsOnly ? ' single' : ''}`}>
              <FoamCard
                title="Walls"
                settings={inputs.wallSettings}
                area={results.totalWallArea}
                onChange={(value) => set('wallSettings', value)}
              />
              {!wallsOnly && (
                <FoamCard
                  title="Roof / ceiling"
                  settings={inputs.roofSettings}
                  area={results.totalRoofArea}
                  onChange={(value) => set('roofSettings', value)}
                />
              )}
            </div>
          </div>

          <aside className="results-aside">
            <ResultsPanel
              results={results}
              copied={copied}
              onCopy={copySummary}
              onShare={shareSummary}
            />
          </aside>
        </div>
      </div>

      <button
        type="button"
        className="dock"
        onClick={() => setDockOpen(true)}
        aria-expanded={dockOpen}
        aria-haspopup="dialog"
      >
        <span className="dock-info">
          <span className="lbl">Total estimate</span>
          <span className="amt">{money(results.totalEstimate)}</span>
        </span>
        <span className="dock-meta">
          {totalSets.toFixed(2)} sets
          <br />
          {fmt(totalBdFt)} bd ft
        </span>
      </button>

      <ResultsSheet
        open={dockOpen}
        results={results}
        copied={copied}
        onCopy={copySummary}
        onShare={shareSummary}
        onClose={() => setDockOpen(false)}
      />

      <SettingsSheet
        open={settingsOpen}
        settings={{ yields: inputs.yields, costs: inputs.costs }}
        onChange={(settings) => setInputs((prev) => ({ ...prev, ...settings }))}
        onRestoreDefaults={() =>
          setInputs((prev) => {
            showUndo('Defaults restored', () => setInputs(prev));
            return {
              ...prev,
              yields: { ...DEFAULT_BUILDING_INPUTS.yields },
              costs: { ...DEFAULT_BUILDING_INPUTS.costs },
            };
          })
        }
        onClose={() => setSettingsOpen(false)}
      />

      {undoState && (
        <div className="undo-toast" role="status" aria-live="polite">
          <span>{undoState.label}</span>
          <button type="button" className="btn small" onClick={() => { undoState.restore(); setUndoState(null); }}>
            Undo
          </button>
        </div>
      )}

      {resetConfirm && (
        <div className="sheet-overlay" onClick={() => setResetConfirm(false)}>
          <div className="sheet-body" role="dialog" aria-modal="true" aria-label="Reset calculation" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-grab" aria-hidden="true" />
            <div style={{ padding: '20px 0' }}>
              <h2 style={{ margin: '0 0 8px', fontSize: '17px', fontWeight: '800' }}>Reset calculation?</h2>
              <p style={{ margin: 0, color: 'var(--ink-2)' }}>All entered dimensions will be cleared. Material settings will be kept.</p>
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
              <button type="button" className="btn ghost wide" onClick={() => setResetConfirm(false)} style={{ flex: 1 }}>
                Cancel
              </button>
              <button type="button" className="btn destructive wide" onClick={resetCalculation} style={{ flex: 1 }}>
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="sr-only" aria-live="polite">
        Total estimate {money(results.totalEstimate)}, including material cost{' '}
        {money(results.materialCost)}, {totalSets.toFixed(2)} sets, {fmt(totalBdFt)} board
        feet across {fmt(totalArea)} square feet.
      </div>
    </>
  );
}

export default App;
