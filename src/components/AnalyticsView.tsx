import React from 'react';
import { Eye, Heart, Sparkles, TrendingUp } from 'lucide-react';
import { Criterion, QccTeamWithStats } from '../types/qcc';
import { generateSmartSummary } from '../utils/qccAnalytics';
import { RadarChartSvg } from './RadarChartSvg';

interface AnalyticsViewProps {
  orderedTeams: QccTeamWithStats[];
  selectedTeamId: string;
  onSelectTeam: (id: string) => void;
  compareTeamId: string;
  onSelectCompareTeam: (id: string) => void;
  criteria: Criterion[];
  maxPossibleScore: number;
  globalBenchmark: Record<string, number>;
  popularAwardTeamId: string | null;
  onTogglePopularVote: (teamId: string) => void;
  onOpenStageInsight: (teamId: string) => void;
  isLocked: boolean;
  darkMode: boolean;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  orderedTeams,
  selectedTeamId,
  onSelectTeam,
  compareTeamId,
  onSelectCompareTeam,
  criteria,
  maxPossibleScore,
  globalBenchmark,
  popularAwardTeamId,
  onTogglePopularVote,
  onOpenStageInsight,
  isLocked,
  darkMode,
}) => {
  const team = orderedTeams.find((t) => t.id === selectedTeamId) || orderedTeams[0];
  const compareTeam =
    compareTeamId && compareTeamId !== team?.id
      ? orderedTeams.find((t) => t.id === compareTeamId) || null
      : null;

  if (!team) {
    return <div className="p-10 text-center text-slate-400">กรุณาเพิ่มข้อมูลทีมในหน้าจัดการ...</div>;
  }

  const summary = generateSmartSummary(team.stats, criteria, maxPossibleScore);
  const isPopular = popularAwardTeamId === team.id;

  return (
    <div className="p-5 lg:p-7 h-full flex flex-col gap-5 overflow-y-auto lg:overflow-hidden custom-scroll">
      {/* Top Selector Bar */}
      <div
        className={`flex flex-wrap justify-between items-end gap-4 border-b pb-4 shrink-0 ${
          darkMode ? 'border-white/10' : 'border-slate-200'
        }`}
      >
        <div className="space-y-1.5 min-w-0 flex-1">
          <p className="text-[10px] font-black text-[#da291c] uppercase font-heading tracking-widest">
            Visual Balance & Multi-Auditor Score Analytics
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={team.id}
              onChange={(e) => onSelectTeam(e.target.value)}
              className={`text-xl lg:text-2xl font-black outline-none cursor-pointer font-heading rounded-xl px-3 py-1.5 border ${
                darkMode
                  ? 'bg-slate-900 border-white/15 text-white'
                  : 'bg-white border-slate-200 text-slate-900 shadow-sm'
              }`}
            >
              {orderedTeams.map((x) => (
                <option key={x.id} value={x.id}>
                  [{x.code}] {x.name}
                </option>
              ))}
            </select>

            {/* Head-to-Head Compare Selector */}
            <select
              value={compareTeamId}
              onChange={(e) => onSelectCompareTeam(e.target.value)}
              className={`text-xs font-bold outline-none cursor-pointer rounded-xl px-3 py-2 border ${
                darkMode
                  ? 'bg-white/5 border-white/10 text-blue-400'
                  : 'bg-blue-50/70 border-blue-200 text-blue-700'
              }`}
            >
              <option value="">+ เปรียบเทียบกราฟกับทีมอื่น (Head-to-Head)</option>
              {orderedTeams
                .filter((x) => x.id !== team.id)
                .map((x) => (
                  <option key={x.id} value={x.id}>
                    เทียบกับ [{x.code}] {x.name} ({x.stats.avg.toFixed(2)})
                  </option>
                ))}
            </select>
          </div>
          <p className="text-xs font-bold text-slate-400">
            สมาชิกผู้รับผิดชอบ: {team.parties} {team.department ? `• แผนก ${team.department}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => onOpenStageInsight(team.id)}
            className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-[#da291c] transition-all flex items-center gap-2 shadow"
          >
            <Eye size={15} /> เปิดจอพรีเซนต์เต็มจอ
          </button>
          <div className="text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
              Average Score
            </p>
            <p className="text-4xl lg:text-5xl font-black font-mono-num tracking-tighter leading-none">
              {team.stats.avg.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Analytics Body */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-0">
        {/* Left: Radar SVG & Smart Diagnostic */}
        <div className="lg:col-span-7 flex flex-col gap-4 min-h-0">
          <div className="bento-card p-6 flex flex-col items-center justify-center flex-1 relative min-h-[300px]">
            <div className="absolute top-5 left-6 flex items-center gap-2">
              <h5 className="text-[11px] font-black uppercase text-slate-400 font-heading tracking-widest">
                Radar Balance Matrix
              </h5>
              <span className="px-2 py-0.5 rounded-full bg-[#da291c]/10 text-[#da291c] text-[9px] font-black">
                {summary.badge}
              </span>
            </div>
            <div className="w-full max-w-[380px] flex items-center justify-center pt-4">
              <RadarChartSvg
                criteria={criteria}
                primaryValues={team.stats.criteriaAvg}
                primaryLabel={`${team.code} (${team.stats.avg.toFixed(1)})`}
                benchmarkValues={globalBenchmark}
                compareValues={compareTeam ? compareTeam.stats.criteriaAvg : null}
                compareLabel={
                  compareTeam ? `${compareTeam.code} (${compareTeam.stats.avg.toFixed(1)})` : ''
                }
                darkSurface={darkMode}
              />
            </div>
          </div>

          {/* Smart Diagnostic Pill */}
          <div className="bento-card p-4 border-l-4 border-l-[#da291c] flex items-start gap-3.5 shrink-0">
            <div className="w-10 h-10 bg-[#da291c]/10 rounded-xl flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-[#da291c]" />
            </div>
            <div>
              <h6 className="text-[10px] font-black uppercase text-[#da291c] mb-1 font-heading tracking-widest">
                Smart Diagnostic Summary
              </h6>
              <p className="text-xs lg:text-sm font-semibold leading-relaxed opacity-90">
                {summary.text}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Criteria Breakdown + Dynamic Multi-Judge Grid + Popular Vote */}
        <div className="lg:col-span-5 flex flex-col gap-4 min-h-0">
          {/* Criteria Breakdown */}
          <div className="bento-card p-5 flex flex-col flex-1 overflow-hidden min-h-[210px]">
            <h5 className="text-[10px] font-black uppercase text-slate-400 mb-3 font-heading tracking-widest">
              Criteria Performance vs Global Avg
            </h5>
            <div className="flex-1 overflow-y-auto custom-scroll space-y-2.5 pr-1">
              {criteria.map((c) => {
                const val = team.stats.criteriaAvg[c.id] || 0;
                const bench = globalBenchmark[c.id] || 0;
                const perc = c.max > 0 ? Math.min(100, (val / c.max) * 100) : 0;
                const benchPerc = c.max > 0 ? Math.min(100, (bench / c.max) * 100) : 0;
                const isBelowBench = val < bench && team.stats.activeJudgesCount > 0;

                return (
                  <div
                    key={c.id}
                    className={`p-3 rounded-xl border flex flex-col gap-1.5 ${
                      darkMode
                        ? 'bg-white/5 border-white/10'
                        : 'bg-slate-50/80 border-slate-200/70'
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-black font-heading">{c.label}</span>
                      <span
                        className={`font-mono-num font-black ${
                          isBelowBench ? 'text-[#da291c]' : ''
                        }`}
                      >
                        {val.toFixed(1)}{' '}
                        <span className="text-[10px] text-slate-400">/ {c.max}</span>
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-400/20 rounded-full overflow-hidden relative">
                      <div
                        className="h-full bg-slate-500/35 rounded-full absolute top-0 left-0"
                        style={{ width: `${benchPerc}%` }}
                        title={`ค่าเฉลี่ยรวมทุกทีม: ${bench.toFixed(1)}`}
                      />
                      <div
                        className="h-full bg-[#da291c] rounded-full relative z-10 transition-all duration-500"
                        style={{ width: `${perc}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Dynamic Multi-Judge Score Breakdown (Supports unlimited judges!) */}
          <div className="bento-card p-4 !bg-slate-950 text-white shrink-0">
            <div className="flex items-center justify-between mb-3">
              <h5 className="text-[10px] font-black uppercase text-slate-400 font-heading tracking-widest">
                คะแนนรายกรรมการ ({team.stats.activeJudgesCount}/{team.stats.totalJudgesCount} ท่าน)
              </h5>
              <span className="text-[10px] font-mono-num text-amber-400 font-bold">
                SD {team.stats.stdDev.toFixed(2)}
              </span>
            </div>
            <div
              className="grid gap-2 max-h-32 overflow-y-auto custom-scroll"
              style={{
                gridTemplateColumns: `repeat(${Math.min(
                  4,
                  Math.max(2, team.stats.judgeTotals.length)
                )}, minmax(0, 1fr))`,
              }}
            >
              {team.stats.judgeTotals.map((jt) => (
                <div
                  key={jt.judge.id}
                  className="py-2 px-2 bg-white/5 rounded-xl text-center border border-white/10"
                  title={jt.judge.name}
                >
                  <p className="text-[9px] font-bold text-white/55 truncate">{jt.judge.name}</p>
                  <p className="text-lg font-black text-amber-400 font-mono-num leading-tight mt-0.5">
                    {jt.scoredCount > 0 ? jt.total.toFixed(1) : '—'}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Quick Cards */}
          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="bento-card p-4 flex items-center justify-between">
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                  คะแนนสูงสุดรายท่าน
                </p>
                <p className="text-2xl font-black font-mono-num tracking-tighter mt-0.5">
                  {Math.max(0, ...team.stats.judgeTotals.map((j) => j.total)).toFixed(1)}
                </p>
              </div>
              <TrendingUp className="text-[#da291c] w-5 h-5 opacity-40" />
            </div>

            <button
              disabled={isLocked}
              onClick={() => onTogglePopularVote(team.id)}
              className={`bento-card p-4 border-2 flex items-center justify-center gap-2.5 transition-all disabled:opacity-50 ${
                isPopular
                  ? '!border-pink-500 !bg-pink-500/10 text-pink-600'
                  : 'hover:border-pink-400'
              }`}
            >
              <Heart
                className={`w-5 h-5 ${
                  isPopular ? 'text-pink-600 fill-pink-600 animate-pulse' : 'text-slate-400'
                }`}
              />
              <div className="text-left">
                <span className="text-[11px] font-black uppercase font-heading block leading-none">
                  Popular Award
                </span>
                <span className="text-[9px] font-bold text-slate-400">
                  {isPopular ? 'ได้รับเลือกแล้ว ✓' : 'คลิกเพื่อเลือกทีมนี้'}
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
