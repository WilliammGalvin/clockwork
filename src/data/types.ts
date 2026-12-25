export type LayerId = 'mainplate' | 'gear-train' | 'bridges' | 'dial-hands';

export interface ElementDef {
  teeth: number;
  moduleMm: number;
  pitchRadiusMm: number;
  planeY: number;
}

export interface PartDef {
  slug: string;
  geared: boolean;
  wheel?: ElementDef;
  pinion?: ElementDef;
  greatWheel?: ElementDef;
  clubTeeth?: boolean;
  homeLayer: LayerId;
  trayGroup: string;
  trayLabel: string;
  canonicalPeriodS?: number;
}
