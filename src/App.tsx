/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { loadRoutines, saveRoutines } from './lib/presets';
import { MeditationRoutine } from './types';
import SetupScreen from './components/SetupScreen';
import TimerScreen from './components/TimerScreen';
import { Sparkles, Moon, Wind } from 'lucide-react';

export default function App() {
  // Load routines from localStorage or default presets
  const [routines, setRoutines] = useState<MeditationRoutine[]>(() => loadRoutines());
  const [activeRoutine, setActiveRoutine] = useState<MeditationRoutine | null>(null);

  // Persistence callback
  const handleSaveRoutines = (updated: MeditationRoutine[]) => {
    setRoutines(updated);
    saveRoutines(updated);
  };

  // Session start
  const handleStartSession = (routine: MeditationRoutine) => {
    setActiveRoutine(routine);
  };

  // Session escape / complete return
  const handleExitSession = () => {
    setActiveRoutine(null);
    // Reload routines to sync any fresh changes
    setRoutines(loadRoutines());
  };

  return (
    <div 
      className="min-h-screen bg-[#0d1110] text-[#d1dcd7] flex flex-col justify-between relative overflow-hidden selection:bg-emerald-500/20 selection:text-emerald-100 transition-all duration-1000"
      id="app_container"
    >
      {/* Soft Ambient Visual Orbs in the background from Artistic Flair */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[80%] bg-[#1b2b24] rounded-full blur-[140px] opacity-30 pointer-events-none z-0" id="ambient_orb_1"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[70%] bg-[#16212c] rounded-full blur-[120px] opacity-20 pointer-events-none z-0" id="ambient_orb_2"></div>

      {/* Main Screen Content Router */}
      <div className="relative z-10 flex-1 flex flex-col justify-center w-full" id="screen_content">
        {activeRoutine ? (
          <TimerScreen 
            routine={activeRoutine} 
            onExit={handleExitSession} 
          />
        ) : (
          <SetupScreen 
            routines={routines}
            onSaveRoutines={handleSaveRoutines}
            onStartSession={handleStartSession}
          />
        )}
      </div>

      {/* Super Minimalist Page Footer */}
      {!activeRoutine && (
        <div className="relative z-10 w-full text-center border-t border-white/5 bg-black/10 backdrop-blur-md py-5" id="page_footer">
          <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] font-mono text-zinc-500">
            <div className="flex items-center gap-1.5 justify-center sm:justify-start">
              <Moon className="w-3.5 h-3.5 text-zinc-500" />
              <span>Offline-safe Local Storage Enabled</span>
            </div>
            
            <div className="text-zinc-500 font-light font-sans">
              Designed as a sanctuary for focused conscious breathing.
            </div>

            <div className="flex items-center gap-1">
              <Wind className="w-3 h-3 text-emerald-500/30" />
              <span>Version 1.2 • Artistic Zen Studio</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
