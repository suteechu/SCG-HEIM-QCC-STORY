import { Criterion, Judge, QccDatabaseState, QccTeamWithStats } from '../types/qcc';

export function exportQccCsv(
  activeYear: number,
  teams: QccTeamWithStats[],
  judges: Judge[],
  criteria: Criterion[]
): void {
  const header = [
    'Rank',
    'Code',
    'Project Story',
    'Responsible Team',
    'Department',
    ...judges.map((j) => `${j.code} (${j.name})`),
    ...criteria.map((c) => `Avg: ${c.label} (/${c.max})`),
    'Final Average Score',
  ];

  const rows = teams.map((t, idx) => [
    idx + 1,
    t.code,
    t.name,
    t.parties,
    t.department || '-',
    ...t.stats.judgeTotals.map((jt) => (jt.scoredCount > 0 ? jt.total.toFixed(2) : '-')),
    ...criteria.map((c) => (t.stats.criteriaAvg[c.id] || 0).toFixed(2)),
    t.stats.avg.toFixed(2),
  ]);

  const csvLines = [
    [`SCG HEIM QCC STORY ${activeYear} — OFFICIAL EVALUATION EXPORT`],
    ['Generated At', new Date().toLocaleString('th-TH')],
    [],
    header,
    ...rows,
  ];

  const csvContent =
    '\uFEFF' +
    csvLines
      .map((line) => line.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `SCG_HEIM_QCC_STORY_${activeYear}_Scores.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportQccBackupJson(activeYear: number, db: QccDatabaseState): void {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `SCG_HEIM_QCC_STORY_${activeYear}_Backup.json`;
  a.click();
  URL.revokeObjectURL(url);
}
