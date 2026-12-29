import { describe, expect, test } from 'vitest';
import {
  PREDICTION_EXERCISES,
  predictionForGuide,
  predictionForGuidedStep,
} from '../src/data/predictions';

/**
 * Prediction exercises (copy doc §17.1): the shipped set behind the
 * gear ratios guide embed and the guided steps. Shape invariants
 * only; the copy itself is pinned by the e2e flows.
 */
describe('prediction exercises', () => {
  test('every exercise has two choices and the correct value is one of them', () => {
    const exercises = Object.values(PREDICTION_EXERCISES);
    expect(exercises.length).toBe(6);
    for (const exercise of exercises) {
      expect(exercise.choices).toHaveLength(2);
      expect(exercise.choices.map((c) => c.value)).toContain(exercise.correctValue);
      expect(exercise.outcomeCorrect.length).toBeGreaterThan(0);
      expect(exercise.outcomeOther.length).toBeGreaterThan(0);
      expect(exercise.outcomeOther).toMatch(/^Most people guess /);
      // Wrong-choice copy stays curious: it differs from the correct
      // outcome but still states the fact (checked per exercise in e2e).
      expect(exercise.outcomeOther).not.toBe(exercise.outcomeCorrect);
    }
  });

  test('no outcome uses failure or scoring language and no em dashes', () => {
    for (const exercise of Object.values(PREDICTION_EXERCISES)) {
      const text = `${exercise.question} ${exercise.outcomeCorrect} ${exercise.outcomeOther}`;
      expect(text).not.toContain('—');
      expect(text.toLowerCase()).not.toMatch(/\b(wrong|incorrect|failed|score|streak)\b/);
    }
  });

  test('guided steps and the gear ratios guide resolve; other pages stay prompt-free', () => {
    for (const slug of ['centre-wheel', 'third-wheel', 'fourth-wheel', 'escape-wheel', 'balance-wheel']) {
      expect(predictionForGuidedStep(slug)?.id).toBe(slug);
    }
    expect(predictionForGuide('gear-ratios')?.id).toBe('gear-ratios-chain');
    expect(predictionForGuidedStep('overview')).toBeUndefined();
    expect(predictionForGuidedStep('mainspring-barrel')).toBeUndefined();
    expect(predictionForGuidedStep('hairspring')).toBeUndefined();
    expect(predictionForGuide('working-in-the-sandbox')).toBeUndefined();
  });
});
