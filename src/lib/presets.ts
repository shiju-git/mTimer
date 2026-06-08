/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MeditationRoutine } from '../types';

export const DEFAULT_ROUTINES: MeditationRoutine[] = [
  {
    id: 'mindful-morning',
    name: 'Morning Mindfulness',
    description: 'A perfect wake-up sequence to ground your morning. Combines cleansing breaths, calm silence, and conscious appreciation.',
    steps: [
      {
        id: 'step-morning-1',
        title: 'Cleansing Pranayama',
        duration: 120, // 2 minutes
        description: 'Take slow, intentional breaths. Inhale positivity, exhale sleepiness.',
        type: 'breathwork',
      },
      {
        id: 'step-morning-2',
        title: 'Silent Presence',
        duration: 300, // 5 minutes
        description: 'Observe whatever thoughts or feelings arise without judgment. Simply be here.',
        type: 'silence',
      },
      {
        id: 'step-morning-3',
        title: 'Gratitude Overflow',
        duration: 60, // 1 minute
        description: 'Visualize three things or people you are truly grateful for in this exact moment.',
        type: 'gratitude',
      },
    ],
  },
  {
    id: 'deep-focus',
    name: 'Deep Focus Booster',
    description: 'Calm the amygdala and heighten sensory clarity. Designed to trigger a flow state before complex work or studying.',
    steps: [
      {
        id: 'step-focus-1',
        title: 'Box Breathing (4-4-4-4)',
        duration: 180, // 3 minutes
        description: 'Inhale for 4s, hold for 4s, exhale for 4s, hold for 4s. Follow this box pattern.',
        type: 'breathwork',
      },
      {
        id: 'step-focus-2',
        title: 'Single-Pointed Focus',
        duration: 600, // 10 minutes
        description: 'Focus entirely on a single physical sensation, such as the touch of breath inside your nostrils.',
        type: 'silence',
      },
    ],
  },
  {
    id: 'zen-satori',
    name: 'Zen Satori (Vipassana)',
    description: 'A traditional structured sequence for intermediate practitioners focusing on insight, deep silence, and universal peace.',
    steps: [
      {
        id: 'step-zen-1',
        title: 'Anapana (Breath Observation)',
        duration: 300, // 5 minutes
        description: 'Establish awareness by monitoring the natural rhythm of your breath.',
        type: 'breathwork',
      },
      {
        id: 'step-zen-2',
        title: 'Shikantaza (Just Sitting)',
        duration: 900, // 15 minutes
        description: 'No anchor, no target. Simply let the universe flow through your awareness.',
        type: 'silence',
      },
      {
        id: 'step-zen-3',
        title: 'Metta (Loving Kindness)',
        duration: 180, // 3 minutes
        description: 'Send sincere feelings of peace, joy, and freedom to yourself, loved ones, and eventually all living beings.',
        type: 'gratitude',
      },
    ],
  },
  {
    id: 'afternoon-reset',
    name: 'Quick Rest & Recharge',
    description: 'Brief midday reset to melt screen tension, release shoulder stress, and restore vital focus.',
    steps: [
      {
        id: 'step-reset-1',
        title: 'Somatic Release Breaths',
        duration: 60, // 1 minute
        description: 'Inhale deeply and sigh the air out through your mouth with a sound of relief.',
        type: 'breathwork',
      },
      {
        id: 'step-reset-2',
        title: 'Stillness & Serenity',
        duration: 180, // 3 minutes
        description: 'Settle into absolute stillness. Let your body go limp and heavy.',
        type: 'silence',
      },
      {
        id: 'step-reset-3',
        title: 'Savoring Positive Intent',
        duration: 60, // 1 minute
        description: 'Smile subtly. Direct a warming energy inward, honoring your self-care.',
        type: 'gratitude',
      },
    ],
  },
];

const LOCAL_STORAGE_KEY = 'meditation_routines';

/**
 * Loads custom and default routines from localStorage.
 */
export function loadRoutines(): MeditationRoutine[] {
  try {
    const value = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (value) {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to parse local routines:', e);
  }
  // Fallback to default presets and save them
  saveRoutines(DEFAULT_ROUTINES);
  return DEFAULT_ROUTINES;
}

/**
 * Saves general routines to localStorage.
 */
export function saveRoutines(routines: MeditationRoutine[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(routines));
  } catch (e) {
    console.error('Failed to save routines:', e);
  }
}
