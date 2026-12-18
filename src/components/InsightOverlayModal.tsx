import React from 'react';
import { Sparkles, X } from 'lucide-react';
import { Criterion, QccTeamWithStats } from '../types/qcc';
import { generateSmartSummary } from '../utils/qccAnalytics';
import { RadarChartSvg } from './RadarChartSvg';

interface InsightOverlayModalProps {
  team: QccTeamWithStats | null;
  activeYear: number;
  criteria: Criterion[];
  maxPossibleScore: number;
  globalBenchmark: Record<string, number>;
  onClose: () => void;
}

export const InsightOverlayModal: React.FC<InsightOverlayModalProps> = ({
  team,
  activeYear,
  criteria,
  maxPossibleScore,
  globalBenchmark,
  onClose,
}) => {
  if (!team) return null;
  const summary = generateSmartSummary(team.stats, criteria, maxPossibleScore);

  return (
    <div
      className="fixed inset-0 z-[120] epic-gradient-dark flex items-center justify-center p-6 lg:p-12 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl flex flex-col gap-8 text-white relative animate-reveal-winner"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-0 right-0 p-3 rounded-2xl bg-white/10 hover:bg-[#da291c] transition-colors"
          title="ปิดหน้าต่าง"
        >
          <X size={22} />
        </button>

        {/* Title Header */}
        <div className="border-l-8 border-amber-400 pl-6">
          <p className="text-amber-400 font-black uppercase tracking-[0.45em] text-xs lg:text-sm font-heading">
            SCG HEIM QCC STORY {activeYear} • V9.0 DEEP INSIGHT
          </p>
          <h2 className="text-3xl lg:text-5xl font-black uppercase leading-tight tracking-tight gold-glow font-heading mt-2">
            [{team.code}] {team.name}
          </h2>
          <p className="text-sm lg:text-base font-bold text-white/60 uppercase tracking-widest mt-1">
            Responsible Team: {team.parties} {team.department ? `• ${team.department}` : ''}
          </p>
        </div>

        {/* 2-Column Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Radar Panel */}
          <div className="lg:col-span-7 bg-white/5 p-8 rounded-[2.5rem] border border-white/10 backdrop-blur-2xl flex flex-col items-center justify-center min-h-[380px]">
            <h5 className="text-xs font-black uppercase text-white/50 mb-4 font-heading tracking-[0.35em]">
              Unified Performance Radar (vs Global Benchmark)
            </h5>
            <div className="w-full max-w-[370px]">
              <RadarChartSvg
                criteria={criteria}
                primaryValues={team.stats.criteriaAvg}
                primaryLabel={`${team.code} SCORE`}
                primaryColor="#f59e0b"
                benchmarkValues={globalBenchmark}
                darkSurface={true}
              />
            </div>
          </div>

          {/* Consolidated Score & Judges Panel */}
          <div className="lg:col-span-5 bg-white text-slate-900 rounded-[2.5rem] p-8 shadow-2xl flex flex-col justify-between">
            <div className="text-center">
              <p className="text-[11px] font-black text-[#da291c] uppercase tracking-[0.4em] font-heading">
                Consolidated Success Index
              </p>
              <p className="text-7xl lg:text-8xl font-black font-mono-num tracking-tighter leading-none my-4 text-slate-950">
                {team.stats.avg.toFixed(2)}
              </p>

              {/* Dynamic Multi-Judge Pills */}
              <div
                className="grid gap-2 my-4"
                style={{
                  gridTemplateColumns: `repeat(${Math.min(
                    4,
                    Math.max(2, team.stats.judgeTotals.length)
                  )}, minmax(0, 1fr))`,
                }}
              >
                {team.stats.judgeTotals.map((jt) => (
                  <div key={jt.judge.id} className="bg-slate-950 p-2.5 rounded-xl text-center">
                    <p className="text-[8px] font-bold text-slate-400 uppercase truncate">
                      {jt.judge.name}
                    </p>
                    <p className="text-sm font-black text-amber-400 font-mono-num mt-0.5">
                      {jt.scoredCount > 0 ? jt.total.toFixed(1) : '—'}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-left my-3">
              <p className="text-[10px] font-black text-[#da291c] uppercase mb-1.5 font-heading tracking-widest flex items-center gap-1.5">
                <Sparkles size={13} /> Smart Analysis Summary
              </p>
              <p className="text-xs font-bold leading-relaxed text-slate-700">{summary.text}</p>
            </div>

            <button
              onClick={onClose}
              className="w-full py-4 bg-slate-950 text-white rounded-full text-xs font-black uppercase tracking-[0.25em] hover:bg-[#da291c] transition-all font-heading shadow-lg"
            >
              ปิดหน้าต่างวิเคราะห์ (Close)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
