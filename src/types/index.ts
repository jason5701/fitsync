export type ExerciseType = 'WEIGHT' | 'CARDIO' | 'SWIM' | 'CROSSFIT';

export interface WorkoutLog {
  id: string;
  userId: string;
  user: string;
  type: ExerciseType;
  title: string;
  date: string;
  content: string;
  condition: number;
  feedback: string;
  likes: number;
}
