import { BuildingInputs, BuildingResults } from './calculator';
import { fmt, money, money2 } from './format';

export const buildSummary = (inputs: BuildingInputs, results: BuildingResults): string => {
  const wallsOnly = inputs.calculationMode === 'walls';
  const lines: string[] = [];
  const flags = [
    !wallsOnly && inputs.includeGables ? 'gables' : null,
    inputs.isMetalSurface ? 'metal +15%' : null,
  ].filter(Boolean);

  lines.push('RFE Quick Quote Calculator');
  lines.push(
    wallsOnly
      ? `Building ${inputs.length} × ${inputs.width} × ${inputs.wallHeight} ft · walls only`
      : `Building ${inputs.length} × ${inputs.width} × ${inputs.wallHeight} ft · roof ${inputs.roofPitch || 'flat'}`,
  );
  if (flags.length > 0) lines.push(flags.join(' · '));
  lines.push(`Walls: ${fmt(results.totalWallArea)} sq ft · ${fmt(results.wallBdFt)} bd ft`);
  if (!wallsOnly) {
    lines.push(`Roof: ${fmt(results.totalRoofArea)} sq ft · ${fmt(results.roofBdFt)} bd ft`);
  }

  if (results.totalOpenCellBdFt > 0) {
    lines.push(
      `Open cell: ${results.openCellSets.toFixed(2)} sets (~${fmt(results.openCellStrokes)} strokes) · ${money(results.openCellCost)}`,
    );
  }
  if (results.totalClosedCellBdFt > 0) {
    lines.push(
      `Closed cell: ${results.closedCellSets.toFixed(2)} sets (~${fmt(results.closedCellStrokes)} strokes) · ${money(results.closedCellCost)}`,
    );
  }

  lines.push(`Material cost: ${money(results.materialCost)}`);
  return lines.join('\n');
};

export const materialCostPerSqFt = (results: BuildingResults): number => {
  const area = results.totalWallArea + results.totalRoofArea;
  return area > 0 ? results.materialCost / area : 0;
};

export const formatPerSqFt = (results: BuildingResults): string => {
  const area = results.totalWallArea + results.totalRoofArea;
  return area > 0 ? `≈ ${money2(materialCostPerSqFt(results))} per sq ft` : 'Enter dimensions to begin';
};
