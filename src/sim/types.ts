export interface Rational {
  num: number;
  den: number;
}

export interface Instance {
  id: string;
  slug: string;
  x: number;
  y: number;
  shaftAngle: number;
}

/**
 * ratioToEscape is the signed angular-velocity ratio
 * (this shaft's speed) / (escape shaft's speed), exact rational.
 * periodS is derived from it against the escape wheel's 5 s period.
 * Both are only present on a running (escapement-seeded, cycle-consistent)
 * shaft.
 */
export interface ShaftState {
  ratioToEscape?: Rational;
  periodS?: number;
  state: 'running' | 'locked' | 'ungated' | 'still';
  inConflictCycle: boolean;
}

export interface SolveResult {
  shafts: Map<string, ShaftState>;
  conflicts: string[][];
  firstMissingLink?: string;
}
