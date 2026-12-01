/*
# Create students table (single-tenant, no auth)

1. New Tables
- `students`
- `id` (uuid, primary key, auto-generated)
- `student_code` (text, unique, not null) — stable display identifier like "STU-001"
- `name` (text, not null)
- `grade` (text, not null) — academic grade/section, e.g. "Grade 10"
- `attendance_pct` (numeric, not null) — attendance percentage 0-100
- `study_hours` (numeric, not null) — average weekly self-study hours
- `math_score` (integer, not null) — mathematics exam score 0-100
- `science_score` (integer, not null) — science exam score 0-100
- `english_score` (integer, not null) — english exam score 0-100
- `history_score` (integer, not null) — history exam score 0-100
- `created_at` (timestamp)

2. Security
- Enable RLS on `students`.
- Grant SELECT, INSERT, UPDATE, DELETE to `anon` + `authenticated` because the app
  is a shared single-tenant analysis dashboard with no sign-in.
- Four separate CRUD policies, all `TO anon, authenticated`, using `true`
  (data intentionally public/shared).

3. Notes
- No user_id column: single-tenant app, no auth requested.
- Seed data is inserted by a separate migration so it replays cleanly.
*/

CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_code text UNIQUE NOT NULL,
  name text NOT NULL,
  grade text NOT NULL,
  attendance_pct numeric NOT NULL CHECK (attendance_pct >= 0 AND attendance_pct <= 100),
  study_hours numeric NOT NULL CHECK (study_hours >= 0),
  math_score integer NOT NULL CHECK (math_score >= 0 AND math_score <= 100),
  science_score integer NOT NULL CHECK (science_score >= 0 AND science_score <= 100),
  english_score integer NOT NULL CHECK (english_score >= 0 AND english_score <= 100),
  history_score integer NOT NULL CHECK (history_score >= 0 AND history_score <= 100),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE students ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON students TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_students" ON students;
CREATE POLICY "anon_select_students" ON students FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_students" ON students;
CREATE POLICY "anon_insert_students" ON students FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_students" ON students;
CREATE POLICY "anon_update_students" ON students FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_students" ON students;
CREATE POLICY "anon_delete_students" ON students FOR DELETE
TO anon, authenticated USING (true);
