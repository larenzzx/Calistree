export type MovementPattern = 'push' | 'pull' | 'squat' | 'hinge' | 'core';

export interface ExerciseNode {
  id: string;
  name: string;
  description: string;
  movementPattern: MovementPattern;
  difficultyLevel: number; // 1 (easiest) to 10 (hardest)
  prerequisiteId: string | null;
  targetReps: number;
  targetSets: number;
  formCues: string[];
}

export interface UserProgress {
  [exerciseId: string]: {
    lastLoggedReps: number;
    lastLoggedSets: number;
    lastLoggedAt: string; // ISO date
    isCompleted: boolean;
    consecutiveCompletions?: number;
  };
}

export interface AssessmentResult {
  push: number;
  pull: number;
  squat: number;
  hinge: number;
  core: number;
  completedAt: string;
}

export interface GeneratedWorkout {
  id: string;
  createdAt: string;
  exercises: {
    exerciseId: string;
    sets: number;
    reps: number;
    restSeconds: number;
  }[];
}
