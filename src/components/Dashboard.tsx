import { useMemo } from 'react';
import { Student } from '@/types';
import {
  Kpis,
  GradeSummary,
  computeKpis,
  subjectAverages,
  gradeSummaries,
  studyHourBuckets,
  attendanceBands,
  scatterData,
  correlation,
  scoreDistribution,
} from '@/lib/analytics';
import { BarChart, ScatterPlot, LineChart } from '@/components/Charts';
import { StudentTable, SortKey } from '@/components/StudentTable';
import {
  TrendingUp,
  CalendarCheck,
  BookOpen,
  Award,
  Users,
  GraduationCap,
  Trophy,
  Lightbulb,
} from 'lucide-react';

interface DashboardProps {
  students: Student[];
  gradeFilter: string;
  onGradeFilter: (g: string) => void;
  search: string;
  onSearch: (q: string) => void;
  sortKey: SortKey;
  sortAsc: boolean;
  onSort: (key: SortKey) => void;
}

function KpiCard({
  icon: Icon,
  label,
  value,
  sub,
  accent,
}: {
  icon: typeof TrendingUp;
  label: string;
  value: string;
  sub: string;
  accent: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</div>
          <div className="mt-1.5 text-3xl font-bold tabular-nums tracking-tight text-slate-900">{value}</div>
          <div className="mt-1 text-xs text-slate-500">{sub}</div>
        </div>
        <div className={`rounded-xl p-2.5 ${accent}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

function Panel({
  title,
  desc,
  children,
  className = '',
}: {
  title: string;
  desc?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 ${className}`}>
      <div className="mb-4">
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        {desc && <p className="mt-0.5 text-sm text-slate-500">{desc}</p>}
      </div>
      {children}
    </div>
  );
}

function InsightCard({ title, body, r, highlight }: { title: string; body: string; r: number; highlight: string }) {
  return (
    <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-5 shadow-sm">
      <div className="flex items-center gap-2">
        <Lightbulb className="h-4 w-4 text-amber-600" />
        <span className="text-xs font-bold uppercase tracking-wide text-amber-700">{title}</span>
        <span className="ml-auto rounded-full bg-amber-200/70 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-amber-900">
          r = {r.toFixed(2)}
        </span>
      </div>
      <p className="mt-2.5 text-sm leading-relaxed text-slate-700">{body}</p>
      <p className="mt-2 text-sm font-semibold text-amber-900">{highlight}</p>
    </div>
  );
}

export function Dashboard({
  students,
  gradeFilter,
  onGradeFilter,
  search,
  onSearch,
  sortKey,
  sortAsc,
  onSort,
}: DashboardProps) {
  const kpis: Kpis = useMemo(() => computeKpis(students), [students]);
  const grades = useMemo(
    () => Array.from(new Set(students.map((s) => s.grade))).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
    [students],
  );

  const subjAvgs = useMemo(() => subjectAverages(students), [students]);
  const gradeSums: GradeSummary[] = useMemo(() => gradeSummaries(students), [students]);
  const studyBuckets = useMemo(() => studyHourBuckets(students), [students]);
  const attBands = useMemo(() => attendanceBands(students), [students]);
  const dist = useMemo(() => scoreDistribution(students), [students]);

  const corrHours = useMemo(() => correlation(students, (s) => s.study_hours), [students]);
  const corrAtt = useMemo(() => correlation(students, (s) => s.attendance_pct), [students]);

  const studyScatter = useMemo(() => scatterData(students, (s) => s.study_hours), [students]);
  const attScatter = useMemo(() => scatterData(students, (s) => s.attendance_pct), [students]);

  const bestSubject = subjAvgs.reduce((a, b) => (b.avg > a.avg ? b : a), subjAvgs[0]);
  const worstSubject = subjAvgs.reduce((a, b) => (b.avg < a.avg ? b : a), subjAvgs[0]);

  const highStudy = studyBuckets[studyBuckets.length - 1];
  const lowStudy = studyBuckets[0];
  const highAtt = attBands[attBands.length - 1];
  const lowAtt = attBands[0];

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Users className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search student…"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => onGradeFilter('all')}
            className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
              gradeFilter === 'all'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            All grades
          </button>
          {grades.map((g) => (
            <button
              key={g}
              onClick={() => onGradeFilter(g)}
              className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                gradeFilter === g
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={TrendingUp}
          label="Average Score"
          value={kpis.avgScore.toFixed(1)}
          sub={`Across ${kpis.count} students`}
          accent="bg-sky-100 text-sky-600"
        />
        <KpiCard
          icon={CalendarCheck}
          label="Avg Attendance"
          value={`${kpis.avgAttendance.toFixed(1)}%`}
          sub="Class-wide attendance"
          accent="bg-emerald-100 text-emerald-600"
        />
        <KpiCard
          icon={BookOpen}
          label="Avg Study Time"
          value={`${kpis.avgStudyHours.toFixed(1)}h`}
          sub="Self-study per week"
          accent="bg-amber-100 text-amber-600"
        />
        <KpiCard
          icon={Award}
          label="Pass Rate"
          value={`${kpis.passRate.toFixed(1)}%`}
          sub="Students scoring 40+"
          accent="bg-teal-100 text-teal-600"
        />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Subject-wise Average Scores" desc="How the class performs per subject">
          <BarChart data={subjAvgs.map((s) => ({ label: s.subject, value: s.avg }))} max={100} suffix="" color="#0284c7" />
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-500">
            <span>
              Strongest: <span className="font-semibold text-emerald-700">{bestSubject?.subject}</span> ({bestSubject?.avg.toFixed(1)})
            </span>
            <span>
              Needs focus: <span className="font-semibold text-rose-700">{worstSubject?.subject}</span> ({worstSubject?.avg.toFixed(1)})
            </span>
          </div>
        </Panel>

        <Panel title="Average Score by Grade" desc="Grade-level academic performance">
          <LineChart data={gradeSums.map((g) => ({ label: g.grade.replace('Grade ', 'G'), value: g.avgScore }))} suffix="" />
        </Panel>
      </div>

      {/* Insights */}
      <InsightCard
        title="Key Insight · Study Hours"
        r={corrHours}
        body={`Students who self-study more tend to score higher. Those studying ${highStudy?.label ?? '—'} per week average ${highStudy?.avgScore.toFixed(1) ?? '—'} points versus ${lowStudy?.avgScore.toFixed(1) ?? '—'} points for the ${lowStudy?.label ?? '—'} group.`}
        highlight={`Study time and overall score show a ${corrHours >= 0.7 ? 'strong' : corrHours >= 0.4 ? 'moderate' : 'weak'} positive relationship — encouraging consistent weekly study is the highest-leverage intervention.`}
      />
      <InsightCard
        title="Key Insight · Attendance"
        r={corrAtt}
        body={`Attendance also tracks performance: students above ${highAtt?.label.replace('%+', '%+') ?? '—'} attendance average ${highAtt?.avgScore.toFixed(1) ?? '—'} points, while those below 70% average ${lowAtt?.avgScore.toFixed(1) ?? '—'}.`}
        highlight={`Attendance and scores are ${corrAtt >= 0.7 ? 'strongly' : corrAtt >= 0.4 ? 'moderately' : 'weakly'} linked — students below 75% attendance deserve early outreach.`}
      />

      {/* Correlations / scatter row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Study Hours vs Overall Score" desc={`Correlation r = ${corrHours.toFixed(2)} — each dot is a student`}>
          <ScatterPlot points={studyScatter} xLabel="Weekly study hours" yLabel="Overall score" xMax={18} xSuffix="h" color="#0f766e" />
        </Panel>
        <Panel title="Attendance vs Overall Score" desc={`Correlation r = ${corrAtt.toFixed(2)} — each dot is a student`}>
          <ScatterPlot points={attScatter} xLabel="Attendance (%)" yLabel="Overall score" xMax={100} xSuffix="%" color="#7c2d12" />
        </Panel>
      </div>

      {/* Row 3 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Score Distribution" desc="Number of students per score band">
          <BarChart data={dist.map((d) => ({ label: d.label, value: d.count, sublabel: 'students' }))} color="#475569" suffix="" />
        </Panel>
        <Panel title="Avg Score by Study-Time Group" desc="Weekly study hours grouped into bands">
          <BarChart
            data={studyBuckets.map((b) => ({ label: b.label, value: b.avgScore, sublabel: `${b.count} students` }))}
            color="#0f766e"
            max={100}
          />
        </Panel>
      </div>

      {/* Grade summary strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {gradeSums.map((g) => (
          <div key={g.grade} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-slate-400" />
                <span className="text-sm font-semibold text-slate-800">{g.grade}</span>
              </div>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">{g.count} students</span>
            </div>
            <div className="mt-3 flex items-end justify-between">
              <div>
                <div className="text-2xl font-bold tabular-nums text-slate-900">{g.avgScore.toFixed(1)}</div>
                <div className="text-xs text-slate-400">avg score</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold tabular-nums text-emerald-600">{g.avgAttendance.toFixed(1)}%</div>
                <div className="text-xs text-slate-400">attendance</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Topper banner */}
      {kpis.topper && (
        <div className="flex flex-col items-start gap-3 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 p-6 text-white shadow-lg sm:flex-row sm:items-center">
          <div className="rounded-xl bg-amber-400/20 p-3">
            <Trophy className="h-6 w-6 text-amber-300" />
          </div>
          <div className="flex-1">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-300">Class topper</div>
            <div className="mt-0.5 text-lg font-bold">
              {kpis.topper.name} · {kpis.topper.grade}
            </div>
            <div className="text-sm text-slate-300">
              Overall {overallScore(kpis.topper).toFixed(1)} · {kpis.topper.attendance_pct.toFixed(0)}% attendance · {kpis.topper.study_hours.toFixed(1)}h weekly study
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <Panel title="Student Results" desc="Click any column header to sort">
        <StudentTable students={students} sortKey={sortKey} sortAsc={sortAsc} onSort={onSort} />
      </Panel>
    </div>
  );
}
