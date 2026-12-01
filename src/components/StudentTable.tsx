import { Student, SubjectKey, overallScore } from '@/types';

export type SortKey = 'name' | 'grade' | 'attendance' | 'study_hours' | 'overall' | SubjectKey;

interface StudentTableProps {
  students: Student[];
  sortKey: SortKey;
  sortAsc: boolean;
  onSort: (key: SortKey) => void;
}

function scoreColor(sc: number): string {
  if (sc >= 85) return 'bg-emerald-100 text-emerald-800';
  if (sc >= 70) return 'bg-sky-100 text-sky-800';
  if (sc >= 55) return 'bg-amber-100 text-amber-800';
  return 'bg-rose-100 text-rose-800';
}

function gradeValue(s: Student, key: SortKey): number | string {
  switch (key) {
    case 'name':
      return s.name;
    case 'grade':
      return s.grade;
    case 'attendance':
      return s.attendance_pct;
    case 'study_hours':
      return s.study_hours;
    case 'overall':
      return overallScore(s);
    default:
      return s[key];
  }
}

export function StudentTable({ students, sortKey, sortAsc, onSort }: StudentTableProps) {
  const sorted = [...students].sort((a, b) => {
    const va = gradeValue(a, sortKey);
    const vb = gradeValue(b, sortKey);
    let cmp: number;
    if (typeof va === 'string' || typeof vb === 'string') {
      cmp = String(va).localeCompare(String(vb), undefined, { numeric: true });
    } else {
      cmp = va - vb;
    }
    return sortAsc ? cmp : -cmp;
  });

  const columns: { key: SortKey; label: string; className?: string }[] = [
    { key: 'name', label: 'Student' },
    { key: 'grade', label: 'Grade', className: 'hidden md:table-cell' },
    { key: 'attendance', label: 'Attendance' },
    { key: 'study_hours', label: 'Study Hrs/Wk' },
    { key: 'math_score', label: 'Math', className: 'hidden sm:table-cell' },
    { key: 'science_score', label: 'Science', className: 'hidden sm:table-cell' },
    { key: 'english_score', label: 'English', className: 'hidden sm:table-cell' },
    { key: 'history_score', label: 'History', className: 'hidden sm:table-cell' },
    { key: 'overall', label: 'Overall' },
  ];

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            {columns.map((c) => (
              <th key={c.key} className={`px-4 py-3 font-semibold ${c.className ?? ''}`}>
                <button
                  onClick={() => onSort(c.key)}
                  className={`inline-flex items-center gap-1 transition-colors hover:text-slate-900 ${
                    sortKey === c.key ? 'text-sky-700' : ''
                  }`}
                >
                  {c.label}
                  {sortKey === c.key && <span className="text-[10px]">{sortAsc ? '▲' : '▼'}</span>}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((s) => {
            const overall = overallScore(s);
            return (
              <tr key={s.id} className="border-b border-slate-100 transition-colors last:border-0 hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-800">{s.name}</div>
                  <div className="text-xs text-slate-400">{s.student_code}</div>
                </td>
                <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{s.grade}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-sky-500"
                        style={{ width: `${s.attendance_pct}%` }}
                      />
                    </div>
                    <span className="tabular-nums text-slate-700">{s.attendance_pct.toFixed(0)}%</span>
                  </div>
                </td>
                <td className="px-4 py-3 tabular-nums text-slate-700">{s.study_hours.toFixed(1)}</td>
                <td className="hidden px-4 py-3 sm:table-cell">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${scoreColor(s.math_score)}`}>
                    {s.math_score}
                  </span>
                </td>
                <td className="hidden px-4 py-3 sm:table-cell">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${scoreColor(s.science_score)}`}>
                    {s.science_score}
                  </span>
                </td>
                <td className="hidden px-4 py-3 sm:table-cell">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${scoreColor(s.english_score)}`}>
                    {s.english_score}
                  </span>
                </td>
                <td className="hidden px-4 py-3 sm:table-cell">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${scoreColor(s.history_score)}`}>
                    {s.history_score}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${scoreColor(overall)}`}>
                    {overall.toFixed(1)}
                  </span>
                </td>
              </tr>
            );
          })}
          {sorted.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-4 py-12 text-center text-slate-400">
                No students match the current filters.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
