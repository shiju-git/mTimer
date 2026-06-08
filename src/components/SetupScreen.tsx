/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Play, Plus, Trash2, ChevronUp, ChevronDown, Save, 
  Volume2, Sparkles, Wind, Layers, RefreshCw, CheckCircle
} from 'lucide-react';
import { MeditationRoutine, MeditationStep } from '../types';
import { playSingingBowl, playCrystalChime, playConsciousnessBell, warmUpAudio } from '../lib/audio';

interface SetupScreenProps {
  routines: MeditationRoutine[];
  onSaveRoutines: (routines: MeditationRoutine[]) => void;
  onStartSession: (routine: MeditationRoutine) => void;
}

export default function SetupScreen({ routines, onSaveRoutines, onStartSession }: SetupScreenProps) {
  const [selectedRoutineId, setSelectedRoutineId] = useState<string>(routines[0]?.id || '');
  const [editingRoutine, setEditingRoutine] = useState<MeditationRoutine | null>(() => {
    const r = routines.find(x => x.id === selectedRoutineId);
    return r ? JSON.parse(JSON.stringify(r)) : null; // deep copy
  });
  const [isSavedNotice, setIsSavedNotice] = useState<boolean>(false);

  // Sync when selected routine changes
  const handleSelectRoutine = (id: string) => {
    setSelectedRoutineId(id);
    const r = routines.find(x => x.id === id);
    if (r) {
      setEditingRoutine(JSON.parse(JSON.stringify(r)));
    }
    warmUpAudio(); // Warm up context inside interaction
  };

  const handleRoutineNameChange = (name: string) => {
    if (!editingRoutine) return;
    setEditingRoutine({ ...editingRoutine, name });
  };

  const handleRoutineDescChange = (description: string) => {
    if (!editingRoutine) return;
    setEditingRoutine({ ...editingRoutine, description });
  };

  // Step changes
  const handleUpdateStep = (stepId: string, updates: Partial<MeditationStep>) => {
    if (!editingRoutine) return;
    const updatedSteps = editingRoutine.steps.map(step => {
      if (step.id === stepId) {
        return { ...step, ...updates };
      }
      return step;
    });
    setEditingRoutine({ ...editingRoutine, steps: updatedSteps });
  };

  // Add Step
  const handleAddStep = () => {
    if (!editingRoutine) return;
    const newStep: MeditationStep = {
      id: `step-custom-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      title: 'Mindful Focus',
      duration: 300, // default 5 minutes
      type: 'silence',
      description: 'Relax your body and gently focus your mind.',
    };
    setEditingRoutine({
      ...editingRoutine,
      steps: [...editingRoutine.steps, newStep],
    });
  };

  // Delete Step
  const handleDeleteStep = (stepId: string) => {
    if (!editingRoutine || editingRoutine.steps.length <= 1) return; // at least 1 step required
    setEditingRoutine({
      ...editingRoutine,
      steps: editingRoutine.steps.filter(s => s.id !== stepId),
    });
  };

  // Move Step (Reorder)
  const handleMoveStep = (index: number, direction: 'up' | 'down') => {
    if (!editingRoutine) return;
    const stepsCopy = [...editingRoutine.steps];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= stepsCopy.length) return;

    // Swap
    const temp = stepsCopy[index];
    stepsCopy[index] = stepsCopy[targetIndex];
    stepsCopy[targetIndex] = temp;

    setEditingRoutine({
      ...editingRoutine,
      steps: stepsCopy,
    });
  };

  // Create a brand new custom routine
  const handleCreateNewRoutine = () => {
    const newRoutine: MeditationRoutine = {
      id: `routine-custom-${Date.now()}`,
      name: 'Evening Stillness',
      description: 'A customizable meditation sequence tailor-made for evening relaxation and mindfulness.',
      steps: [
        {
          id: `step-init-${Date.now()}-1`,
          title: 'Deep Pranayama',
          duration: 120,
          type: 'breathwork',
          description: 'A brief breathing sequence to slow down and prepare.'
        },
        {
          id: `step-init-${Date.now()}-2`,
          title: 'Silent Presence',
          duration: 300,
          type: 'silence',
          description: 'Enter pure introspective silence.'
        },
      ]
    };

    // Update global list immediately
    const updated = [...routines, newRoutine];
    onSaveRoutines(updated);
    setSelectedRoutineId(newRoutine.id);
    setEditingRoutine(JSON.parse(JSON.stringify(newRoutine)));
    
    // Play sweet crystal ring of creation
    playCrystalChime();
  };

  // Save changes to the selected routine
  const handleSaveRoutine = () => {
    if (!editingRoutine) return;
    const updatedRoutines = routines.map(r => {
      if (r.id === editingRoutine.id) {
        return editingRoutine;
      }
      return r;
    });
    onSaveRoutines(updatedRoutines);
    setIsSavedNotice(true);
    playCrystalChime();
    setTimeout(() => setIsSavedNotice(false), 2500);
  };

  // Delete selection
  const handleDeleteRoutine = () => {
    if (routines.length <= 1) return; // keep at least one
    const updated = routines.filter(r => r.id !== selectedRoutineId);
    onSaveRoutines(updated);
    // Switch to first remaining
    const head = updated[0];
    setSelectedRoutineId(head.id);
    setEditingRoutine(JSON.parse(JSON.stringify(head)));
    playSingingBowl(293.66, 4.0);
  };

  // Helper to convert total seconds into min/sec breakdown
  const getMinSec = (totalSec: number) => {
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return { min, sec };
  };

  // Total session length calculator
  const getTotalDurationString = (steps: MeditationStep[]) => {
    const totalSecNode = steps.reduce((acc, step) => acc + step.duration, 0);
    const min = Math.floor(totalSecNode / 60);
    const sec = totalSecNode % 60;
    if (sec === 0) return `${min}m`;
    return `${min}m ${sec}s`;
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 md:py-12 animate-fade-in" id="setup_screen_container">
      {/* Soft Header */}
      <header className="mb-10 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-6 border-b border-white/5 pb-8" id="setup_header">
        <div>
          <div className="flex items-center justify-center md:justify-start gap-2.5 mb-2">
            <span className="p-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Sparkles className="w-4 h-4 animate-pulse" />
            </span>
            <span className="text-xs uppercase tracking-[0.25em] text-white/40 font-semibold font-mono">ZenFlow Studio</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-sans font-light tracking-tight text-white" id="setup_title">
            Conscious Spaces
          </h1>
          <p className="text-xs text-[#d1dcd7]/60 mt-2 font-light max-w-lg leading-relaxed">
            Cultivate calm and balance through bespoke multi-stage breathing & silent meditation flows.
          </p>
        </div>

        {/* Dynamic & Pure Web Audio Synth Sound Bar */}
        <div className="bg-white/5 border border-white/10 rounded-2xl px-5 py-4 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left w-full sm:w-auto" id="sound_tester_panel">
          <div>
            <div className="flex items-center gap-2 justify-center sm:justify-start mb-1">
              <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[10px] font-mono font-medium tracking-widest text-emerald-400 uppercase">Acoustic Samples</span>
            </div>
            <p className="text-[10px] text-[#d1dcd7]/30 font-light">Warm up/test pure singing bell models</p>
          </div>
          <div className="flex items-center gap-2" id="sound_actions">
            <button
              onClick={() => { warmUpAudio(); playCrystalChime(); }}
              className="py-1.5 px-3 text-[10px] uppercase tracking-widest rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white font-mono transition-all duration-300"
              title="Test pure high frequency healing bell"
              id="test_crystal_btn"
            >
              🔔 Bell
            </button>
            <button
              onClick={() => { warmUpAudio(); playSingingBowl(144, 5.0); }}
              className="py-1.5 px-3 text-[10px] uppercase tracking-widest rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white font-mono transition-all duration-300"
              title="Test warm metallic resonance singing bowl"
              id="test_bowl_btn"
            >
              🥣 Bowl
            </button>
            <button
              onClick={() => { warmUpAudio(); playConsciousnessBell(); }}
              className="py-1.5 px-3 text-[10px] uppercase tracking-widest rounded-lg bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-400 font-mono transition-all duration-300"
              title="Test the multi-frequency choral finish"
              id="test_chorus_btn"
            >
              ✨ Deep Gong
            </button>
          </div>
        </div>
      </header>

      {/* Main Grid Layout from Design Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in" id="setup_grid">
        {/* Left Column: Routines Directory Sidebar */}
        <aside className="lg:col-span-4 flex flex-col gap-4" id="routine_sidebar">
          <div className="flex items-center justify-between px-1" id="sidebar_actions">
            <h3 className="text-xs font-mono font-semibold text-white/40 uppercase tracking-[0.2em]">
              Available Routines
            </h3>
            <button
              onClick={handleCreateNewRoutine}
              className="flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 transition-colors font-mono tracking-wider py-1 px-2.5 rounded-lg hover:bg-emerald-500/5"
              id="new_routine_btn"
            >
              <Plus className="w-3.5 h-3.5" />
              New Flow
            </button>
          </div>

          <div className="space-y-3.5 max-h-[520px] overflow-y-auto pr-1" id="routines_list_scroll">
            {routines.map((routine) => {
              const isSelected = selectedRoutineId === routine.id;
              const totalSec = routine.steps.reduce((acc, st) => acc + st.duration, 0);
              const minText = Math.floor(totalSec / 60);

              return (
                <div
                  key={routine.id}
                  onClick={() => handleSelectRoutine(routine.id)}
                  className={`p-5 rounded-2xl cursor-pointer text-left transition-all duration-300 border ${
                    isSelected
                      ? 'bg-white/10 border-white/20 select-none shadow-[0_8px_32px_rgba(0,0,0,0.2)]'
                      : 'bg-white/5 border-white/[0.03] opacity-60 hover:opacity-100 hover:bg-white/10'
                  }`}
                  id={`routine_card_${routine.id}`}
                >
                  <div className="flex justify-between items-start gap-2 mb-1">
                    <h4 className={`text-base font-medium tracking-tight ${isSelected ? 'text-white' : 'text-[#d1dcd7]'}`}>
                      {routine.name || 'Untitled Routine'}
                    </h4>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/30 text-white/50 shrink-0 border border-white/5">
                      {minText}m
                    </span>
                  </div>
                  <p className="text-xs text-[#d1dcd7]/50 line-clamp-2 leading-relaxed mb-4 font-light">
                    {routine.description || 'No description customized yet.'}
                  </p>
                  
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-white/5 pt-3 text-[10px] text-[#d1dcd7]/40">
                    <Layers className="w-3.5 h-3.5 text-white/20 mr-1" />
                    {routine.steps.map((st, i) => (
                      <React.Fragment key={st.id}>
                        <span className="hover:text-white transition-colors" title={st.title}>
                          {st.title.slice(0, 16)}{st.title.length > 16 ? '..' : ''}
                        </span>
                        {i < routine.steps.length - 1 && <span className="text-white/20">&rarr;</span>}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Right Column: Active Routine Workbench editor */}
        <main className="lg:col-span-8 bg-black/20 backdrop-blur-2xl border border-white/5 rounded-2xl p-6 md:p-8 flex flex-col justify-between" id="routine_workbench">
          {editingRoutine ? (
            <div className="space-y-6 text-left" id="workbench_active_routine">
              {/* Routine Meta Info */}
              <div className="space-y-4" id="routine_meta_group">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-8">
                    <label className="block text-[10px] font-mono tracking-[0.2em] text-white/40 uppercase mb-1.5 font-semibold">
                      Flow Name
                    </label>
                    <input
                      type="text"
                      className="w-full bg-white/5 hover:bg-white/10 focus:bg-white/10 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder-white/20 focus:outline-none transition-all duration-300 font-sans tracking-wide"
                      placeholder="e.g. Evening Stillness"
                      value={editingRoutine.name}
                      onChange={(e) => handleRoutineNameChange(e.target.value)}
                      id="input_routine_name"
                    />
                  </div>
                  <div className="md:col-span-4 flex items-end">
                    <div className="w-full px-4 py-3 bg-[#0d1110] border border-white/5 rounded-2xl flex items-center justify-between text-xs text-[#d1dcd7]/60 font-mono">
                      <span>Total Steps:</span>
                      <span className="text-emerald-400 font-semibold text-sm">{editingRoutine.steps.length}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono tracking-[0.2em] text-white/40 uppercase mb-1.5 font-semibold">
                    Description / Purpose
                  </label>
                  <textarea
                    rows={2}
                    className="w-full bg-white/5 hover:bg-white/10 focus:bg-white/10 border border-white/10 rounded-2xl px-4 py-3 text-[#d1dcd7]/80 placeholder-white/20 focus:outline-none transition-all duration-300 text-xs font-light resize-none leading-relaxed"
                    placeholder="Describe the mood or intention of this zen meditation block..."
                    value={editingRoutine.description}
                    onChange={(e) => handleRoutineDescChange(e.target.value)}
                    id="input_routine_description"
                  />
                </div>
              </div>

              {/* Steps Section Heading */}
              <div className="border-t border-white/5 pt-5 mt-6 flex justify-between items-center" id="steps_sub_header">
                <div>
                  <h4 className="text-sm font-medium text-white tracking-tight">
                    Chronological Steps
                  </h4>
                  <p className="text-[11px] text-[#d1dcd7]/40 font-light">
                    Stages transition automatically in sequence when completed.
                  </p>
                </div>
                <button
                  onClick={handleAddStep}
                  className="flex items-center gap-2 py-2 px-4 bg-white/5 hover:bg-white/10 border border-white/10 text-emerald-400 hover:text-emerald-300 rounded-xl text-xs font-mono transition-all duration-300"
                  id="add_step_btn"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Step
                </button>
              </div>

              {/* Scrollable Step list */}
              <div className="space-y-4 max-h-[380px] overflow-y-auto pr-2" id="steps_editor_list">
                {editingRoutine.steps.map((step, idx) => {
                  const { min, sec } = getMinSec(step.duration);
                  
                  return (
                    <div 
                      key={step.id} 
                      className="p-5 bg-white/5 border border-white/10 hover:border-white/15 rounded-2xl flex flex-col md:flex-row gap-5 items-start md:items-center relative group"
                      id={`step_editor_item_${step.id}`}
                    >
                      {/* Step Number Badge */}
                      <div className="flex md:flex-col items-center gap-2.5 self-stretch md:self-auto" id="step_order_panel">
                        <span className="w-7 h-7 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center text-xs text-white font-mono font-medium shadow-inner">
                          {idx + 1}
                        </span>
                        
                        {/* Step Ordering controls */}
                        <div className="flex md:flex-row gap-1 ml-auto md:ml-0">
                          <button
                            onClick={() => handleMoveStep(idx, 'up')}
                            disabled={idx === 0}
                            className="p-1.5 rounded-lg hover:bg-white/10 text-white/50 hover:text-white disabled:opacity-20 disabled:hover:bg-transparent"
                            title="Move Step Up"
                            id={`move_up_${step.id}`}
                          >
                            <ChevronUp className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleMoveStep(idx, 'down')}
                            disabled={idx === editingRoutine.steps.length - 1}
                            className="p-1.5 rounded-lg hover:bg-white/10 text-white/50 hover:text-white disabled:opacity-20 disabled:hover:bg-transparent"
                            title="Move Step Down"
                            id={`move_down_${step.id}`}
                          >
                            <ChevronDown className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Title & Description editing */}
                      <div className="flex-1 space-y-2.5 w-full" id={`step_input_fields_${step.id}`}>
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                          <div className="md:col-span-8">
                            <input
                              type="text"
                              value={step.title}
                              onChange={(e) => handleUpdateStep(step.id, { title: e.target.value })}
                              className="w-full bg-black/40 hover:bg-black/60 focus:bg-black/85 border border-white/5 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-white/25 transition-colors"
                              placeholder="Step Name (e.g. Box Breathing)"
                              id={`input_step_title_${step.id}`}
                            />
                          </div>
                          
                          {/* Step category type selector */}
                          <div className="md:col-span-4">
                            <select
                              value={step.type || 'silence'}
                              onChange={(e) => handleUpdateStep(step.id, { type: e.target.value as any })}
                              className="w-full bg-black/40 border border-white/5 rounded-xl px-3 py-2 text-xs text-[#d1dcd7]/80 focus:outline-none focus:border-white/20 transition-colors cursor-pointer"
                              id={`select_step_type_${step.id}`}
                            >
                              <option value="breathwork">💨 Breathwork</option>
                              <option value="silence">🧘 Silence</option>
                              <option value="gratitude">🙏 Gratitude</option>
                              <option value="custom">🌌 Custom Zen</option>
                            </select>
                          </div>
                        </div>

                        {/* Short step micro guidance */}
                        <input
                          type="text"
                          value={step.description || ''}
                          onChange={(e) => handleUpdateStep(step.id, { description: e.target.value })}
                          className="w-full text-xs text-[#d1dcd7]/40 bg-transparent border-b border-transparent focus:border-b focus:border-white/10 pb-1 focus:outline-none font-light placeholder-white/10 transition-all duration-300"
                          placeholder="Micro guidance note (e.g., Inhale for 4s, hold for 4s)..."
                          id={`input_step_desc_${step.id}`}
                        />
                      </div>

                      {/* Duration adjustments: Minutes & seconds */}
                      <div className="flex md:flex-col items-center gap-2 border-l border-white/5 pl-0 md:pl-4 self-stretch md:self-auto justify-between md:justify-center" id="durations_controls">
                        <div className="flex items-center gap-1.5">
                          {/* Min selector */}
                          <div className="flex flex-col items-center">
                            <span className="text-[9px] font-mono text-white/30 uppercase tracking-widest mb-1 font-semibold">Min</span>
                            <input
                              type="number"
                              min={0}
                              max={120}
                              value={min}
                              onChange={(e) => {
                                const newMin = Math.max(0, parseInt(e.target.value) || 0);
                                handleUpdateStep(step.id, { duration: (newMin * 60) + sec });
                              }}
                              className="w-12 bg-black/40 text-center border border-white/5 rounded-lg px-1 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-white/20"
                              id={`input_step_min_${step.id}`}
                            />
                          </div>

                          <span className="text-white/20 mt-4">:</span>

                          {/* Sec selector */}
                          <div className="flex flex-col items-center">
                            <span className="text-[9px] font-mono text-white/30 uppercase tracking-widest mb-1 font-semibold">Sec</span>
                            <input
                              type="number"
                              min={0}
                              max={59}
                              value={sec}
                              onChange={(e) => {
                                const newSec = Math.min(59, Math.max(0, parseInt(e.target.value) || 0));
                                handleUpdateStep(step.id, { duration: (min * 60) + newSec });
                              }}
                              className="w-12 bg-black/40 text-center border border-white/5 rounded-lg px-1 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-white/20"
                              id={`input_step_sec_${step.id}`}
                            />
                          </div>
                        </div>

                        {/* Delete Step */}
                        <button
                          onClick={() => handleDeleteStep(step.id)}
                          disabled={editingRoutine.steps.length <= 1}
                          className="p-2 rounded-xl text-white/30 hover:text-red-400 hover:bg-white/5 disabled:opacity-20 transition-all duration-300"
                          title="Delete Step"
                          id={`delete_step_${step.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>

              {/* Workspace Action Bottom bar */}
              <div className="border-t border-white/5 bg-white/5 p-4 rounded-2xl flex flex-col sm:flex-row items-center gap-4 justify-between mt-6" id="workbench_controls">
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleSaveRoutine}
                    className="flex items-center gap-1.5 py-2 px-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-mono text-xs rounded-xl transition-all duration-300"
                    id="save_routine_btn"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save Setup
                  </button>
                  <button
                    onClick={handleDeleteRoutine}
                    disabled={routines.length <= 1}
                    className="p-2 text-white/30 hover:text-red-400 hover:bg-white/5 border border-transparent hover:border-white/10 rounded-xl transition-all duration-300 disabled:opacity-20"
                    title="Delete entire routine from list"
                    id="delete_routine_btn"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  
                  {isSavedNotice && (
                    <span className="text-xs text-emerald-400 flex items-center gap-1 font-mono transition-opacity animate-pulse">
                      <CheckCircle className="w-3.5 h-3.5" /> Saved to library
                    </span>
                  )}
                </div>

                {/* Big Beautiful Launch Trigger */}
                <button
                  onClick={() => {
                    warmUpAudio();
                    playCrystalChime();
                    onStartSession(editingRoutine);
                  }}
                  className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-white text-black hover:scale-103 transition-all duration-300 shadow-[0_12px_40px_rgba(255,255,255,0.08)] font-sans font-semibold tracking-tight text-sm cursor-pointer"
                  id="launch_meditation_btn"
                >
                  <Play className="w-4 h-4 fill-black text-black" />
                  Begin Session ({getTotalDurationString(editingRoutine.steps)})
                </button>
              </div>

            </div>
          ) : (
            <div className="py-20 text-center space-y-4" id="workbench_empty_state">
              <Layers className="w-12 h-12 text-white/10 mx-auto animate-pulse" />
              <p className="text-sm text-[#d1dcd7]/40 font-light">Select a meditation routine from the catalog or create a custom one.</p>
              <button
                onClick={handleCreateNewRoutine}
                className="py-2 px-5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono font-medium text-emerald-400 hover:bg-white/10 transition"
              >
                Create Custom Routine
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Instructional Design Specs Drawer */}
      <footer className="mt-14 p-6 rounded-2xl bg-black/10 border border-white/5 text-left grid grid-cols-1 md:grid-cols-3 gap-6 text-[11px] leading-relaxed text-[#d1dcd7]/40" id="setup_info_footer">
        <div className="flex gap-2.5 items-start">
          <Wind className="w-5 h-5 text-emerald-500/30 shrink-0 mt-0.5" />
          <div>
            <h5 className="font-semibold text-white uppercase tracking-[0.16em] mb-1.5 font-mono text-[10px]">Organic Breathing Sync</h5>
            <p className="font-light">Slow-pulsing background animations tuned specifically to diaphragmatic box breathing coherent loops to assist cellular energy restoration.</p>
          </div>
        </div>
        <div className="flex gap-2.5 items-start">
          <Layers className="w-5 h-5 text-emerald-500/30 shrink-0 mt-0.5" />
          <div>
            <h5 className="font-semibold text-white uppercase tracking-[0.16em] mb-1.5 font-mono text-[10px]">Synthesized Singing Bowls</h5>
            <p className="font-light">Generated natively by simulating acoustic bronze resonance via Web Audio oscillational curves, bringing warm acoustic therapy without internet access.</p>
          </div>
        </div>
        <div className="flex gap-2.5 items-start">
          <RefreshCw className="w-5 h-5 text-emerald-500/30 shrink-0 mt-0.5" />
          <div>
            <h5 className="font-semibold text-white uppercase tracking-[0.16em] mb-1.5 font-mono text-[10px]">Hardware Precision</h5>
            <p className="font-light">Hardware clock synchronization prevents typical background clock throttles, maintaining exact durations even when the screen is obscured.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
