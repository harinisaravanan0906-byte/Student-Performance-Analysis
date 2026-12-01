import { Student, SubjectKey, SUBJECTS, overallScore } from '@/types';

export interface Kpis {
  count: number;
  avgScore: number;
  avgAttendance: number;
  avgStudyHours: number;
  passRate: number;
  topper: Student | null;
}

export function computeKpis(students: Student[]): Kpis {
  if (students.length === 0) {
    return { count: 0, avgScore: 0, avgAttendance: 0, avgStudyHours: 0, passRate: 0, topper: null };
  }
  const scores = students.map(overallScore);
  const avgScore = scores.reduce((a, b) => a + b, 0) / students.length;
  const avgAttendance = students.reduce((a, s) => a + s.attendance_pct, 0) / students.length;
  const avgStudyHours = students.reduce((a, s) => a + s.study_hours, 0) / students.length;
  const passed = scores.filter((s) => s >= 40).length;
  const topper = students.reduce<Student | null>(
    (best, s) => (best === null || overallScore(s) > overallScore(best) ? s : best),
    null,
  );
  return {
    count: students.length,
    avgScore,
    avgAttendance,
    avgStudyHours,
    passRate: (passed / students.length) * 100,
    topper,
  };
}

export function subjectAverages(students: Student[]): { subject: string; avg: number }[] {
  return SUBJECTS.map(({ key, label }) => ({
    subject: label,
    avg:
      students.length === 0
        ? 0
        : students.reduce((a, s) => a + s[key as SubjectKey], 0) / students.length,
  }));
}

export interface GradeSummary {
  grade: string;
  count: number;
  avgScore: number;
  avgAttendance: number;
}

export function gradeSummaries(students: Student[]): GradeSummary[] {
  const byGrade = new Map<string, Student[]>();
  for (const s of students) {
    const list = byGrade.get(s.grade) ?? [];
    list.push(s);
    byGrade.set(s.grade, list);
  }
  return Array.from(byGrade.entries())
    .map(([grade, list]) => ({
      grade,
      count: list.length,
      avgScore: list.reduce((a, s) => a + overallScore(s), 0) / list.length,
      avgAttendance: list.reduce((a, s) => a + s.attendance_pct, 0) / list.length,
    }))
    .sort((a, b) => a.grade.localeCompare(b.grade, undefined, { numeric: true }));
}

// Buckets of weekly study hours
export const STUDY_BUCKETS = [
  { label: '0–5h', min: 0, max: 5 },
  { label: '5–8h', min: 5, max: 8 },
  { label: '8–11h', min: 8, max: 11 },
  { label: '11–14h', min: 11, max: 14 },
  { label: '14h+', min: 14, max: Infinity },
];

export function studyHourBuckets(students: Student[]): { label: string; avgScore: number; count: number }[] {
  return STUDY_BUCKETS.map((b) => {
    const list = students.filter((s) => s.study_hours >= b.min && s.study_hours < b.max);
    return {
      label: b.label,
      count: list.length,
      avgScore: list.length === 0 ? 0 : list.reduce((a, s) => a + overallScore(s), 0) / list.length,
    };
  });
}

// Attendance bands
export const ATTENDANCE_BANDS = [
  { label: '<70%', min: 0, max: 70 },
  { label: '70–80%', min: 70, max: 80 },
  { label: '80–90%', min: 80, max: 90 },
  { label: '90%+', min: 90, max: 101 },
];

export function attendanceBands(students: Student[]): { label: string; avgScore: number; count: number }[] {
  return ATTENDANCE_BANDS.map((b) => {
    const list = students.filter((s) => s.attendance_pct >= b.min && s.attendance_pct < b.max);
    return {
      label: b.label,
      count: list.length,
      avgScore: list.length === 0 ? 0 : list.reduce((a, s) => a + overallScore(s), 0) / list.length,
    };
  });
}

// Scatter data: study hours vs overall score, and attendance vs overall score
export interface ScatterPoint {
  x: number;
  y: number;
  name: string;
}

export function scatterData(students: Student[], x: (s: Student) => number): ScatterPoint[] {
  return students.map((s) => ({ x: x(s), y: overallScore(s), name: s.name }));
}

export function pearson(xs: number[], ys: number[]): number {
  const n = xs.length;
  if (n < 2) return 0;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < n; i++) {
    const a = xs[i] - mx;
    const b = ys[i] - my;
    num += a * b;
    dx += a * a;
    dy += b * b;
  }
  const den = Math.sqrt(dx * dy);
  return den === 0 ? 0 : num / den;
}

export function correlation(students: Student[], x: (s: Student) => number): number {
  return pearson(students.map(x), students.map(overallScore));
}

export function scoreDistribution(students: Student[]): { label: string; count: number }[] {
  const bands = [
    { label: '0–40', min: 0, max: 40 },
    { label: '40–55', min: 40, max: 55 },
    { label: '55–70', min: 55, max: 70 },
    { label: '70–85', min: 70, max: 85 },
    { label: '85–100', min: 85, max: 101 },
  ];
  return bands.map((b) => ({
    label: b.label,
    count: students.filter((s) => {
      const sc = overallScore(s);
      return sc >= b.min && sc < b.max;
    }).length,
  }));
}
