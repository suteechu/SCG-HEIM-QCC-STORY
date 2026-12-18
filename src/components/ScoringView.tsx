import React, { useState } from 'react';
import {
  CheckCircle2,
  Grid,
  Lock,
  SlidersHorizontal,
  Trash2,
  UserPlus,
  Zap,
} from 'lucide-react';
import { Criterion, Judge, QccTeamWithStats } from '../types/qcc';

interface ScoringViewProps {
  orderedTeams: QccTeamWithStats[];
  judges: Judge[];
  criteria: Criterion[];
  maxPossibleScore: number;
  activeJudgeId: string;
  onSelectJudge: (id: string) => void;
  judgeCompletionMap: Record<string, { scoredTeams: number; totalTeams: number; isAllDone: boolean }>;
  isLocked: boolean;
  onToggleLock: () => void;
  darkMode: boolean;
  onUpdateScore: (teamId: string, judgeId: string, criterionId: string, val: string) => void;
  onUpdateNote: (teamId: string, judgeId: string, note: string) => void;
  onSimulateJudge: (judgeId: string) => void;
  onClearJudge: (judgeId: string) => void;
  onQuickAddJudge: () => void;
}

export const ScoringView: React.FC<ScoringViewProps> = ({
  orderedTeams,
  judges,
  criteria,
  maxPossibleScore,
  activeJudgeId,
  onSelectJudge,
  judgeCompletionMap,
  isLocked,
  onToggleLock,
  darkMode,
  onUpdateScore,
  onUpdateNote,
  onSimulateJudge,
  onClearJudge,
  onQuickAddJudge,
}) => {
  const [mode, setMode] = useState<'matrix' | 'focus'>('matrix');
  const [focusTeamId, setFocusTeamId] = useState<string>(orderedTeams[0]?.id || '');

  const currentJudge = judges.find((j) => j.id === activeJudgeId) || judges[0];
  const focusTeam = orderedTeams.find((t) => t.id === focusTeamId) || orderedTeams[0];

  const getJudgeTeamTotal = (team: QccTeamWithStats, judgeId: string) => {
    const scores = team.scores?.[judgeId] || {};
    return criteria.reduce((sum, c) => sum + (Number(scores[c.id]) || 0), 0);
  };

  return (
    <div className="p-4 lg:p-6 h-full flex flex-col gap-4 overflow-hidden">
      {/* System Locked Warning Banner */}
      {isLocked && (
        <div className="px-4 py-2.5 rounded-2xl bg-amber-500/15 border border-amber-500/35 text-amber-600 dark:text-amber-300 flex items-center justify-between text-xs font-bold shrink-0">
          <span className="flex items-center gap-2">
            <Lock size={15} />
            ระบบล็อกการแก้ไขคะแนนอยู่ — กดปุ่มปลดล็อกด้านขวาเพื่อบันทึกหรือปรับปรุงคะแนน
          </span>
          <button
            onClick={onToggleLock}
            className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 font-black uppercase text-[11px] hover:bg-amber-400"
          >
            ปลดล็อกเดี๋ยวนี้
          </button>
        </div>
      )}

      {/* Judge Tabs & Toolbar */}
      <div className="bento-card p-3 flex flex-wrap justify-between items-center gap-3 shrink-0">
        {/* Dynamic Judge Selector Pills + Quick Add Judge */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {judges.map((j) => {
            const comp = judgeCompletionMap[j.id];
            const isSelected = currentJudge?.id === j.id;
            return (
              <button
                key={j.id}
                onClick={() => onSelectJudge(j.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${
                  isSelected
                    ? 'bg-[#da291c] text-white border-[#da291c] shadow-md'
                    : darkMode
                    ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>{j.name}</span>
                <span
                  className={`text-[10px] font-mono-num px-1.5 py-0.5 rounded-md flex items-center gap-1 ${
                    isSelected
                      ? 'bg-black/25 text-white'
                      : comp?.isAllDone
                      ? 'bg-emerald-500/15 text-emerald-600'
                      : 'bg-slate-500/10 text-slate-400'
                  }`}
                >
                  {comp?.scoredTeams || 0}/{comp?.totalTeams || 0}
                  {comp?.isAllDone && <CheckCircle2 size={10} />}
                </span>
              </button>
            );
          })}

          <button
            onClick={onQuickAddJudge}
            className="px-3 py-2 rounded-xl text-xs font-bold border border-dashed border-[#da291c]/50 text-[#da291c] hover:bg-[#da291c] hover:text-white transition-all flex items-center gap-1.5"
            title="เพิ่มกรรมการท่านใหม่ทันที"
          >
            <UserPlus size={14} /> + เพิ่มกรรมการ
          </button>
        </div>

        {/* Mode Switcher & Utilities */}
        <div className="flex items-center gap-2 flex-wrap">
          <div
            className={`flex p-1 rounded-xl border ${
              darkMode ? 'bg-white/5 border-white/10' : 'bg-slate-100 border-slate-200'
            }`}
          >
            <button
              onClick={() => setMode('matrix')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-all ${
                mode === 'matrix'
                  ? 'bg-[#da291c] text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              <Grid size={13} /> ตารางรวมทุกทีม
            </button>
            <button
              onClick={() => setMode('focus')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-all ${
                mode === 'focus'
                  ? 'bg-[#da291c] text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              <SlidersHorizontal size={13} /> โหมดรายทีม
            </button>
          </div>

          {currentJudge && (
            <>
              <button
                disabled={isLocked}
                onClick={() => onSimulateJudge(currentJudge.id)}
                className="px-3 py-2 bg-amber-500/15 text-amber-600 dark:text-amber-400 text-xs font-bold rounded-xl border border-amber-500/25 hover:bg-amber-500/25 transition-all disabled:opacity-35 flex items-center gap-1"
                title="สุ่มคะแนนจำลองสำหรับทดสอบระบบ"
              >
                <Zap size={13} /> จำลองคะแนน
              </button>
              <button
                disabled={isLocked}
                onClick={() => {
                  if (confirm(`ยืนยันการล้างคะแนนทั้งหมดของ ${currentJudge.name}?`)) {
                    onClearJudge(currentJudge.id);
                  }
                }}
                className="px-3 py-2 bg-red-500/10 text-red-600 text-xs font-bold rounded-xl border border-red-500/25 hover:bg-red-500 hover:text-white transition-all disabled:opacity-35 flex items-center gap-1"
              >
                <Trash2 size={13} /> ล้างคะแนน
              </button>
            </>
          )}
        </div>
      </div>

      {/* SCORING WORKSPACE */}
      {mode === 'matrix' ? (
        <div
          className={`flex-1 bento-card overflow-hidden flex flex-col min-h-0 ${
            isLocked ? 'opacity-75' : ''
          }`}
        >
          <div className="flex-1 overflow-auto custom-scroll">
            <table className="w-full text-left border-collapse min-w-[980px] h-full">
              <thead
                className={`sticky top-0 z-20 border-b ${
                  darkMode ? 'bg-slate-900 border-white/10' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <tr className="h-14">
                  <th
                    className={`p-3 w-48 border-r sticky left-0 z-30 ${
                      darkMode ? 'bg-slate-900 border-white/10' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="text-[11px] font-black uppercase text-[#da291c]">
                      เกณฑ์การพิจารณา
                    </div>
                    <div className="text-[10px] font-bold text-slate-400">
                      {currentJudge?.code} • {currentJudge?.name}
                    </div>
                  </th>
                  {orderedTeams.map((t) => (
                    <th
                      key={t.id}
                      className={`p-2 text-center border-r min-w-[96px] ${
                        darkMode ? 'border-white/10' : 'border-slate-200'
                      }`}
                      title={t.name}
                    >
                      <div className="text-xs font-mono-num text-[#da291c] font-black">
                        {t.code}
                      </div>
                      <div className="text-[10px] font-bold truncate max-w-[110px] mx-auto opacity-80">
                        {t.name}
                      </div>
                      <div className="text-[9px] text-slate-400 truncate max-w-[110px] mx-auto">
                        {t.parties}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className={`divide-y ${darkMode ? 'divide-white/10' : 'divide-slate-200'}`}>
                {criteria.map((c, idx) => (
                  <tr
                    key={c.id}
                    className={
                      darkMode
                        ? idx % 2 === 0
                          ? 'bg-slate-950/30'
                          : 'bg-white/[0.02]'
                        : idx % 2 === 0
                        ? 'bg-white'
                        : 'bg-slate-50/50'
                    }
                  >
                    <td
                      className={`p-3 border-r sticky left-0 z-10 font-heading ${
                        darkMode
                          ? 'bg-slate-900/95 border-white/10'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black">{c.label}</span>
                        <span className="px-2 py-0.5 rounded bg-[#da291c]/10 text-[#da291c] text-[10px] font-mono-num font-black">
                          /{c.max}
                        </span>
                      </div>
                      {c.description && (
                        <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                          {c.description}
                        </p>
                      )}
                    </td>

                    {orderedTeams.map((t) => {
                      const val = currentJudge ? t.scores?.[currentJudge.id]?.[c.id] : undefined;
                      return (
                        <td
                          key={t.id}
                          className={`p-1.5 border-r ${
                            darkMode ? 'border-white/10' : 'border-slate-200'
                          }`}
                        >
                          <input
                            type="number"
                            step="0.5"
                            min={0}
                            max={c.max}
                            disabled={isLocked}
                            value={val !== undefined ? val : ''}
                            onChange={(e) =>
                              currentJudge &&
                              onUpdateScore(t.id, currentJudge.id, c.id, e.target.value)
                            }
                            placeholder="—"
                            className={`w-full py-2.5 px-1 text-center text-lg font-black font-mono-num rounded-xl border border-transparent focus:border-[#da291c] focus:outline-none transition-all ${
                              darkMode
                                ? 'bg-transparent focus:bg-slate-900 text-white'
                                : 'bg-transparent focus:bg-white focus:shadow-sm text-slate-900'
                            }`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>

              <tfoot className="bg-slate-950 text-white sticky bottom-0 z-20">
                <tr className="h-14">
                  <td className="p-3 border-r border-white/10 sticky left-0 bg-slate-950 z-30">
                    <div className="text-[11px] text-amber-400 font-black uppercase">
                      รวมคะแนน (/{maxPossibleScore})
                    </div>
                    <div className="text-[10px] text-slate-400">{currentJudge?.name}</div>
                  </td>
                  {orderedTeams.map((t) => {
                    const total = currentJudge ? getJudgeTeamTotal(t, currentJudge.id) : 0;
                    return (
                      <td
                        key={t.id}
                        className="p-2 text-center text-xl text-amber-400 font-mono-num font-black border-r border-white/5"
                      >
                        {total.toFixed(1)}
                      </td>
                    );
                  })}
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      ) : (
        /* FOCUS SINGLE-TEAM SLIDER SCORING MODE */
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0 overflow-hidden">
          {/* Team List Selector */}
          <div className="lg:col-span-4 bento-card p-3 flex flex-col overflow-hidden">
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2 pb-2">
              เลือกทีมที่กำลังประเมิน ({orderedTeams.length} ทีม)
            </div>
            <div className="flex-1 overflow-y-auto custom-scroll space-y-1.5 pr-1">
              {orderedTeams.map((t) => {
                const total = currentJudge ? getJudgeTeamTotal(t, currentJudge.id) : 0;
                const isSelected = focusTeam?.id === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setFocusTeamId(t.id)}
                    className={`w-full p-3 rounded-xl text-left flex items-center justify-between gap-2 transition-all border ${
                      isSelected
                        ? 'bg-[#da291c] text-white border-[#da291c] shadow-md'
                        : darkMode
                        ? 'bg-white/5 border-white/10 hover:bg-white/10'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono-num font-black ${
                            isSelected ? 'bg-black/30 text-white' : 'bg-slate-900 text-white'
                          }`}
                        >
                          {t.code}
                        </span>
                        <span className="text-xs font-black truncate">{t.name}</span>
                      </div>
                      <p
                        className={`text-[10px] mt-0.5 truncate ${
                          isSelected ? 'text-white/80' : 'text-slate-400'
                        }`}
                      >
                        By: {t.parties}
                      </p>
                    </div>
                    <span className="font-mono-num text-lg font-black shrink-0">
                      {total.toFixed(1)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sliders & Notes Card */}
          {focusTeam && currentJudge && (
            <div className="lg:col-span-8 bento-card p-6 flex flex-col justify-between overflow-y-auto custom-scroll">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-400/20 pb-4 mb-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-lg bg-[#da291c] text-white font-mono-num text-xs font-black">
                        {focusTeam.code}
                      </span>
                      <span className="text-xs font-bold text-slate-400 uppercase">
                        ประเมินโดย: {currentJudge.name} ({currentJudge.role || currentJudge.code})
                      </span>
                    </div>
                    <h3 className="text-2xl font-black font-heading mt-2">{focusTeam.name}</h3>
                    <p className="text-xs font-bold text-slate-400 mt-0.5">
                      สมาชิกผู้รับผิดชอบ: {focusTeam.parties}
                    </p>
                  </div>
                  <div className="text-right bg-slate-950 text-white px-5 py-3 rounded-2xl">
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      คะแนนรวม (/{maxPossibleScore})
                    </div>
                    <div className="text-4xl font-black font-mono-num text-amber-400">
                      {getJudgeTeamTotal(focusTeam, currentJudge.id).toFixed(1)}
                    </div>
                  </div>
                </div>

                {/* Criteria Sliders */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {criteria.map((c) => {
                    const scoreVal = focusTeam.scores?.[currentJudge.id]?.[c.id] ?? 0;
                    return (
                      <div
                        key={c.id}
                        className={`p-4 rounded-2xl border ${
                          darkMode
                            ? 'bg-white/5 border-white/10'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <span className="text-sm font-black font-heading">{c.label}</span>
                            {c.description && (
                              <p className="text-[10px] text-slate-400">{c.description}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              step="0.5"
                              min={0}
                              max={c.max}
                              disabled={isLocked}
                              value={
                                focusTeam.scores?.[currentJudge.id]?.[c.id] !== undefined
                                  ? focusTeam.scores[currentJudge.id][c.id]
                                  : ''
                              }
                              onChange={(e) =>
                                onUpdateScore(focusTeam.id, currentJudge.id, c.id, e.target.value)
                              }
                              placeholder="0"
                              className={`w-16 py-1 px-2 text-right font-mono-num text-lg font-black rounded-lg border focus:border-[#da291c] focus:outline-none ${
                                darkMode
                                  ? 'bg-slate-900 border-white/15 text-white'
                                  : 'bg-white border-slate-300 text-slate-900'
                              }`}
                            />
                            <span className="text-xs font-mono-num font-bold text-slate-400">
                              / {c.max}
                            </span>
                          </div>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={c.max}
                          step={0.5}
                          disabled={isLocked}
                          value={scoreVal}
                          onChange={(e) =>
                            onUpdateScore(focusTeam.id, currentJudge.id, c.id, e.target.value)
                          }
                          className="w-full accent-[#da291c] cursor-pointer"
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Judge Feedback Note */}
                <div className="mt-5">
                  <label className="text-xs font-bold text-slate-400 uppercase block mb-1.5">
                    บันทึกข้อเสนอแนะจาก {currentJudge.name}
                  </label>
                  <textarea
                    rows={2}
                    disabled={isLocked}
                    value={focusTeam.notes?.[currentJudge.id] || ''}
                    onChange={(e) => onUpdateNote(focusTeam.id, currentJudge.id, e.target.value)}
                    placeholder="จุดเด่น ข้อสังเกต หรือข้อเสนอแนะเพื่อการพัฒนาต่อยอด..."
                    className={`w-full p-3 rounded-xl border text-xs font-medium focus:border-[#da291c] focus:outline-none ${
                      darkMode
                        ? 'bg-white/5 border-white/10 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
