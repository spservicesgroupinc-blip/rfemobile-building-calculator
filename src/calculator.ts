// Building-only material calculations, ported from RFEMOBILE
// (utils/calculatorHelpers.ts, CalculationMode.BUILDING branch).
// Labor, inventory/prep items and saved estimates are excluded (an optional
// per-sq-ft cost can be added on top of the foam material cost).

export type FoamType = 'Open Cell' | 'Closed Cell';
export type AreaType = 'Wall' | 'Roof' | 'Opening';
export type CalculationMode = 'full' | 'walls';

export interface FoamSettings {
  type: FoamType;
  thickness: number;
  wastePercentage: number;
  /** Optional $/sq ft added on top of material cost (e.g. labor). 0 = off. */
  costPerSqFt: number;
}

export interface AdditionalArea {
  type: AreaType;
  length: number;
  width: number;
}

export interface BuildingInputs {
  length: number;
  width: number;
  wallHeight: number;
  roofPitch: string;
  includeGables: boolean;
  isMetalSurface: boolean;
  calculationMode: CalculationMode;
  additionalAreas: AdditionalArea[];
  markupPercentage: number;
  wallSettings: FoamSettings;
  roofSettings: FoamSettings;
  yields: {
    openCell: number;
    closedCell: number;
    openCellStrokes: number;
    closedCellStrokes: number;
  };
  costs: {
    openCell: number;
    closedCell: number;
  };
}

export interface BuildingResults {
  perimeter: number;
  slopeFactor: number;
  slopeDisplay: string;
  baseWallArea: number;
  gableArea: number;
  totalWallArea: number;
  baseRoofArea: number;
  totalRoofArea: number;
  wallBdFt: number;
  roofBdFt: number;
  totalOpenCellBdFt: number;
  totalClosedCellBdFt: number;
  openCellSets: number;
  closedCellSets: number;
  openCellStrokes: number;
  closedCellStrokes: number;
  openCellCost: number;
  closedCellCost: number;
  materialCost: number;
  wallAreaCost: number;
  roofAreaCost: number;
  areaCost: number;
  markupCost: number;
  totalEstimate: number;
}

// Defaults from RFEMOBILE context/CalculatorContext.tsx DEFAULT_STATE.
export const DEFAULT_BUILDING_INPUTS: BuildingInputs = {
  length: 40,
  width: 30,
  wallHeight: 10,
  roofPitch: '4/12',
  includeGables: true,
  isMetalSurface: false,
  calculationMode: 'full',
  additionalAreas: [],
  markupPercentage: 0,
  wallSettings: { type: 'Closed Cell', thickness: 1.0, wastePercentage: 5, costPerSqFt: 0 },
  roofSettings: { type: 'Open Cell', thickness: 4.0, wastePercentage: 5, costPerSqFt: 0 },
  yields: { openCell: 16000, closedCell: 4000, openCellStrokes: 6600, closedCellStrokes: 6600 },
  costs: { openCell: 2000, closedCell: 2600 },
};

/**
 * Parses a pitch string into a slope factor.
 * Supports "X/12" or "Xdeg" / "X deg". Default returns 1 (flat).
 */
export const parsePitch = (input: string): { factor: number; display: string } => {
  if (!input) return { factor: 1, display: 'Flat (1.0)' };

  const cleanInput = input.toLowerCase().trim();

  const ratioMatch = cleanInput.match(/^(\d+(\.\d+)?)\/12$/);
  if (ratioMatch) {
    const rise = parseFloat(ratioMatch[1]);
    const factor = Math.sqrt(1 + Math.pow(rise / 12, 2));
    return { factor, display: `${rise}/12 (${factor.toFixed(3)})` };
  }

  const degMatch = cleanInput.match(/^(\d+(\.\d+)?)\s*(deg|degrees?|°)$/);
  if (degMatch) {
    const deg = parseFloat(degMatch[1]);
    if (deg >= 90) return { factor: 1, display: 'Enter an angle below 90°' };
    const rad = deg * (Math.PI / 180);
    const factor = 1 / Math.cos(rad);
    return { factor, display: `${deg}° (${factor.toFixed(3)})` };
  }

  const numMatch = cleanInput.match(/^(\d+(\.\d+)?)$/);
  if (numMatch) {
    const rise = parseFloat(numMatch[1]);
    const factor = Math.sqrt(1 + Math.pow(rise / 12, 2));
    return { factor, display: `${rise}/12 (${factor.toFixed(3)})` };
  }

  return { factor: 1, display: 'Enter a pitch like 4/12 or 18 deg' };
};

const round2 = (num: number): number => {
  return Math.round((num + Number.EPSILON) * 100) / 100;
};

export const calculateBuildingMaterials = (state: BuildingInputs): BuildingResults => {
  const {
    length, width, wallHeight, roofPitch,
    includeGables, isMetalSurface, wallSettings, roofSettings,
    additionalAreas, calculationMode,
  } = state;

  const wallsOnly = calculationMode === 'walls';
  const pitchData = parsePitch(roofPitch);
  const slopeFactor = pitchData.factor;

  // Metal Surface Factor: Adds 15% to account for corrugation ridges
  const surfaceFactor = isMetalSurface ? 1.15 : 1.0;

  // Full building geometry (CalculationMode.BUILDING only)
  const perimeter = 2 * (length + width);
  const baseWallArea = perimeter * wallHeight;
  const baseRoofArea = wallsOnly ? 0 : length * width * slopeFactor;

  let gableArea = 0;
  if (includeGables && !wallsOnly) {
    const riseOver12 = Math.sqrt(Math.pow(slopeFactor, 2) - 1);
    gableArea = width * ((width / 2) * riseOver12);
  }

  // Additional areas
  // In walls-only mode every additional area counts as wall area.
  const additionalWallArea = additionalAreas
    .filter((a) => a.type === 'Wall')
    .reduce((sum, a) => sum + a.length * a.width, 0);
  const openingArea = additionalAreas
    .filter((a) => a.type === 'Opening')
    .reduce((sum, a) => sum + a.length * a.width, 0);
  const additionalRoofArea = wallsOnly
    ? 0
    : additionalAreas
        .filter((a) => a.type === 'Roof')
        .reduce((sum, a) => sum + a.length * a.width, 0);

  const totalWallArea = Math.max(0, baseWallArea + gableArea + additionalWallArea - openingArea) * surfaceFactor;
  const totalRoofArea = (baseRoofArea + additionalRoofArea) * surfaceFactor;

  // Board feet
  const wallBdFt = totalWallArea * wallSettings.thickness * (1 + wallSettings.wastePercentage / 100);
  const roofBdFt = totalRoofArea * roofSettings.thickness * (1 + roofSettings.wastePercentage / 100);

  // Aggregate by foam type
  let totalOpenCellBdFt = 0;
  let totalClosedCellBdFt = 0;
  if (wallSettings.type === 'Open Cell') totalOpenCellBdFt += wallBdFt;
  else totalClosedCellBdFt += wallBdFt;
  if (roofSettings.type === 'Open Cell') totalOpenCellBdFt += roofBdFt;
  else totalClosedCellBdFt += roofBdFt;

  // Sets and strokes required
  const openCellSets = state.yields.openCell > 0 ? totalOpenCellBdFt / state.yields.openCell : 0;
  const closedCellSets = state.yields.closedCell > 0 ? totalClosedCellBdFt / state.yields.closedCell : 0;
  const openCellStrokes = openCellSets * (state.yields.openCellStrokes || 6600);
  const closedCellStrokes = closedCellSets * (state.yields.closedCellStrokes || 6600);

  // Foam material cost
  const openCellCost = openCellSets * (state.costs.openCell || 0);
  const closedCellCost = closedCellSets * (state.costs.closedCell || 0);
  const materialCost = round2(openCellCost + closedCellCost);

  // Optional square-foot cost, priced on total spray area per section.
  // Walls-only mode zeroes the roof area, so its sq-ft cost drops out too.
  const wallAreaCost = round2(totalWallArea * (wallSettings.costPerSqFt || 0));
  const roofAreaCost = round2(totalRoofArea * (roofSettings.costPerSqFt || 0));
  const areaCost = round2(wallAreaCost + roofAreaCost);
  const markupCost = round2((materialCost + areaCost) * ((state.markupPercentage || 0) / 100));
  const totalEstimate = round2(materialCost + areaCost + markupCost);

  return {
    perimeter: round2(perimeter),
    slopeFactor,
    slopeDisplay: pitchData.display,
    baseWallArea: round2(baseWallArea),
    gableArea: round2(gableArea),
    totalWallArea: round2(totalWallArea),
    baseRoofArea: round2(baseRoofArea),
    totalRoofArea: round2(totalRoofArea),
    wallBdFt: round2(wallBdFt),
    roofBdFt: round2(roofBdFt),
    totalOpenCellBdFt: round2(totalOpenCellBdFt),
    totalClosedCellBdFt: round2(totalClosedCellBdFt),
    openCellSets: round2(openCellSets),
    closedCellSets: round2(closedCellSets),
    openCellStrokes: Math.round(openCellStrokes),
    closedCellStrokes: Math.round(closedCellStrokes),
    openCellCost: round2(openCellCost),
    closedCellCost: round2(closedCellCost),
    materialCost,
    wallAreaCost,
    roofAreaCost,
    areaCost,
    markupCost,
    totalEstimate,
  };
};
