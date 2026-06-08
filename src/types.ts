/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MeditationStep {
  id: string;
  title: string;
  duration: number; // Duration in seconds
  description?: string;
  type?: 'breathwork' | 'meditation' | 'silence' | 'chanting' | 'custom';
}

export interface MeditationRoutine {
  id: string;
  name: string;
  description: string;
  steps: MeditationStep[];
}

export type TimerState = 'idle' | 'running' | 'paused' | 'complete';
