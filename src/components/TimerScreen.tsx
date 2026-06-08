/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { 
  Play, Pause, SkipForward, ArrowLeft, RotateCcw, 
  Wind, Clock, Sparkles 
} from 'lucide-react';
import { MeditationRoutine, MeditationStep } from '../types';
import { playSingingBowl, playCrystalChime, playConsciousnessBell } from '../lib/audio';

interface TimerScreenProps {
  routine: MeditationRoutine;
  onExit: () => void;
}

export default function TimerScreen({ routine, onExit }: TimerScreenProps) {
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const currentStep = routine.steps[currentStepIdx] || routine.steps[0];

  const [remainingSeconds, setRemainingSeconds] = useState<number>(currentStep.duration);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isSessionComplete, setIsSessionComplete] = useState<boolean>(false);

  // For high precision timing: target time in milliseconds
  const targetTimeRef = useRef<number | null>(null);
  const timerIdRef = useRef<number | null>(null);

  // Breathing guide animation state
  const [breathCycle, setBreathCycle] = useState<'inhale' | 'hold-fill' | 'exhale' | 'hold-empty'>('inhale');
  const [breathDuration, setBreathDuration] = useState<number>(0); // count from 0 to 15 (16s cycle)

  // Track interface idle fade-out
  const [isControlsHovered, setIsControlsHovered] = useState<boolean>(true);
  const controlsTimeoutRef = useRef<number | null>(null);

  // Total session statistics
  const totalSessionSeconds = routine.steps.reduce((acc, s) => acc + s.duration, 0);

  // Calculate elapsed time
  const getElapsedSeconds = () => {
    let elapsed = 0;
    for (let i = 0; i < currentStepIdx; i++) {
      elapsed += routine.steps[i].duration;
    }
    elapsed += (currentStep.duration - remainingSeconds);
    return elapsed;
  };

  const elapsedSeconds = getElapsedSeconds();
  const sessionPercent = Math.min(100, Math.round((elapsedSeconds / totalSessionSeconds) * 100));

  // Handle controls hover visibility fade out
  const handleUserActivity = () => {
    setIsControlsHovered(true);
    if (controlsTimeoutRef.current) {
      window.clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = window.setTimeout(() => {
      if (!isPaused && !isSessionComplete) {
        setIsControlsHovered(false);
      }
    }, 4500) as unknown as number;
  };

  useEffect(() => {
    window.addEventListener('mousemove', handleUserActivity);
    window.addEventListener('touchstart', handleUserActivity);
    handleUserActivity();

    return () => {
      window.removeEventListener('mousemove', handleUserActivity);
      window.removeEventListener('touchstart', handleUserActivity);
      if (controlsTimeoutRef.current) {
        window.clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [isPaused, isSessionComplete]);

  // Breathing Guide loop (runs continuously when screen is active)
  useEffect(() => {
    if (isPaused || isSessionComplete) return;

    const interval = setInterval(() => {
      setBreathDuration(prev => {
        const next = (prev + 1) % 16;
        // Map 16 seconds box breathing cycle:
        // 0-3: inhale (4s)
        // 4-7: hold full (4s)
        // 8-11: exhale (4s)
        // 12-15: hold empty (4s)
        if (next >= 0 && next <= 3) setBreathCycle('inhale');
        else if (next >= 4 && next <= 7) setBreathCycle('hold-fill');
        else if (next >= 8 && next <= 11) setBreathCycle('exhale');
        else setBreathCycle('hold-empty');
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPaused, isSessionComplete]);

  // Initialize and run high-fidelity background-safe timer
  useEffect(() => {
    if (isPaused || isSessionComplete) {
      if (timerIdRef.current) {
        clearInterval(timerIdRef.current);
        timerIdRef.current = null;
      }
      return;
    }

    // Set the target end timestamp
    targetTimeRef.current = Date.now() + (remainingSeconds * 1000);

    timerIdRef.current = window.setInterval(() => {
      if (targetTimeRef.current === null) return;

      const deltaMs = targetTimeRef.current - Date.now();
      const deltaSec = Math.max(0, Math.ceil(deltaMs / 1000));

      setRemainingSeconds(deltaSec);

      if (deltaSec <= 0) {
        if (timerIdRef.current) {
          clearInterval(timerIdRef.current);
          timerIdRef.current = null;
        }
        handleStepCompleted();
      }
    }, 100) as unknown as number;

    return () => {
      if (timerIdRef.current) {
        clearInterval(timerIdRef.current);
      }
    };
  }, [isPaused, currentStepIdx, isSessionComplete]);

  // Reset the time remaining on step changes
  useEffect(() => {
    if (!isSessionComplete && routine.steps[currentStepIdx]) {
      setRemainingSeconds(routine.steps[currentStepIdx].duration);
    }
  }, [currentStepIdx, isSessionComplete]);

  // Step Completion transition
  const handleStepCompleted = () => {
    const nextIdx = currentStepIdx + 1;
    if (nextIdx < routine.steps.length) {
      // Transition to next step
      setCurrentStepIdx(nextIdx);
      playSingingBowl(220, 6.0); // Medium resonant singing bowl transition
    } else {
      // Entire session complete
      setIsSessionComplete(true);
      playConsciousnessBell(); // Cathedral deep-resonant finish
    }
  };

  // Skip step manually
  const handleSkipForward = () => {
    playCrystalChime();
    handleStepCompleted();
  };

  // Restart current step or absolute reset
  const handleRestartStep = () => {
    playCrystalChime();
    setRemainingSeconds(currentStep.duration);
    if (!isPaused) {
      targetTimeRef.current = Date.now() + (currentStep.duration * 1000);
    }
  };

  // Play Pause toggling
  const handlePlayPause = () => {
    if (isPaused) {
      targetTimeRef.current = Date.now() + (remainingSeconds * 1000);
      setIsPaused(false);
      playCrystalChime();
    } else {
      setIsPaused(true);
      playSingingBowl(144, 2.5); // Soft low-gong pause signifier
    }
  };

  // Helpers to format seconds remaining
  const formatTime = (totalSecs: number) => {
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const getBreathGuideLabel = () => {
    switch (breathCycle) {
      case 'inhale': return 'Inhale Deeply';
      case 'hold-fill': return 'Hold & Suspend';
      case 'exhale': return 'Exhale Gently';
      case 'hold-empty': return 'Quiet Presence';
      default: return 'Breathe';
    }
  };

  // Curated quotes loaded dynamically based on active exercise type
  const getAmbientQuote = () => {
    const type = currentStep.type || 'silence';
    if (type === 'breathwork') {
      return "Inhale the present, exhale the past.";
    } else if (type === 'gratitude') {
      return "Let your heart dwell on the kindness of this moment.";
    } else {
      return "Quiet the mind, and the soul will speak.";
    }
  };

  const getBreathCircleScale = () => {
    switch (breathCycle) {
      case 'inhale': return 'scale-[1.14] opacity-50';
      case 'hold-fill': return 'scale-[1.18] opacity-70';
      case 'exhale': return 'scale-95 opacity-35';
      case 'hold-empty': return 'scale-90 opacity-20';
      default: return 'scale-100 opacity-30';
    }
  };

  // Circular progress stroke dash offset
  const circum = 2 * Math.PI * 180; // for r=180
  const progressPercent = currentStep.duration > 0 
    ? (remainingSeconds / currentStep.duration) 
    : 1;
  const dashOffset = circum * (1 - progressPercent);

  // Finished Session complete screen
  if (isSessionComplete) {
    return (
      <div className="w-full max-w-lg mx-auto py-16 px-6 text-center animate-fade-in" id="complete_screen">
        <div className="space-y-8" id="complete_content">
          <div className="relative inline-block" id="complete_lotus">
            {/* Pulsing ring background */}
            <div className="absolute inset-0 rounded-full bg-emerald-500/10 border border-emerald-500/20 animate-ping opacity-50"></div>
            <div className="relative w-24 h-24 rounded-full bg-black/40 border border-white/10 flex items-center justify-center text-emerald-400 backdrop-blur-md">
              <Sparkles className="w-9 h-9 animate-pulse" />
            </div>
          </div>

          <div className="space-y-3">
            <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-emerald-400 font-semibold">Namaste</span>
            <h2 className="text-3xl font-sans font-light tracking-tight text-white animate-fade-in">
              Session Completed
            </h2>
            <p className="text-xs text-[#d1dcd7]/60 leading-relaxed max-w-xs mx-auto font-light leading-relaxed">
              You guided your spirit through <span className="text-emerald-400 font-mono font-medium">{formatTime(totalSessionSeconds)}</span> of conscious meditation. Carry this stillness safely with you.
            </p>
          </div>

          {/* Quick Stats Summary */}
          <div className="bg-white/5 border border-white/10 p-5 rounded-2xl space-y-4 text-left text-xs font-light" id="session_stats">
            <h4 className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/40 font-bold border-b border-white/5 pb-2">
              Practice Record
            </h4>
            <div className="flex justify-between items-center text-[#d1dcd7]/80">
              <span className="font-sans">Routine Space:</span>
              <span className="text-white font-medium">{routine.name}</span>
            </div>
            <div className="flex justify-between items-center text-[#d1dcd7]/80">
              <span className="font-sans">Total Blocks:</span>
              <span className="text-white font-mono">{routine.steps.length} of {routine.steps.length}</span>
            </div>
            <div className="flex justify-between items-center text-[#d1dcd7]/80">
              <span className="font-sans">Completed Duration:</span>
              <span className="text-emerald-400 font-mono font-medium">{formatTime(totalSessionSeconds)}</span>
            </div>
          </div>

          {/* Re-trigger Actions */}
          <div className="flex flex-col sm:flex-row items-center gap-3 justify-center pt-4" id="complete_actions">
            <button
              onClick={() => {
                playCrystalChime();
                setCurrentStepIdx(0);
                setRemainingSeconds(routine.steps[0].duration);
                setIsPaused(false);
                setIsSessionComplete(false);
              }}
              className="w-full sm:w-auto px-6 py-3 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-full text-xs font-mono uppercase tracking-widest transition-all duration-300"
              id="restart_session_btn"
            >
              Repeat Session
            </button>
            <button
              onClick={() => {
                playCrystalChime();
                onExit();
              }}
              className="w-full sm:w-auto px-7 py-3 bg-white hover:bg-white/90 text-black font-sans font-semibold rounded-full text-xs transition-all duration-300 hover:scale-103"
              id="return_setup_btn"
            >
              Return to Spaces
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="w-full min-h-[90vh] flex flex-col justify-between items-center py-8 px-4 md:px-8 select-none transition-all duration-700 font-sans"
      id="timer_screen_container"
    >
      {/* Top Header Controls (Quick Escape) */}
      <header 
        className={`w-full max-w-3xl flex justify-between items-center transition-opacity duration-700 ${
          isControlsHovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        id="timer_header"
      >
        <button
          onClick={() => {
            playCrystalChime();
            onExit();
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[#d1dcd7] hover:text-white text-xs font-mono transition-all duration-300"
          id="timer_exit_btn"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Leave Focus
        </button>

        <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/10 text-[10px] uppercase font-mono tracking-widest text-[#d1dcd7]/80" id="timer_routine_label">
          <Clock className="w-3 h-3 text-emerald-400" />
          <span className="truncate max-w-[120px] md:max-w-none">{routine.name}</span>
        </div>
      </header>

      {/* Center Display: Beautiful Rotating SVG Circular Progress + Large Counter */}
      <main className="flex-1 w-full flex flex-col items-center justify-center py-4 relative" id="timer_focal_area">
        
        {/* Absolute Breathing Circle Overlay Layer */}
        <div 
          className={`absolute pointer-events-none z-0 rounded-full border border-emerald-500/10 bg-emerald-550/1 transition-all duration-[4000ms] ease-in-out transform ${getBreathCircleScale()}`}
          style={{ width: '420px', height: '420px' }}
          id="breathing_orb_flair"
        />

        <div className="relative flex items-center justify-center z-10 w-[340px] h-[340px] md:w-[420px] md:h-[420px]" id="circular_progress_wrapper">
          <svg className="w-full h-full -rotate-90">
            {/* Background static circle */}
            <circle 
              cx="50%" 
              cy="50%" 
              r="170" 
              className="text-white/5" 
              strokeWidth="1.5" 
              stroke="currentColor" 
              fill="transparent" 
            />
            {/* Countdown dynamic glowing track */}
            <circle 
              cx="50%" 
              cy="50%" 
              r="170" 
              className="text-emerald-500/35" 
              strokeWidth="2.5" 
              stroke="currentColor" 
              fill="transparent" 
              strokeDasharray={`${circum}`}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 0.15s linear' }}
            />
          </svg>

          {/* Precise counter textual details positioned nested inside */}
          <div className="absolute flex flex-col items-center w-[280px]" id="focus_inner_display">
            <span className="text-[10px] font-mono tracking-[0.35em] text-white/40 uppercase font-semibold h-4 mb-3" id="breath_guide_cue">
              {getBreathGuideLabel()}
            </span>

            {/* Countdown display - extralight thin elegant numerals */}
            <span className="text-7xl md:text-8xl font-sans font-thin tracking-tighter text-white leading-none">
              {formatTime(remainingSeconds)}
            </span>

            {/* Current step banner */}
            <span className="text-sm font-sans font-light tracking-wide text-white mt-4" id="timer_step_title">
              {currentStep.title}
            </span>

            {/* Italicized Zen quote container underneath */}
            <p className="text-xs italic text-[#d1dcd7]/60 font-serif mt-5 px-4 text-center leading-relaxed h-[40px]" id="timer_step_desc">
              &ldquo;{getAmbientQuote()}&rdquo;
            </p>
          </div>
        </div>

      </main>

      {/* Bottom Control Bar: Master Progress + Pure Minimal Controls */}
      <footer className="w-full max-w-xl space-y-6 flex flex-col items-center" id="timer_footer">
        
        {/* Master Progress track */}
        <div className="w-full space-y-2 px-2" id="timer_progress_block">
          <div className="flex justify-between items-center text-[9px] text-[#d1dcd7]/40 font-mono uppercase tracking-[0.2em]">
            <span>Practice completed: {sessionPercent}%</span>
            <span>
              STEP {currentStepIdx + 1} OF {routine.steps.length} • {formatTime(Math.max(0, totalSessionSeconds - elapsedSeconds))} LEFT
            </span>
          </div>

          {/* Clean minimalist progressive line */}
          <div className="h-0.5 bg-white/5 rounded-full overflow-hidden" id="timer_progress_track">
            <div 
              className="h-full bg-emerald-500/40 rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${sessionPercent}%` }}
              id="timer_progress_bar"
            ></div>
          </div>
        </div>

        {/* Tactical round white background primary buttons row */}
        <div 
          className={`flex items-center gap-10 py-2 transition-all duration-700 ${
            isControlsHovered ? 'opacity-100' : 'opacity-20 hover:opacity-100'
          }`}
          id="tactile_buttons_row"
        >
          {/* Rewind active Block */}
          <button
            onClick={handleRestartStep}
            className="p-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white hover:opacity-100 opacity-60 rounded-full transition-all duration-300 active:scale-95 shadow-md"
            title="Restart current step"
            id="btn_restart_step"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Primary Contrast Orb - Black on White */}
          <button
            onClick={handlePlayPause}
            className="w-20 h-20 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform shadow-2xl active:scale-95 cursor-pointer"
            title={isPaused ? 'Resume Practice' : 'Pause Practice'}
            id="btn_play_pause"
          >
            {isPaused ? (
              <Play className="w-6 h-6 fill-black ml-1 text-black" />
            ) : (
              <Pause className="w-6 h-6 fill-black text-black" />
            )}
          </button>

          {/* Skip Block */}
          <button
            onClick={handleSkipForward}
            className="p-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white hover:opacity-100 opacity-60 rounded-full transition-all duration-300 active:scale-95 shadow-md"
            title="Skip current stage"
            id="btn_skip_step"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
      </footer>
    </div>
  );
}
