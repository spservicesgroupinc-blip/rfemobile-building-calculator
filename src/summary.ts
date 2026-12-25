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
  const openings = inputs.additionalAreas
    .filter(area => area.type === 'Opening')
    .reduce((total, area) => total + area.length * area.width, 0);
  if (openings > 0) lines.push(`Openings deducted from walls: ${fmt(openings)} sq ft`);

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
  if (inputs.wallSettings.costPerSqFt > 0) {
    lines.push(
      `Walls square-foot cost: ${fmt(results.totalWallArea)} sq ft × ${money2(inputs.wallSettings.costPerSqFt)} = ${money(results.wallAreaCost)}`,
    );
  }
  if (!wallsOnly && inputs.roofSettings.costPerSqFt > 0) {
    lines.push(
      `Roof square-foot cost: ${fmt(results.totalRoofArea)} sq ft × ${money2(inputs.roofSettings.costPerSqFt)} = ${money(results.roofAreaCost)}`,
    );
  }
  if (results.areaCost > 0) {
    lines.push(`Square-foot cost: ${money(results.areaCost)}`);
  }
  if (results.markupCost > 0) lines.push(`Markup: ${money(results.markupCost)}`);
  lines.push(`Total estimate: ${money(results.totalEstimate)}`);
  return lines.join('\n');
};

export const estimatePerSqFt = (results: BuildingResults): number => {
  const area = results.totalWallArea + results.totalRoofArea;
  return area > 0 ? results.totalEstimate / area : 0;
};

export const formatPerSqFt = (results: BuildingResults): string => {
  const area = results.totalWallArea + results.totalRoofArea;
  return area > 0 ? `≈ ${money2(estimatePerSqFt(results))} per sq ft` : 'Enter dimensions to begin';
};
