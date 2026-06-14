import { useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { ExerciseNode, UserProgress } from '../lib/types';
import { Dumbbell, Check, Trophy } from 'lucide-react';
import { triggerConfetti } from '../lib/confetti';
import { playSuccess, playTick, playLog } from '../lib/audio';

interface ProgressTrackerProps {
  exercise: ExerciseNode;
  onLogged?: () => void;
}

export default function ProgressTracker({ exercise, onLogged }: ProgressTrackerProps) {
  const [progress, setProgress] = useLocalStorage<UserProgress>('calistree:progress', {});
  const currentProgress = progress[exercise.id];

  const [sets, setSets] = useState<number>(currentProgress?.lastLoggedSets || exercise.targetSets);
  const [reps, setReps] = useState<number>(currentProgress?.lastLoggedReps || exercise.targetReps);
  const [isLoggedToday, setIsLoggedToday] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  const handleLog = (e: React.FormEvent) => {
    e.preventDefault();

    const metTarget = reps >= exercise.targetReps && sets >= exercise.targetSets;
    let newConsecutiveCompletions = currentProgress?.consecutiveCompletions || 0;

    if (metTarget) {
      newConsecutiveCompletions += 1;
    } else {
      newConsecutiveCompletions = 0;
    }

    const isNowCompleted = newConsecutiveCompletions >= 2 || (currentProgress?.isCompleted ?? false);

    const updatedProgress: UserProgress = {
      ...progress,
      [exercise.id]: {
        lastLoggedReps: reps,
        lastLoggedSets: sets,
        lastLoggedAt: new Date().toISOString(),
        isCompleted: isNowCompleted,
        consecutiveCompletions: newConsecutiveCompletions
      }
    };

    setProgress(updatedProgress);
    setIsLoggedToday(true);

    if (metTarget && newConsecutiveCompletions >= 2 && !currentProgress?.isCompleted) {
      setShowCelebration(true);
      playSuccess();
      triggerConfetti();
    } else {
      playLog();
    }

    if (onLogged) {
      // Delay callback slightly if showing celebration
      setTimeout(() => {
        onLogged();
      }, (metTarget && newConsecutiveCompletions >= 2 && !currentProgress?.isCompleted) ? 2200 : 500);
    }
  };

  const isStaticHold = exercise.movementPattern === 'core' && ['core-plank', 'core-sideplank', 'core-hollowbody', 'core-l-sit'].includes(exercise.id);

  if (showCelebration) {
    return (
      <div className="flex flex-col items-center justify-center p-6 text-center bg-emerald-950/30 rounded-2xl border border-emerald-500/30 animate-pulse">
        <Trophy className="h-12 w-12 text-yellow-400 mb-3" />
        <h3 className="text-lg font-bold text-white mb-1">Exercise Mastered!</h3>
        <p className="text-xs text-slate-300">
          You completed {exercise.name} at target reps 2 times in a row! The next progression is now unlocked.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleLog} className="space-y-4">
      <div className="bg-slate-900/60 p-4 rounded-2xl border border-white/5 space-y-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-400 font-medium">Target Load:</span>
          <span className="text-emerald-400 font-bold">
            {exercise.targetSets} sets × {exercise.targetReps} {isStaticHold ? 'secs' : 'reps'}
          </span>
        </div>

        {currentProgress && (
          <div className="text-xs text-slate-400 border-t border-white/5 pt-2 flex justify-between">
            <span>Last logged: {currentProgress.lastLoggedSets} × {currentProgress.lastLoggedReps}</span>
            <span className="text-emerald-400/80">
              Streak: {currentProgress.consecutiveCompletions || 0}/2 sessions
            </span>
          </div>
        )}

        {/* Inputs */}
        <div className="grid grid-cols-2 gap-4 pt-2">
          {/* Sets Input */}
          <div className="flex flex-col items-center p-3 bg-slate-950/40 rounded-xl border border-white/5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Sets</span>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => { setSets(Math.max(1, sets - 1)); playTick(); }}
                className="h-8 w-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 font-bold hover:bg-white/10 active:scale-95"
              >
                -
              </button>
              <span className="text-xl font-bold text-white min-w-6 text-center">{sets}</span>
              <button
                type="button"
                onClick={() => { setSets(sets + 1); playTick(); }}
                className="h-8 w-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 font-bold hover:bg-white/10 active:scale-95"
              >
                +
              </button>
            </div>
          </div>

          {/* Reps Input */}
          <div className="flex flex-col items-center p-3 bg-slate-950/40 rounded-xl border border-white/5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              {isStaticHold ? 'Seconds' : 'Reps'}
            </span>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => { setReps(Math.max(1, reps - 1)); playTick(); }}
                className="h-8 w-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 font-bold hover:bg-white/10 active:scale-95"
              >
                -
              </button>
              <span className="text-xl font-bold text-white min-w-6 text-center">{reps}</span>
              <button
                type="button"
                onClick={() => { setReps(reps + 1); playTick(); }}
                className="h-8 w-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 font-bold hover:bg-white/10 active:scale-95"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoggedToday}
        className={`w-full flex items-center justify-center rounded-xl py-3 px-4 font-bold text-white shadow-lg transition-all duration-200 ${
          isLoggedToday
            ? 'bg-emerald-600/50 cursor-not-allowed border border-emerald-500/20'
            : 'bg-gradient-to-r from-emerald-500 to-teal-600 shadow-emerald-500/10 hover:from-emerald-400 hover:to-teal-500 hover:-translate-y-0.5 active:translate-y-0'
        }`}
      >
        {isLoggedToday ? (
          <>
            <Check className="mr-2 h-4 w-4" /> Logged!
          </>
        ) : (
          <>
            <Dumbbell className="mr-2 h-4 w-4" /> Log Workout Session
          </>
        )}
      </button>
    </form>
  );
}
