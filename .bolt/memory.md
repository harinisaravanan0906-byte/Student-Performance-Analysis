# Project memory

## Product intent & audience

- Student Performance Analysis dashboard analyzing academic performance, attendance, study hours, and subject-wise results.
- Dataset: 120 students across Grades 9–12, stored in a database.
- Audience: educators, school administrators, or analysts seeking actionable patterns in student outcomes.

## Brand personality & voice

- Data-driven and professional; pairs quantitative metrics with plain-language takeaways.
- Insight cards surface correlation values (r) alongside readable interpretations (e.g., which study-time group outperforms).

## Visual design & UX direction

- Dashboard layout: KPI cards on top (average score, attendance, weekly study hours, pass rate), followed by analysis charts and insight cards.
- Chart variety: subject-wise average scores, score by grade, score distribution, score by study-time bands, and two scatter plots (study hours vs score, attendance vs score) with hover tooltips.
- Interactive student table: color-coded subject scores, sortable columns, search box, grade filter tabs.
- All KPIs, charts, and insights recompute live when a grade filter is selected.
- Uses Tailwind CSS, Lucide React icons, and `@/` path alias per global prompt instructions.

## Decisions, constraints & rationale

- Built on vite-react template with JSX, Tailwind, React hooks, and Lucide React; no extra UI/icon packages installed.
- Correlation analysis computed in-app to surface relationships between study hours/attendance and scores.
- Filter state drives all views simultaneously so cross-filtered insights stay consistent.

## Open questions & assumptions

- Whether to add an add/edit-student form (offered, not yet requested).
- Chart styling preferences not yet confirmed (no visual preview available during build).
- Data source details unclear: real backend/database vs seeded/mock data — needs confirmation if persistence or edits are required.