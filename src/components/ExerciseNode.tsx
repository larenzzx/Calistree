import { useState } from 'react';
import type { ExerciseNode as ExerciseNodeType } from '../lib/types';
import ProgressTracker from './ProgressTracker';
import { Lock, Unlock, Check, X, Award } from 'lucide-react';

interface ExerciseNodeProps {
  exercise: ExerciseNodeType;
  isUnlocked: boolean;
  isCompleted: boolean;
}

export default function ExerciseNode({ exercise, isUnlocked, isCompleted }: ExerciseNodeProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const getCardStyles = () => {
    if (isCompleted) {
      return 'border-emerald-500/60 bg-emerald-950/30 text-emerald-300 hover:border-emerald-400 glow-green';
    }
    if (isUnlocked) {
      return 'border-blue-500/60 bg-blue-950/20 text-blue-300 hover:border-blue-400 glow-blue';
    }
    return 'border-slate-800 bg-slate-900/40 text-slate-500 cursor-not-allowed opacity-60';
  };

  const getStatusIcon = () => {
    if (isCompleted) {
      return <div className="rounded-full bg-emerald-500 p-1 text-slate-950"><Check className="h-3.5 w-3.5 stroke-[3]" /></div>;
    }
    if (isUnlocked) {
      return <div className="rounded-full bg-blue-500 p-1 text-slate-950"><Unlock className="h-3.5 w-3.5 stroke-[2.5]" /></div>;
    }
    return <Lock className="h-4 w-4 text-slate-600" />;
  };

  const handleOpenModal = () => {
    if (isUnlocked) {
      setIsModalOpen(true);
    }
  };

  const isStaticHold = exercise.movementPattern === 'core' && ['core-plank', 'core-sideplank', 'core-hollowbody', 'core-l-sit'].includes(exercise.id);

  return (
    <>
      {/* Node Element */}
      <button
        type="button"
        onClick={handleOpenModal}
        disabled={!isUnlocked}
        aria-haspopup="dialog"
        aria-expanded={isModalOpen}
        aria-label={`${exercise.name}, Level ${exercise.difficultyLevel}. ${isCompleted ? 'Completed' : isUnlocked ? 'Unlocked' : 'Locked'}`}
        className={`relative flex flex-col items-center justify-between w-full p-4 rounded-2xl border transition-all duration-300 text-left ${getCardStyles()} ${
          isUnlocked ? 'hover:scale-[1.03] active:scale-[0.98]' : ''
        }`}
      >
        <div className="flex w-full items-start justify-between">
          <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
            isCompleted 
              ? 'bg-emerald-500/10 text-emerald-400' 
              : isUnlocked 
                ? 'bg-blue-500/10 text-blue-400' 
                : 'bg-slate-800 text-slate-600'
          }`}>
            Lvl {exercise.difficultyLevel}
          </span>
          {getStatusIcon()}
        </div>

        <div className="mt-3 w-full">
          <h4 className={`text-sm font-bold truncate ${isUnlocked ? 'text-white' : 'text-slate-500'}`}>
            {exercise.name}
          </h4>
          <p className="text-[11px] text-slate-400 line-clamp-1 mt-1">
            Target: {exercise.targetSets}×{exercise.targetReps}{isStaticHold ? 's' : ''}
          </p>
        </div>
      </button>

      {/* Modal Details Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity" 
            onClick={() => setIsModalOpen(false)}
          ></div>

          {/* Modal Content */}
          <div 
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl bg-slate-900 border border-white/10 shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
                  Level {exercise.difficultyLevel} • {exercise.movementPattern}
                </span>
                <h3 id="modal-title" className="text-xl sm:text-2xl font-extrabold text-white mt-1">
                  {exercise.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-1">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Description</h4>
                <p className="text-sm text-slate-300 leading-relaxed bg-slate-950/40 p-4 rounded-xl border border-white/5">
                  {exercise.description}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Form & Execution Cues</h4>
                <ul className="space-y-2">
                  {exercise.formCues.map((cue, index) => (
                    <li key={index} className="flex items-start text-xs text-slate-300">
                      <span className="mr-2.5 mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 font-bold text-[10px]">
                        {index + 1}
                      </span>
                      <span>{cue}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Progress Log Section */}
              <div className="border-t border-white/5 pt-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center">
                  <Award className="h-4 w-4 text-emerald-400 mr-2" /> Log Workout Session
                </h4>
                <ProgressTracker 
                  exercise={exercise} 
                  onLogged={() => {
                    // Refresh modal state or close it after celebration
                    setTimeout(() => {
                      setIsModalOpen(false);
                    }, 2200);
                  }} 
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
