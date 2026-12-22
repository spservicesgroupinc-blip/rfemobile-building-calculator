import React from 'react';
import { BuildingResults } from '../calculator';
import { fmt, money } from '../format';
import { formatPerSqFt } from '../summary';
import { CheckIcon, CopyIcon, ShareIcon } from './Icons';

interface ResultsPanelProps {
  results: BuildingResults;
  copied: boolean;
  onCopy: () => void;
  onShare: () => void;
  flat?: boolean;
}

interface FoamRowProps {
  name: string;
  color: string;
  bdFt: number;
  sets: number;
  strokes: number;
  cost: number;
  share: number;
}

const FoamRow: React.FC<FoamRowProps> = ({ name, color, bdFt, sets, strokes, cost, share }) => (
  <div className="foam-row">
    <div className="foam-row-top">
      <span className="dot" style={{ background: color }} />
      <span className="foam-name">{name}</span>
      <span className="foam-sets">{sets.toFixed(2)} sets</span>
      <strong>{money(cost)}</strong>
    </div>
    <div className="bar">
      <span style={{ width: `${share}%`, background: color }} />
    </div>
    <div className="foam-meta">
      {fmt(bdFt)} bd ft · ~{fmt(strokes)} strokes
    </div>
  </div>
);

export const ResultsPanel: React.FC<ResultsPanelProps> = ({
  results,
  copied,
  onCopy,
  onShare,
  flat,
}) => {
  const totalArea = results.totalWallArea + results.totalRoofArea;
  const totalBdFt = results.wallBdFt + results.roofBdFt;
  const totalSets = results.openCellSets + results.closedCellSets;
  const hasFoam = results.totalOpenCellBdFt > 0 || results.totalClosedCellBdFt > 0;

  const shareOf = (cost: number) =>
    results.materialCost > 0 ? Math.max(2, (cost / results.materialCost) * 100) : 0;

  return (
    <div className={`panel${flat ? ' panel-flat' : ''}`}>
      <div className="panel-head">
        <div>
          <span className="panel-eyebrow">Total estimate</span>
          <div className="panel-cost">{money(results.totalEstimate)}</div>
          <span className="panel-sub">{formatPerSqFt(results)}</span>
        </div>
        <div className="panel-actions">
          <button
            type="button"
            className="copy-btn"
            onClick={onCopy}
            aria-label="Copy material summary"
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            className="copy-btn"
            onClick={onShare}
            aria-label="Share or text estimate"
          >
            <ShareIcon />
            <span>Share</span>
          </button>
        </div>
      </div>

      <div className="cost-lines">
        <div>
          <span>Material cost</span>
          <strong>{money(results.materialCost)}</strong>
        </div>
        <div>
          <span>Square-foot cost</span>
          <strong>{money(results.areaCost)}</strong>
        </div>
      </div>

      <div className="stat-grid">
        <div>
          <span>Spray area</span>
          <strong>
            {fmt(totalArea)}
            <small>sq ft</small>
          </strong>
        </div>
        <div>
          <span>Volume</span>
          <strong>
            {fmt(totalBdFt)}
            <small>bd ft</small>
          </strong>
        </div>
        <div>
          <span>Sets</span>
          <strong>{totalSets.toFixed(2)}</strong>
        </div>
      </div>

      <div className="breakdown">
        {hasFoam ? (
          <>
            {results.totalOpenCellBdFt > 0 && (
              <FoamRow
                name="Open cell"
                color="var(--foam-oc)"
                bdFt={results.totalOpenCellBdFt}
                sets={results.openCellSets}
                strokes={results.openCellStrokes}
                cost={results.openCellCost}
                share={shareOf(results.openCellCost)}
              />
            )}
            {results.totalClosedCellBdFt > 0 && (
              <FoamRow
                name="Closed cell"
                color="var(--foam-cc)"
                bdFt={results.totalClosedCellBdFt}
                sets={results.closedCellSets}
                strokes={results.closedCellStrokes}
                cost={results.closedCellCost}
                share={shareOf(results.closedCellCost)}
              />
            )}
          </>
        ) : (
          <p className="panel-empty">Enter building Length, Width, and Wall height above, then set foam Depth on the foam cards to see the breakdown.</p>
        )}
      </div>

      <p className="panel-note">
        Total estimate = foam material + square-foot cost. Excludes equipment and prep
        materials.
      </p>
    </div>
  );
};
