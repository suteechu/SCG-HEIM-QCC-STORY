import { Criterion, Judge, QccTeam, QccTeamWithStats, TeamComputedStats } from '../types/qcc';

export function getMaxPossibleScore(criteria: Criterion[]): number {
  return criteria.reduce((sum, c) => sum + (Number(c.max) || 0), 0) || 100;
}

export function calculateTeamStats(
  team: QccTeam,
  judges: Judge[],
  criteria: Criterion[]
): TeamComputedStats {
  const judgeTotals = judges.map((judge) => {
    const jScores = team.scores?.[judge.id] || {};
    let total = 0;
    let scoredCount = 0;
    criteria.forEach((c) => {
      const val = jScores[c.id];
      if (typeof val === 'number' && !Number.isNaN(val)) {
        total += Math.min(c.max, Math.max(0, val));
        if (val > 0) scoredCount += 1;
      }
    });
    const hasAnyEntry = Object.keys(jScores).some(
      (cid) => typeof jScores[cid] === 'number' && !Number.isNaN(jScores[cid])
    );
    const isComplete =
      criteria.length > 0 &&
      criteria.every((c) => typeof jScores[c.id] === 'number' && !Number.isNaN(jScores[c.id]));

    return {
      judge,
      total,
      scoredCount: hasAnyEntry ? Math.max(scoredCount, isComplete ? criteria.length : 1) : 0,
      isComplete,
    };
  });

  const activeJudges = judgeTotals.filter((jt) => jt.total > 0 || jt.isComplete);
  const activeJudgesCount = activeJudges.length;
  const rawTotalAllJudges = activeJudges.reduce((acc, jt) => acc + jt.total, 0);
  const avg = activeJudgesCount > 0 ? rawTotalAllJudges / activeJudgesCount : 0;

  let stdDev = 0;
  if (activeJudgesCount > 1) {
    const variance =
      activeJudges.reduce((acc, jt) => acc + Math.pow(jt.total - avg, 2), 0) / activeJudgesCount;
    stdDev = Math.sqrt(variance);
  }

  const criteriaAvg: Record<string, number> = {};
  criteria.forEach((c) => {
    const vals = activeJudges.map((jt) => {
      const raw = team.scores?.[jt.judge.id]?.[c.id];
      return typeof raw === 'number' && !Number.isNaN(raw) ? Math.min(c.max, Math.max(0, raw)) : 0;
    });
    criteriaAvg[c.id] = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  });

  const completionPct =
    judges.length > 0 ? Math.round((activeJudgesCount / judges.length) * 100) : 0;

  return {
    avg,
    rawTotalAllJudges,
    activeJudgesCount,
    totalJudgesCount: judges.length,
    completionPct,
    stdDev,
    criteriaAvg,
    judgeTotals,
  };
}

export function computeAllTeamsStats(
  teams: QccTeam[],
  judges: Judge[],
  criteria: Criterion[]
): {
  orderedTeams: QccTeamWithStats[];
  rankedTeams: QccTeamWithStats[];
  globalBenchmark: Record<string, number>;
  globalAverage: number;
} {
  const ordered = [...teams]
    .sort((a, b) => a.order - b.order)
    .map((t) => ({
      ...t,
      stats: calculateTeamStats(t, judges, criteria),
    }));

  const ranked = [...ordered].sort((a, b) => {
    if (b.stats.avg !== a.stats.avg) return b.stats.avg - a.stats.avg;
    return a.order - b.order;
  });

  const globalBenchmark: Record<string, number> = {};
  criteria.forEach((c) => {
    const vals = ordered.map((t) => t.stats.criteriaAvg[c.id] || 0);
    globalBenchmark[c.id] = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  });

  const scoredTeams = ordered.filter((t) => t.stats.avg > 0);
  const globalAverage =
    scoredTeams.length > 0
      ? scoredTeams.reduce((acc, t) => acc + t.stats.avg, 0) / scoredTeams.length
      : 0;

  return { orderedTeams: ordered, rankedTeams: ranked, globalBenchmark, globalAverage };
}

export function generateSmartSummary(
  stats: TeamComputedStats,
  criteria: Criterion[],
  maxPossible: number
): { badge: string; text: string; topCriterion?: Criterion; bottomCriterion?: Criterion } {
  const pct = maxPossible > 0 ? (stats.avg / maxPossible) * 100 : 0;
  let badge = 'กำลังรอผลประเมิน';
  let rating = 'ยังไม่มีคะแนนประเมินครบถ้วน';

  if (stats.activeJudgesCount > 0) {
    if (pct >= 90) {
      badge = 'ELITE EXCELLENCE';
      rating = 'ระดับยอดเยี่ยม (Elite) ผลงานโดดเด่นและสมบูรณ์แบบในทุกมิติของ QCC';
    } else if (pct >= 78) {
      badge = 'VERY GOOD';
      rating = 'ระดับดีมาก ตรรกะแข็งแกร่งและการวิเคราะห์รากเหง้าชัดเจน';
    } else if (pct >= 60) {
      badge = 'STANDARD';
      rating = 'ระดับมาตรฐาน มีการประยุกต์ใช้เครื่องมือ QCC ตามขั้นตอนอย่างเหมาะสม';
    } else {
      badge = 'DEVELOPING';
      rating = 'ระดับเริ่มต้น ควรเสริมความชัดเจนในการวิเคราะห์สาเหตุเชิงลึกและการวัดผลลัพธ์';
    }
  }

  if (criteria.length === 0 || stats.activeJudgesCount === 0) {
    return {
      badge,
      text: 'กรุณาบันทึกคะแนนจากคณะกรรมการเพื่อประมวลผลจุดแข็งและโอกาสในการพัฒนา (Gap Analysis)',
    };
  }

  const ratios = criteria.map((c) => ({
    criterion: c,
    ratio: c.max > 0 ? (stats.criteriaAvg[c.id] || 0) / c.max : 0,
  }));
  const sorted = [...ratios].sort((a, b) => b.ratio - a.ratio);
  const topCriterion = sorted[0]?.criterion;
  const bottomCriterion = sorted[sorted.length - 1]?.criterion;

  const consistencyNote =
    stats.activeJudgesCount > 1
      ? stats.stdDev <= 4
        ? 'ความเห็นของกรรมการมีความสอดคล้องกันสูงมาก'
        : `คะแนนระหว่างกรรมการมีความต่าง (SD ${stats.stdDev.toFixed(1)})`
      : 'ประเมินโดยกรรมการ 1 ท่าน';

  return {
    badge,
    topCriterion,
    bottomCriterion,
    text: `ผลงานอยู่ใน${rating} โดยมีจุดแข็งสูงสุดด้าน "${topCriterion?.label}" (${(
      (sorted[0]?.ratio || 0) * 100
    ).toFixed(0)}%) และมีโอกาสยกระดับเพิ่มเติมในด้าน "${bottomCriterion?.label}" • ${consistencyNote}`,
  };
}
