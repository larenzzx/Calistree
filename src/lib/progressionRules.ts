import type { ExerciseNode, UserProgress, AssessmentResult } from './types';
import { exercises } from './exercises';

export function shouldUnlock(
  exercise: ExerciseNode,
  progress: UserProgress
): boolean {
  if (!exercise.prerequisiteId) return true;
  const prereqProgress = progress[exercise.prerequisiteId];
  return prereqProgress?.isCompleted ?? false;
}

// Function to calculate the initial starting exercise ID based on assessment score
export function getStartingExerciseId(
  pattern: 'push' | 'pull' | 'squat' | 'hinge' | 'core',
  score: number
): string {
  switch (pattern) {
    case 'push':
      if (score < 5) return 'push-wall';
      if (score < 10) return 'push-incline';
      if (score < 15) return 'push-knee';
      return 'push-regular';
    case 'pull':
      if (score < 5) return 'pull-scapular';
      if (score < 10) return 'pull-incline-row';
      if (score < 15) return 'pull-horizontal-row';
      if (score < 20) return 'pull-negative';
      return 'pull-regular';
    case 'squat':
      if (score < 10) return 'squat-assisted';
      if (score < 20) return 'squat-regular';
      if (score < 30) return 'squat-wide';
      if (score < 40) return 'squat-close';
      return 'squat-archer';
    case 'hinge':
      if (score < 10) return 'hinge-glutebridge';
      if (score < 20) return 'hinge-single-glutebridge';
      if (score < 30) return 'hinge-sl-deadlift';
      return 'hinge-harop';
    case 'core': // core is Plank hold in seconds
      if (score < 20) return 'core-plank';
      if (score < 40) return 'core-sideplank';
      if (score < 60) return 'core-hollowbody';
      return 'core-knee-raise';
    default:
      return '';
  }
}

// Generates the initial progress object by marking all prerequisite exercises up to the starting exercise as completed
export function generateInitialProgress(assessment: AssessmentResult): UserProgress {
  const progress: UserProgress = {};
  const now = new Date().toISOString();

  const patterns: ('push' | 'pull' | 'squat' | 'hinge' | 'core')[] = ['push', 'pull', 'squat', 'hinge', 'core'];

  patterns.forEach((pattern) => {
    const score = assessment[pattern];
    const startingId = getStartingExerciseId(pattern, score);
    if (!startingId) return;

    // We want to find all exercises in this pattern and mark their ancestors as completed
    const patternExercises = exercises.filter((ex) => ex.movementPattern === pattern);
    const startingExercise = patternExercises.find((ex) => ex.id === startingId);

    if (startingExercise) {
      // Traverse backwards from the starting exercise
      let currentPrereqId = startingExercise.prerequisiteId;
      while (currentPrereqId) {
        const prereq = exercises.find((ex) => ex.id === currentPrereqId);
        if (prereq) {
          progress[prereq.id] = {
            lastLoggedReps: prereq.targetReps,
            lastLoggedSets: prereq.targetSets,
            lastLoggedAt: now,
            isCompleted: true
          };
          currentPrereqId = prereq.prerequisiteId;
        } else {
          break;
        }
      }
    }
  });

  return progress;
}
