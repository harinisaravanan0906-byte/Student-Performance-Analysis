export interface Student {
  id: string;
  student_code: string;
  name: string;
  grade: string;
  attendance_pct: number;
  study_hours: number;
  math_score: number;
  science_score: number;
  english_score: number;
  history_score: number;
  created_at: string;
}

export const SUBJECTS = [
  { key: 'math_score', label: 'Math' },
  { key: 'science_score', label: 'Science' },
  { key: 'english_score', label: 'English' },
  { key: 'history_score', label: 'History' },
] as const;

export type SubjectKey = (typeof SUBJECTS)[number]['key'];

export function overallScore(s: Student): number {
  return (s.math_score + s.science_score + s.english_score + s.history_score) / 4;
}
