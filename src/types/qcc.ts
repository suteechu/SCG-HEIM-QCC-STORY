export type AppTab =
  | 'dashboard'
  | 'scoring'
  | 'timer'
  | 'analytics'
  | 'manage'
  | 'report'
  | 'live';

export type LiveMode = null | 'opening' | 'rank' | 'popular' | 'showcase';

export interface Criterion {
  id: string;
  label: string;
  description?: string;
  max: number;
}

export interface Judge {
  id: string;
  code: string;
  name: string;
  role?: string;
}

export interface QccTeam {
  id: string;
  code: string;
  name: string;
  parties: string;
  department?: string;
  order: number;
  scores: Record<string, Record<string, number>>; // judgeId -> { criterionId: score }
  notes?: Record<string, string>; // judgeId -> comment
}

export interface TeamComputedStats {
  avg: number;
  rawTotalAllJudges: number;
  activeJudgesCount: number;
  totalJudgesCount: number;
  completionPct: number;
  stdDev: number;
  criteriaAvg: Record<string, number>;
  judgeTotals: { judge: Judge; total: number; scoredCount: number; isComplete: boolean }[];
}

export interface QccTeamWithStats extends QccTeam {
  stats: TeamComputedStats;
}

export interface QccDatabaseState {
  version: string;
  autoYear: boolean;
  customYear: number;
  eventSubtitle: string;
  criteria: Criterion[];
  judges: Judge[];
  teams: QccTeam[];
  popularAwardTeamId: string | null;
  isLocked: boolean;
  isMuted: boolean;
  voiceEnabled: boolean;
  darkMode: boolean;
}
