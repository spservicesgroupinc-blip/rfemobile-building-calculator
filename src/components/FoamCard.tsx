import React from 'react';
import { FoamSettings } from '../calculator';
import { fmt } from '../format';
import { NumberField } from './NumberField';
import { Segmented } from './Segmented';

const TYPE_OPTIONS = [
  { value: 'Open Cell', label: 'Open cell' },
  { value: 'Closed Cell', label: 'Closed cell' },
] as const;

interface FoamCardProps {
  title: string;
  settings: FoamSettings;
  area: number;
  onChange: (settings: FoamSettings) => void;
}

export const FoamCard: React.FC<FoamCardProps> = ({ title, settings, area, onChange }) => {
  const bdFt = area * settings.thickness * (1 + settings.wastePercentage / 100);

  return (
    <section className="foam-card">
      <div className="foam-card-head">
        <h2 className="card-title">{title}</h2>
        <span className="pill">{fmt(area)} sq ft</span>
      </div>

      <details className="foam-details">
      <summary>{settings.type} · {settings.thickness} in · {settings.wastePercentage}% waste <span>Edit</span></summary>
      <Segmented
        label={`${title} foam type`}
        value={settings.type}
        options={TYPE_OPTIONS}
        onChange={(type) => onChange({ ...settings, type })}
      />

      <div className="grid-2 stack-top">
        <div className="pitch-presets" aria-label={`${title} depth presets`}>
          {[1, 2, 3, 4].map(depth => <button type="button" key={depth} aria-pressed={settings.thickness === depth}
            onClick={() => onChange({ ...settings, thickness: depth })}>{depth} in</button>)}
        </div>
        <NumberField
          label="Depth"
          unit="in"
          step={0.5}
          value={settings.thickness}
          onChange={(thickness) => onChange({ ...settings, thickness })}
        />
        <NumberField
          label="Waste"
          unit="%"
          step={1}
          value={settings.wastePercentage}
          onChange={(wastePercentage) => onChange({ ...settings, wastePercentage })}
        />
        <NumberField
          label="Cost per sq ft"
          unit="$"
          step={0.25}
          hint="Added on top of material cost"
          value={settings.costPerSqFt}
          onChange={(costPerSqFt) => onChange({ ...settings, costPerSqFt })}
        />
      </div>
      </details>

      <p className="foam-card-foot">
        <span>{settings.type}</span>
        <b>{fmt(bdFt)} bd ft</b>
      </p>
    </section>
  );
};
