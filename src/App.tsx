import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Student } from '@/types';
import { Dashboard } from '@/components/Dashboard';
import { SortKey } from '@/components/StudentTable';
import { AlertTriangle, Loader2 } from 'lucide-react';

function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [gradeFilter, setGradeFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('overall');
  const [sortAsc, setSortAsc] = useState(false);

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .order('student_code', { ascending: true });
      if (error) {
        setError(error.message);
      } else if (data) {
        setStudents(data as Student[]);
      }
      setLoading(false);
    }
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (gradeFilter !== 'all' && s.grade !== gradeFilter) return false;
      if (q && !s.name.toLowerCase().includes(q) && !s.student_code.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [students, gradeFilter, search]);

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortAsc((a) => !a);
    } else {
      setSortKey(key);
      setSortAsc(key === 'name' || key === 'grade');
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-sky-600 p-2.5 shadow-sm">
              <svg className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Student Performance Analysis</h1>
              <p className="text-sm text-slate-500">Patterns in academic results, attendance, and study hours</p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {loading && (
          <div className="flex items-center justify-center gap-3 py-24 text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="text-sm font-medium">Loading student data…</span>
          </div>
        )}
        {!loading && error && (
          <div className="mx-auto flex max-w-lg items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5">
            <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-rose-500" />
            <div>
              <div className="font-semibold text-rose-800">Could not load data</div>
              <div className="mt-1 text-sm text-rose-600">{error}</div>
            </div>
          </div>
        )}
        {!loading && !error && (
          <Dashboard
            students={filtered}
            gradeFilter={gradeFilter}
            onGradeFilter={setGradeFilter}
            search={search}
            onSearch={setSearch}
            sortKey={sortKey}
            sortAsc={sortAsc}
            onSort={handleSort}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 py-6">
        <div className="mx-auto max-w-7xl px-4 text-center text-xs text-slate-400 sm:px-6 lg:px-8">
          Data persisted in Supabase · Overall score = average of Math, Science, English, History
        </div>
      </footer>
    </div>
  );
}

export default App;
