import type { ExerciseNode, UserProgress, GeneratedWorkout, MovementPattern } from './types';
import { shouldUnlock } from './progressionRules';

export function generateWorkout(
  progress: UserProgress,
  allExercises: ExerciseNode[]
): GeneratedWorkout {
  const patterns: MovementPattern[] = ['push', 'pull', 'squat', 'hinge', 'core'];
  const workoutExercises: GeneratedWorkout['exercises'] = [];

  patterns.forEach((pattern) => {
    // 1. Filter exercises by pattern
    const patternExercises = allExercises.filter((ex) => ex.movementPattern === pattern);
    
    // Sort by difficulty ascending to trace progression
    patternExercises.sort((a, b) => a.difficultyLevel - b.difficultyLevel);

    // 2. Find the active exercise for this pattern
    // The active exercise is the highest unlocked exercise that is NOT completed,
    // OR if all are completed, the very last one.
    let activeExercise: ExerciseNode | null = null;

    for (const ex of patternExercises) {
      const isUnlocked = shouldUnlock(ex, progress);
      const prog = progress[ex.id];
      const isCompleted = prog?.isCompleted ?? false;

      if (isUnlocked) {
        activeExercise = ex;
        if (!isCompleted) {
          // Found the current active target exercise
          break;
        }
      }
    }

    // Default to the first exercise if nothing is unlocked
    if (!activeExercise && patternExercises.length > 0) {
      activeExercise = patternExercises[0];
    }

    if (activeExercise) {
      const prog = progress[activeExercise.id];
      let sets = activeExercise.targetSets;
      let reps = activeExercise.targetReps;
      
      // Progression logic:
      // If they logged a workout for this node and reached or exceeded target sets & reps,
      // but haven't unlocked the next node (meaning they have 1 consecutive completion,
      // or haven't hit 2 completions), we increase the sets by 1 as an overload.
      if (
        prog &&
        !prog.isCompleted &&
        prog.lastLoggedReps >= activeExercise.targetReps &&
        prog.lastLoggedSets >= activeExercise.targetSets
      ) {
        sets += 1;
      }

      // Rest time scales with difficulty
      let restSeconds = 90;
      if (activeExercise.difficultyLevel > 5) {
        restSeconds = 120; // Harder exercises need more rest
      } else if (activeExercise.difficultyLevel < 3) {
        restSeconds = 60; // Easiest exercises need less rest
      }

      workoutExercises.push({
        exerciseId: activeExercise.id,
        sets,
        reps,
        restSeconds
      });
    }
  });

  return {
    id: `workout-${Date.now()}`,
    createdAt: new Date().toISOString(),
    exercises: workoutExercises
  };
}
