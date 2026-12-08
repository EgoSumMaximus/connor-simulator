// Small helpers shared by several chapters.
import * as K from '../kit.js';
import { G } from '../state.js';

// Callbacks for drive scenes with traffic lights that target Connor.
export function redLights() {
  return {
    onRed() {
      const n = K.inc('redCount');
      K.rage(1.5, n > 3 ? 'Every. Single. Light.' : 'Red light.');
      if (n >= 6) K.ach('redlight');
    },
    onRan() {
      if (!K.has('ticket')) K.give('ticket');
      K.ach('ticket');
      K.rage(2, 'Ticket for a light that turned red at you.');
    },
  };
}

// Morning for chapters 3+: get up = get dressed on autopilot.
export async function autoMorning(text) {
  if (G.flags.awake) return K.N('You\'re up. Unfortunately.');
  G.flags.awake = true;
  G.flags.dressed = true;
  await K.N(text || 'You get up and get dressed on autopilot. Jeans. T-shirt. Fluff.');
  if (!K.has('keys')) K.give('keys');
}

export async function needMorning(e) {
  if (e.id !== 'frontdoor') return true;
  if (!G.flags.awake) { await K.N('You\'re still in bed. Spiritually and physically. Use the bed.'); return false; }
  return true;
}
