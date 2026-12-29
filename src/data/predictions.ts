/**
 * Prediction exercises for embedded working models (copy doc §17.1,
 * checked understanding plan Stage 2). Copy is transcribed from the
 * copy doc; every number traces to PartDefs in src/data/parts.ts, the
 * part pages, or the gear ratios guide. Two choices per exercise: the
 * common first guess and the other plausible answer. No scores.
 */
export interface PredictionChoice {
  value: string;
  label: string;
}

export interface PredictionExercise {
  /** Stable id, also the radio group suffix. */
  id: string;
  question: string;
  choices: [PredictionChoice, PredictionChoice];
  correctValue: string;
  /** Outcome shown when the learner picked the correct choice. */
  outcomeCorrect: string;
  /** Outcome shown when the learner picked the other choice. */
  outcomeOther: string;
}

export const PREDICTION_HELPER =
  'Choose an answer, then run the model. You can skip this and run the model straight away.';
export const PREDICTION_EYEBROW = 'Prediction';

const once = { value: 'once', label: 'Once' };

export const PREDICTION_EXERCISES: Record<string, PredictionExercise> = {
  'gear-ratios-chain': {
    id: 'gear-ratios-chain',
    question:
      'The barrel turns once. How many times does the escape wheel turn in the same time?',
    choices: [once, { value: '5040-times', label: '5,040 times' }],
    correctValue: '5040-times',
    outcomeCorrect:
      '5,040 times. The four stages multiply together: 7 × 8 × 7.5 × 12 = 5,040.',
    outcomeOther:
      'Most people guess once first. Look at the escape wheel: 5,040 turns. The four stages multiply together: 7 × 8 × 7.5 × 12 = 5,040.',
  },
  'centre-wheel': {
    id: 'centre-wheel',
    question: 'The barrel turns once. How many times does the centre wheel turn?',
    choices: [once, { value: 'seven-times', label: 'Seven times' }],
    correctValue: 'seven-times',
    outcomeCorrect:
      'Seven times. The great wheel has 84 teeth and the centre pinion has 12 leaves: 84 ÷ 12 = 7.',
    outcomeOther:
      'Most people guess once first. Look at the centre wheel: seven turns. The great wheel has 84 teeth and the pinion has 12 leaves: 84 ÷ 12 = 7.',
  },
  'third-wheel': {
    id: 'third-wheel',
    question: 'The centre wheel turns once. How many times does the third wheel turn?',
    choices: [once, { value: 'eight-times', label: 'Eight times' }],
    correctValue: 'eight-times',
    outcomeCorrect:
      'Eight times. The centre wheel has 80 teeth and the third pinion has 10 leaves: 80 ÷ 10 = 8.',
    outcomeOther:
      'Most people guess once first. Look at the third wheel: eight turns. The centre wheel has 80 teeth and the third pinion has 10 leaves: 80 ÷ 10 = 8.',
  },
  'fourth-wheel': {
    id: 'fourth-wheel',
    question:
      'The centre wheel turns once an hour. How many times does the fourth wheel turn in that hour?',
    choices: [once, { value: '60-times', label: '60 times' }],
    correctValue: '60-times',
    outcomeCorrect:
      '60 times. Centre to third multiplies by 8, and third to fourth by 7.5: 8 × 7.5 = 60. That is one turn a minute.',
    outcomeOther:
      'Most people guess once first. Look at the fourth wheel: 60 turns in the hour. Centre to third multiplies by 8, and third to fourth by 7.5: 8 × 7.5 = 60.',
  },
  'escape-wheel': {
    id: 'escape-wheel',
    question:
      'The escape wheel has 15 teeth and advances half a tooth per beat. How many beats make one full turn?',
    choices: [
      { value: '15-beats', label: '15 beats' },
      { value: '30-beats', label: '30 beats' },
    ],
    correctValue: '30-beats',
    outcomeCorrect:
      '30 beats. Each tooth accounts for two beats, so one turn is 15 × 2 = 30 beats.',
    outcomeOther:
      'Most people guess 15 first. Look at the escape wheel stepping: 30 beats. Each tooth accounts for two beats, so one turn is 15 × 2 = 30 beats.',
  },
  'balance-wheel': {
    id: 'balance-wheel',
    question: 'The balance makes 3 oscillations a second. How many beats is that each second?',
    choices: [
      { value: '3-beats', label: '3 beats' },
      { value: '6-beats', label: '6 beats' },
    ],
    correctValue: '6-beats',
    outcomeCorrect:
      "6 beats. This page's numbers give 21,600 beats an hour, and 21,600 ÷ 3,600 = 6 beats a second.",
    outcomeOther:
      'Most people guess 3 first. Look at the balance and the escape wheel together: 6 beats a second. 21,600 beats an hour is 21,600 ÷ 3,600 = 6 beats a second.',
  },
};

/** Guided step slug to exercise id (steps without one stay prompt-free). */
const GUIDED_PREDICTIONS: Record<string, string> = {
  'centre-wheel': 'centre-wheel',
  'third-wheel': 'third-wheel',
  'fourth-wheel': 'fourth-wheel',
  'escape-wheel': 'escape-wheel',
  'balance-wheel': 'balance-wheel',
};

/** Guide slug to exercise id (guides without one stay prompt-free). */
const GUIDE_PREDICTIONS: Record<string, string> = {
  'gear-ratios': 'gear-ratios-chain',
};

export function predictionForGuidedStep(slug: string): PredictionExercise | undefined {
  const id = GUIDED_PREDICTIONS[slug];
  return id ? PREDICTION_EXERCISES[id] : undefined;
}

export function predictionForGuide(slug: string): PredictionExercise | undefined {
  const id = GUIDE_PREDICTIONS[slug];
  return id ? PREDICTION_EXERCISES[id] : undefined;
}
