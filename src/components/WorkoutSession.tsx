import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { exercises } from '../lib/exercises';
import { generateWorkout } from '../lib/workoutGenerator';
import type { GeneratedWorkout, UserProgress, AssessmentResult } from '../lib/types';
import { 
  Play, 
  Check, 
  Clock, 
  RotateCcw, 
  Dumbbell, 
  Sparkles,
  Volume2,
  VolumeX,
  Trophy,
  ArrowRight,
  Info
} from 'lucide-react';
import { triggerConfetti } from '../lib/confetti';
import { playSuccess, playTick, playLog } from '../lib/audio';

export default function WorkoutSession() {
  const navigate = useNavigate();
  const [assessment] = useLocalStorage<AssessmentResult | null>('calistree:assessment', null);
  const [progress, setProgress] = useLocalStorage<UserProgress>('calistree:progress', {});
  const [currentWorkout, setCurrentWorkout] = useState<GeneratedWorkout | null>(null);

  // Active workout tracking states
  const [isWorkoutActive, setIsWorkoutActive] = useState(false);
  const [currentExIndex, setCurrentExIndex] = useState(0);
  const [completedSetsCount, setCompletedSetsCount] = useState<number>(0);
  
  // Timer states
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // User input log changes (for custom overrides at the end)
  const [workoutLog, setWorkoutLog] = useState<{ [exerciseId: string]: { sets: number; reps: number } }>({});

  // Summary State
  const [isFinished, setIsFinished] = useState(false);
  const [unlockedSkills, setUnlockedSkills] = useState<string[]>([]);

  // Timer tick effect
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
        if (soundEnabled) {
          playTick();
        }
      }, 1000);
    } else if (timerSeconds === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      if (soundEnabled) {
        playSuccess();
      }
      if (soundEnabled && 'vibrate' in navigator) {
        navigator.vibrate([200, 100, 200]);
      }
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds, soundEnabled]);

  // If no assessment exists, prompt them to take it
  if (!assessment) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center animate-slide-in">
        <div className="glass-premium rounded-3xl p-8 border border-white/10 shadow-2xl">
          <Info className="mx-auto h-12 w-12 text-blue-400 mb-4" />
          <h2 className="text-2xl font-extrabold text-white mb-2">Assessment Required</h2>
          <p className="text-slate-400 mb-8 text-sm sm:text-base">
            Please complete your baseline physical assessment first, so the smart generator can place you on the correct branches of the skill tree.
          </p>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 px-6 py-3 font-semibold text-white shadow-lg hover:from-emerald-400 hover:to-blue-500 transition-all"
          >
            Start Assessment <ArrowRight className="ml-2 h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  const handleGenerate = () => {
    const workout = generateWorkout(progress, exercises);
    setCurrentWorkout(workout);
    setIsWorkoutActive(false);
    setCurrentExIndex(0);
    setCompletedSetsCount(0);
    setTimerSeconds(0);
    setIsTimerRunning(false);
    setIsFinished(false);

    // Populate default log values
    const initialLog: { [id: string]: { sets: number; reps: number } } = {};
    workout.exercises.forEach((item) => {
      initialLog[item.exerciseId] = {
        sets: item.sets,
        reps: item.reps
      };
    });
    setWorkoutLog(initialLog);
  };

  const handleStartWorkout = () => {
    setIsWorkoutActive(true);
  };

  const handleSetComplete = (targetRest: number) => {
    const activeEx = currentWorkout!.exercises[currentExIndex];
    const newCompletedSets = completedSetsCount + 1;

    if (newCompletedSets < activeEx.sets) {
      setCompletedSetsCount(newCompletedSets);
      if (soundEnabled) playLog();
      // Start Rest Timer
      setTimerSeconds(targetRest);
      setIsTimerRunning(true);
    } else {
      // Completed all sets for this exercise
      setCompletedSetsCount(activeEx.sets);
      if (soundEnabled) playSuccess();
      // Let a small delay pass, then go to next exercise
      setTimeout(() => {
        if (currentExIndex < currentWorkout!.exercises.length - 1) {
          setCurrentExIndex((prev) => prev + 1);
          setCompletedSetsCount(0);
          setTimerSeconds(0);
          setIsTimerRunning(false);
        } else {
          // Finished entire workout!
          handleSubmitWorkout();
        }
      }, 800);
    }
  };

  const handleSubmitWorkout = () => {
    const now = new Date().toISOString();
    const updatedProgress = { ...progress };
    const newlyUnlocked: string[] = [];

    currentWorkout!.exercises.forEach((item) => {
      const exId = item.exerciseId;
      const loggedVal = workoutLog[exId];
      const origEx = exercises.find((ex) => ex.id === exId)!;

      const metTarget = loggedVal.reps >= origEx.targetReps && loggedVal.sets >= origEx.targetSets;
      let newConsecutive = (progress[exId]?.consecutiveCompletions || 0);

      if (metTarget) {
        newConsecutive += 1;
      } else {
        newConsecutive = 0;
      }

      const isCompleted = newConsecutive >= 2 || (progress[exId]?.isCompleted ?? false);

      updatedProgress[exId] = {
        lastLoggedReps: loggedVal.reps,
        lastLoggedSets: loggedVal.sets,
        lastLoggedAt: now,
        isCompleted: isCompleted,
        consecutiveCompletions: newConsecutive
      };

      // Check if this completes the skill and unlocks the next one
      if (isCompleted && !progress[exId]?.isCompleted) {
        // Find next exercise in progression ladder
        const patternExs = exercises
          .filter((ex) => ex.movementPattern === origEx.movementPattern)
          .sort((a, b) => a.difficultyLevel - b.difficultyLevel);
        const idx = patternExs.findIndex((ex) => ex.id === exId);
        
        if (idx !== -1 && idx < patternExs.length - 1) {
          newlyUnlocked.push(patternExs[idx + 1].name);
        }
      }
    });

    setProgress(updatedProgress);
    setUnlockedSkills(newlyUnlocked);
    setIsFinished(true);
    setIsWorkoutActive(false);
    if (soundEnabled) playSuccess();
    triggerConfetti();
  };

  const activeWorkoutItem = currentWorkout?.exercises[currentExIndex];
  const activeExerciseData = activeWorkoutItem
    ? exercises.find((ex) => ex.id === activeWorkoutItem.exerciseId)
    : null;

  const isStaticHold = activeExerciseData?.movementPattern === 'core' && 
    ['core-plank', 'core-sideplank', 'core-hollowbody', 'core-l-sit'].includes(activeExerciseData.id);

  // SUMMARY SCREEN
  if (isFinished && currentWorkout) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 animate-slide-in">
        <div className="glass-premium rounded-3xl p-8 text-center border border-white/10 relative overflow-hidden shadow-2xl">
          <div className="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl"></div>
          <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl"></div>

          <div className="relative z-10 space-y-6">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Trophy className="h-8 w-8" />
            </div>

            <h2 className="text-3xl font-extrabold text-white">Workout Complete!</h2>
            <p className="text-slate-400 text-sm max-w-md mx-auto">
              Awesome work! You logged all exercises and generated adaptation load. Your skills have been updated in the tree.
            </p>

            {unlockedSkills.length > 0 ? (
              <div className="bg-emerald-950/20 border border-emerald-500/20 p-5 rounded-2xl space-y-2 text-left">
                <span className="text-xs font-bold text-emerald-400 flex items-center uppercase tracking-widest">
                  <Sparkles className="h-4 w-4 mr-2" /> New Skills Unlocked!
                </span>
                <ul className="space-y-1">
                  {unlockedSkills.map((name, i) => (
                    <li key={i} className="text-sm text-slate-200 font-semibold flex items-center">
                      <Check className="h-4 w-4 text-emerald-400 mr-2" /> {name}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="bg-slate-900/50 p-4 rounded-xl text-xs text-slate-400 italic">
                No new skills unlocked today. Keep hit targets in consecutive workouts to advance!
              </div>
            )}

            {/* Performance recap */}
            <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-4 space-y-2 text-left">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block border-b border-white/5 pb-2 mb-2">
                Logged Load summary:
              </span>
              {currentWorkout.exercises.map((item) => {
                const ex = exercises.find((e) => e.id === item.exerciseId)!;
                const log = workoutLog[item.exerciseId];
                return (
                  <div key={item.exerciseId} className="flex justify-between text-xs py-1">
                    <span className="text-slate-300 font-medium">{ex.name}</span>
                    <span className="text-emerald-400 font-bold">
                      {log.sets} sets × {log.reps} {ex.movementPattern === 'core' && ['core-plank', 'core-sideplank', 'core-hollowbody', 'core-l-sit'].includes(ex.id) ? 'secs' : 'reps'}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => navigate('/tree')}
                className="w-full inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 py-3 px-4 font-bold text-white shadow-lg hover:from-emerald-400 hover:to-teal-500 transition-all"
              >
                Go to Skill Tree
              </button>
              <button
                onClick={handleGenerate}
                className="w-full inline-flex items-center justify-center rounded-xl bg-white/5 border border-white/10 py-3 px-4 font-bold text-slate-300 hover:bg-white/10 hover:text-white transition-all"
              >
                Log New Session
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ACTIVE WORKOUT INTERACTIVE SESSION PLAYER
  if (isWorkoutActive && currentWorkout && activeWorkoutItem && activeExerciseData) {
    const progressPercent = ((currentExIndex) / currentWorkout.exercises.length) * 100;
    
    return (
      <div className="mx-auto max-w-2xl px-4 py-8 animate-slide-in">
        <div className="glass-premium rounded-3xl border border-white/10 overflow-hidden">
          {/* Header Progress */}
          <div className="bg-slate-950/60 p-4 border-b border-white/5 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">
              Exercise {currentExIndex + 1} of {currentWorkout.exercises.length}
            </span>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5 animate-pulse"
                title={soundEnabled ? "Mute Timer Sound" : "Unmute Timer Sound"}
              >
                {soundEnabled ? <Volume2 className="h-4 w-4 text-emerald-400" /> : <VolumeX className="h-4 w-4 text-slate-500" />}
              </button>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-emerald-400 font-bold uppercase">{activeExerciseData.movementPattern}</span>
                <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded-full text-slate-400 border border-white/10">
                  Lvl {activeExerciseData.difficultyLevel}
                </span>
              </div>
            </div>
          </div>

          <div className="w-full bg-slate-800 h-1">
            <div 
              className="bg-emerald-400 h-full transition-all duration-300" 
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Exercise Details */}
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-extrabold text-white">{activeExerciseData.name}</h2>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">{activeExerciseData.description}</p>
            </div>

            {/* Target Display */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-950/40 p-4 rounded-2xl border border-white/5 text-center flex flex-col justify-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Sets Target</span>
                <span className="text-2xl font-black text-white mt-1">
                  {completedSetsCount} / {activeWorkoutItem.sets}
                </span>
              </div>
              <div className="bg-slate-950/40 p-4 rounded-2xl border border-white/5 text-center flex flex-col justify-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  {isStaticHold ? 'Duration' : 'Reps Target'}
                </span>
                <span className="text-2xl font-black text-emerald-400 mt-1">
                  {activeWorkoutItem.reps} {isStaticHold ? 'secs' : 'reps'}
                </span>
              </div>
            </div>

            {/* Form tips list */}
            <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Quick Form Tips:</span>
              <ul className="space-y-1.5">
                {activeExerciseData.formCues.map((cue, i) => (
                  <li key={i} className="text-xs text-slate-300 flex items-start">
                    <span className="text-emerald-400 mr-2 font-bold">•</span>
                    <span>{cue}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Rest Timer Panel */}
            {timerSeconds > 0 && (
              <div className="bg-blue-950/20 border border-blue-500/20 rounded-2xl p-4 flex flex-col items-center justify-center space-y-3 animate-in fade-in duration-300">
                <div className="flex items-center space-x-2 text-blue-400">
                  <Clock className="h-5 w-5 animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider">Resting Interval</span>
                </div>
                <div className="text-3xl font-extrabold text-white">
                  {Math.floor(timerSeconds / 60)}:{(timerSeconds % 60).toString().padStart(2, '0')}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setTimerSeconds((prev) => prev + 30)}
                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10"
                  >
                    +30s
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimerSeconds(0)}
                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10"
                  >
                    Skip Rest
                  </button>
                </div>
              </div>
            )}

            {/* Workout Actions */}
            <div className="space-y-4 pt-4 border-t border-white/5">
              <button
                type="button"
                onClick={() => handleSetComplete(activeWorkoutItem.restSeconds)}
                className="w-full flex items-center justify-center rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 py-4 px-6 font-bold text-white shadow-lg shadow-emerald-500/10 hover:from-emerald-400 hover:to-teal-500 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
              >
                <Check className="mr-2 h-5 w-5 stroke-[3]" /> Log Set {completedSetsCount + 1} Done
              </button>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => {
                    if (currentExIndex > 0) {
                      setCurrentExIndex(currentExIndex - 1);
                      setCompletedSetsCount(0);
                      setTimerSeconds(0);
                    }
                  }}
                  disabled={currentExIndex === 0}
                  className={`w-full py-2.5 px-4 rounded-xl border text-xs font-semibold ${
                    currentExIndex === 0
                      ? 'border-slate-800 text-slate-600 cursor-not-allowed'
                      : 'border-white/10 text-slate-300 hover:bg-white/5'
                  }`}
                >
                  Previous Exercise
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (currentExIndex < currentWorkout.exercises.length - 1) {
                      setCurrentExIndex(currentExIndex + 1);
                      setCompletedSetsCount(0);
                      setTimerSeconds(0);
                    } else {
                      handleSubmitWorkout();
                    }
                  }}
                  className="w-full py-2.5 px-4 rounded-xl border border-white/10 text-xs font-semibold text-slate-300 hover:bg-white/5"
                >
                  Skip Exercise
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // WORKOUT PREVIEW / GENERATED VIEW
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 animate-slide-in">
      {currentWorkout ? (
        <div className="space-y-6">
          <div className="glass-premium rounded-3xl p-6 sm:p-8 border border-white/10 relative overflow-hidden">
            <div className="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl"></div>
            <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl"></div>

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white my-0">Smart Session Generated</h1>
                <p className="text-xs text-slate-400 mt-1">
                  1 optimal progression target selected per movement pattern for balanced full body adaptation.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleGenerate}
                  className="rounded-xl p-2.5 text-slate-400 hover:text-white hover:bg-white/5 border border-white/5"
                  title="Regenerate Workout"
                >
                  <RotateCcw className="h-5 w-5" />
                </button>
                <button
                  onClick={handleStartWorkout}
                  className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg hover:from-emerald-400 hover:to-blue-500 transition-all duration-200"
                >
                  <Play className="mr-2 h-4 w-4 fill-white" /> Start Session
                </button>
              </div>
            </div>

            {/* Exercises List previews */}
            <div className="divide-y divide-white/5 mt-6">
              {currentWorkout.exercises.map((item, index) => {
                const ex = exercises.find((e) => e.id === item.exerciseId)!;
                const isCoreStatic = ex.movementPattern === 'core' && ['core-plank', 'core-sideplank', 'core-hollowbody', 'core-l-sit'].includes(ex.id);
                const exLog = workoutLog[ex.id] || { sets: item.sets, reps: item.reps };

                return (
                  <div key={ex.id} className="py-5 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start space-x-4">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
                        {index + 1}
                      </span>
                      <div>
                        <h4 className="text-sm font-extrabold text-white">{ex.name}</h4>
                        <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{ex.description}</p>
                        <span className="inline-block text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full mt-1.5 uppercase">
                          {ex.movementPattern}
                        </span>
                      </div>
                    </div>

                    {/* Quick sets/reps logger adjustment */}
                    <div className="flex items-center justify-end space-x-4">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-500 block uppercase font-semibold">Volume Log</span>
                        <div className="flex items-center space-x-2 mt-1">
                          {/* Sets adjustment */}
                          <div className="flex items-center bg-slate-950/40 rounded-lg border border-white/5 p-1">
                            <button
                              onClick={() => {
                                setWorkoutLog(prev => ({
                                  ...prev,
                                  [ex.id]: { ...prev[ex.id], sets: Math.max(1, prev[ex.id].sets - 1) }
                                }));
                              }}
                              className="h-6 w-6 text-slate-400 hover:text-white text-xs font-bold"
                            >
                              -
                            </button>
                            <span className="text-xs font-bold text-white px-2">{exLog.sets}s</span>
                            <button
                              onClick={() => {
                                setWorkoutLog(prev => ({
                                  ...prev,
                                  [ex.id]: { ...prev[ex.id], sets: prev[ex.id].sets + 1 }
                                }));
                              }}
                              className="h-6 w-6 text-slate-400 hover:text-white text-xs font-bold"
                            >
                              +
                            </button>
                          </div>

                          <span className="text-xs text-slate-500">×</span>

                          {/* Reps adjustment */}
                          <div className="flex items-center bg-slate-950/40 rounded-lg border border-white/5 p-1">
                            <button
                              onClick={() => {
                                setWorkoutLog(prev => ({
                                  ...prev,
                                  [ex.id]: { ...prev[ex.id], reps: Math.max(1, prev[ex.id].reps - 1) }
                                }));
                              }}
                              className="h-6 w-6 text-slate-400 hover:text-white text-xs font-bold"
                            >
                              -
                            </button>
                            <span className="text-xs font-bold text-white px-2">
                              {exLog.reps}{isCoreStatic ? 's' : 'r'}
                            </span>
                            <button
                              onClick={() => {
                                setWorkoutLog(prev => ({
                                  ...prev,
                                  [ex.id]: { ...prev[ex.id], reps: prev[ex.id].reps + 1 }
                                }));
                              }}
                              className="h-6 w-6 text-slate-400 hover:text-white text-xs font-bold"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 border-t border-white/5 pt-6 flex justify-end">
              <button
                onClick={handleSubmitWorkout}
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white py-3 px-6 text-sm font-bold text-slate-300 transition-all"
              >
                Log Session Directly (No Active Timer)
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-premium rounded-3xl p-8 text-center border border-white/10 py-16 animate-slide-in hover:shadow-emerald-500/5 duration-300 transition-all">
          <Dumbbell className="mx-auto h-16 w-16 text-emerald-400 mb-6 animate-bounce" />
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">Smart Workout Generator</h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto mb-8 leading-relaxed">
            Ready to train? Let Calistree compile your personalized daily session by targeting the active unlocked nodes in each movement tree.
          </p>
          <button
            onClick={handleGenerate}
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 px-8 py-3.5 font-bold text-white shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-blue-500 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
          >
            Generate Today's Workout
          </button>
        </div>
      )}
    </div>
  );
}
