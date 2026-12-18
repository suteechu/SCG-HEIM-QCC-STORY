import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CheckCircle2,
  Crown,
  Download,
  Eye,
  Heart,
  Plus,
  Search,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { Criterion, Judge, QccTeamWithStats } from '../types/qcc';
import { exportQccCsv } from '../utils/qccExport';

interface DashboardViewProps {
  activeYear: number;
  rankedTeams: QccTeamWithStats[];
  orderedTeams: QccTeamWithStats[];
  judges: Judge[];
  criteria: Criterion[];
  maxPossibleScore: number;
  globalAverage: number;
  popularAwardTeamId: string | null;
  judgeCompletionMap: Record<string, { scoredTeams: number; totalTeams: number; isAllDone: boolean }>;
  darkMode: boolean;
  onInspectAnalytics: (teamId: string) => void;
  onOpenStageInsight: (teamId: string) => void;
  onGoToManage: () => void;
  onGoToScoring: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  activeYear,
  rankedTeams,
  orderedTeams,
  judges,
  criteria,
  maxPossibleScore,
  globalAverage,
  popularAwardTeamId,
  judgeCompletionMap,
  darkMode,
  onInspectAnalytics,
  onOpenStageInsight,
  onGoToManage,
  onGoToScoring,
}) => {
  const [search, setSearch] = useState('');
  const [sortByOrder, setSortByOrder] = useState(false);

  const topTeam = rankedTeams[0];
  const popularTeam = orderedTeams.find((t) => t.id === popularAwardTeamId);

  const completedJudgesCount = useMemo(
    () => judges.filter((j) => judgeCompletionMap[j.id]?.isAllDone).length,
    [judges, judgeCompletionMap]
  );

  const displayedTeams = useMemo(() => {
    const base = sortByOrder ? orderedTeams : rankedTeams;
    const q = search.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (t) =>
        t.code.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q) ||
        t.parties.toLowerCase().includes(q) ||
        (t.department || '').toLowerCase().includes(q)
    );
  }, [sortByOrder, orderedTeams, rankedTeams, search]);

  const rankMap = useMemo(() => {
    const map: Record<string, number> = {};
    rankedTeams.forEach((t, idx) => {
      map[t.id] = idx + 1;
    });
    return map;
  }, [rankedTeams]);

  return (
    <div className="p-5 lg:p-6 h-full flex flex-col gap-5 overflow-hidden">
      {/* Top 4 Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-12 gap-4 shrink-0">
        {/* #1 Current Leader */}
        <div className="xl:col-span-4 bento-card bento-card-hover p-5 border-l-8 border-l-[#da291c] flex flex-col justify-between min-h-[136px]">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-black text-[#da291c] uppercase tracking-widest font-heading">
                อันดับที่ 1 ปัจจุบัน • YEAR {activeYear}
              </p>
              <div className="w-8 h-8 rounded-full bg-amber-400/15 flex items-center justify-center">
                <Crown className="text-amber-500 w-4 h-4 fill-amber-400" />
              </div>
            </div>
            <h3 className="text-lg font-black leading-snug line-clamp-2 font-heading mt-1">
              {topTeam && topTeam.stats.avg > 0 ? topTeam.name : 'รอการบันทึกคะแนนประเมิน...'}
            </h3>
          </div>
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 bg-slate-900 text-white rounded-lg text-xs font-black font-mono-num tracking-wider">
                {topTeam?.code || '---'}
              </span>
              <span className="text-xs font-bold text-slate-400 truncate max-w-[160px]">
                {topTeam?.parties || ''}
              </span>
            </div>
            {topTeam && (
              <button
                onClick={() => onOpenStageInsight(topTeam.id)}
                className="text-[10px] font-black uppercase text-[#da291c] hover:underline flex items-center gap-1"
              >
                <Sparkles size={12} /> Insight
              </button>
            )}
          </div>
        </div>

        {/* Highest Score & Global Benchmark */}
        <div className="xl:col-span-3 bento-card p-5 !bg-slate-950 text-white flex flex-col justify-between min-h-[136px] shadow-xl">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-heading">
              คะแนนเฉลี่ยสูงสุด (/{maxPossibleScore})
            </p>
            <span className="text-[10px] font-mono-num text-amber-400/80 font-bold">
              AVG รวม {globalAverage.toFixed(1)}
            </span>
          </div>
          <div className="flex items-baseline gap-2 my-1">
            <h3 className="text-5xl font-black text-amber-400 font-mono-num tracking-tighter leading-none gold-glow">
              {topTeam ? topTeam.stats.avg.toFixed(2) : '0.00'}
            </h3>
            <span className="text-xs text-slate-400 font-bold">PTS</span>
          </div>
          <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#da291c] to-amber-400 rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, ((topTeam?.stats.avg || 0) / maxPossibleScore) * 100)}%`,
              }}
            />
          </div>
        </div>

        {/* Judges Evaluation Progress */}
        <div className="xl:col-span-2 bento-card bento-card-hover p-5 flex flex-col justify-between min-h-[136px]">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest font-heading">
              คณะกรรมการ
            </p>
            <UserCheck size={16} className="text-emerald-500" />
          </div>
          <div>
            <div className="text-3xl font-black font-mono-num leading-none">
              {completedJudgesCount}
              <span className="text-base text-slate-400 font-bold"> / {judges.length} ท่าน</span>
            </div>
            <p className="text-[10px] font-bold text-slate-400 mt-1">ประเมินครบทุกทีมแล้ว</p>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              onClick={onGoToScoring}
              className="text-[10px] font-black text-[#da291c] hover:underline uppercase whitespace-nowrap"
            >
              ลงคะแนน →
            </button>
            <button
              onClick={onGoToManage}
              className="p-1 rounded-lg bg-slate-500/10 hover:bg-[#da291c] hover:text-white transition-colors"
              title="เพิ่ม/แก้ไขกรรมการ"
            >
              <Plus size={13} />
            </button>
          </div>
        </div>

        {/* Popular Choice Award */}
        <div className="xl:col-span-3 bento-card bento-card-hover p-5 border-l-8 border-l-pink-600 flex flex-col justify-between min-h-[136px]">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-black text-pink-600 uppercase tracking-widest font-heading">
              Popular Choice Award
            </p>
            <Heart className="text-pink-600 w-4 h-4 fill-pink-600 animate-pulse" />
          </div>
          <h3 className="text-base font-black leading-snug line-clamp-2 font-heading">
            {popularTeam ? `${popularTeam.code}: ${popularTeam.name}` : 'รอเลือกทีมขวัญใจมหาชน...'}
          </h3>
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
            <span>{popularTeam ? `By: ${popularTeam.parties}` : 'ตั้งค่าได้ในหน้าวิเคราะห์ผล'}</span>
          </div>
        </div>
      </div>

      {/* Official Leaderboard Table */}
      <div className="flex-1 bento-card flex flex-col overflow-hidden min-h-0">
        <div
          className={`px-6 py-4 border-b flex flex-wrap justify-between items-center gap-3 shrink-0 ${
            darkMode ? 'border-white/10' : 'border-slate-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-2 h-6 bg-[#da291c] rounded-full" />
            <div>
              <h4 className="text-base lg:text-lg font-black uppercase tracking-wider font-heading leading-none">
                Official QCC Leaderboard
              </h4>
              <p className="text-[10px] font-bold text-slate-400 mt-0.5">
                ทั้งหมด {orderedTeams.length} โครงการ • คณะกรรมการ {judges.length} ท่าน • คะแนนเต็ม{' '}
                {maxPossibleScore}
              </p>
            </div>
          </div>

          {/* Search, Sort & Quick Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ค้นหารหัส / ชื่อเรื่อง / สมาชิก..."
                className={`pl-8 pr-3 py-1.5 rounded-xl text-xs font-semibold border focus:outline-none focus:border-[#da291c] w-52 ${
                  darkMode
                    ? 'bg-white/5 border-white/10 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              />
            </div>

            <button
              onClick={() => setSortByOrder((s) => !s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
                darkMode
                  ? 'bg-white/5 border-white/10 hover:bg-white/10'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <ArrowUpDown size={13} className="text-[#da291c]" />
              <span>{sortByOrder ? 'เรียงตามลำดับนำเสนอ' : 'เรียงตามอันดับคะแนน'}</span>
            </button>

            <button
              onClick={onGoToManage}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#da291c]/10 text-[#da291c] hover:bg-[#da291c] hover:text-white transition-all flex items-center gap-1"
            >
              <Plus size={13} /> จัดการทีม/กรรมการ
            </button>

            <button
              onClick={() => exportQccCsv(activeYear, rankedTeams, judges, criteria)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Download size={13} /> CSV
            </button>
          </div>
        </div>

        {/* Table Body */}
        <div className="flex-1 overflow-y-auto custom-scroll">
          <table className="w-full border-collapse text-left">
            <thead
              className={`sticky top-0 z-20 text-[11px] font-black uppercase border-b ${
                darkMode
                  ? 'bg-slate-900 text-slate-400 border-white/10'
                  : 'bg-slate-50 text-slate-500 border-slate-200'
              }`}
            >
              <tr>
                <th className="py-3.5 px-6 w-20">Rank</th>
                <th className="py-3.5 px-3 w-24 text-center">Code</th>
                <th className="py-3.5 px-4">Project Story & Responsible Team</th>
                <th className="py-3.5 px-4 hidden lg:table-cell">คะแนนรายกรรมการ</th>
                <th className="py-3.5 px-6 text-right w-48">Final Score</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${darkMode ? 'divide-white/5' : 'divide-slate-100'}`}>
              {displayedTeams.map((t) => {
                const rank = rankMap[t.id] || 99;
                const hasScore = t.stats.avg > 0;
                const isTop1 = rank === 1 && hasScore;
                const rowRankClass =
                  rank === 1 && hasScore
                    ? 'row-gold'
                    : rank === 2 && hasScore
                    ? 'row-silver'
                    : rank === 3 && hasScore
                    ? 'row-bronze'
                    : '';
                const progressWidth = Math.min(100, (t.stats.avg / maxPossibleScore) * 100);
                const gapFromTop =
                  topTeam && rank > 1 && hasScore ? (topTeam.stats.avg - t.stats.avg).toFixed(2) : null;

                return (
                  <tr
                    key={t.id}
                    onClick={() => onInspectAnalytics(t.id)}
                    className={`cursor-pointer transition-all hover:brightness-95 ${rowRankClass}`}
                  >
                    <td className="py-4 px-6">
                      <div className="relative w-11 h-11 flex items-center justify-center">
                        {isTop1 && (
                          <Crown className="w-5 h-5 text-amber-500 fill-amber-400 absolute -top-3.5 animate-bounce" />
                        )}
                        <div
                          className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center text-base font-black font-mono-num ${
                            rank <= 3 && hasScore
                              ? 'border-amber-400 bg-amber-500/10 text-amber-600 dark:text-amber-300'
                              : darkMode
                              ? 'border-white/10 bg-white/5 text-slate-400'
                              : 'border-slate-200 bg-slate-50 text-slate-400'
                          }`}
                        >
                          {rank}
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-3 text-center">
                      <span className="px-3 py-1 bg-slate-900 text-white rounded-lg text-xs font-black font-mono-num inline-block">
                        {t.code}
                      </span>
                      <div className="text-[9px] font-bold text-slate-400 mt-1">ลำดับ #{t.order}</div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span className="text-base font-black font-heading leading-snug">
                            {t.name}
                          </span>
                          {popularAwardTeamId === t.id && (
                            <span className="px-2 py-0.5 rounded-full bg-pink-500/15 text-pink-600 text-[9px] font-black uppercase flex items-center gap-1 shrink-0">
                              <Heart size={10} className="fill-pink-600" /> Popular
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400">
                          <span>By: {t.parties}</span>
                          {t.department && <span>• {t.department}</span>}
                        </div>
                        <div className="w-full max-w-[320px] h-1.5 bg-slate-400/20 rounded-full mt-1 overflow-hidden">
                          <div
                            className="h-full bg-[#da291c] rounded-full transition-all duration-500"
                            style={{ width: `${progressWidth}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 hidden lg:table-cell">
                      <div className="flex flex-wrap gap-1.5">
                        {t.stats.judgeTotals.map((jt) => (
                          <span
                            key={jt.judge.id}
                            title={`${jt.judge.name} (${jt.judge.role || ''})`}
                            className={`px-2 py-1 rounded-lg text-[10px] font-mono-num font-bold border flex items-center gap-1 ${
                              jt.scoredCount > 0
                                ? darkMode
                                  ? 'bg-white/5 border-white/15 text-slate-200'
                                  : 'bg-white border-slate-200 text-slate-700 shadow-sm'
                                : 'opacity-40 border-dashed border-slate-400/40'
                            }`}
                          >
                            <span className="text-[9px] text-slate-400">{jt.judge.code}:</span>
                            <span>{jt.scoredCount > 0 ? jt.total.toFixed(1) : '-'}</span>
                            {jt.isComplete && (
                              <CheckCircle2 size={10} className="text-emerald-500" />
                            )}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="py-4 px-6 text-right">
                      <div className="flex flex-col items-end">
                        <span
                          className={`text-3xl lg:text-4xl font-black font-mono-num tracking-tighter leading-none ${
                            isTop1 ? 'text-[#da291c]' : ''
                          }`}
                        >
                          {t.stats.avg.toFixed(2)}
                        </span>
                        <div className="flex items-center gap-2 mt-1">
                          {gapFromTop && (
                            <span className="text-[10px] font-mono-num font-bold text-slate-400">
                              (-{gapFromTop})
                            </span>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenStageInsight(t.id);
                            }}
                            className="text-[10px] font-bold text-[#da291c] hover:underline inline-flex items-center gap-1"
                          >
                            <Eye size={11} /> Stage View
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
