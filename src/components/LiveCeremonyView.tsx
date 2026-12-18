import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  ChevronLeft,
  Crown,
  Heart,
  Lock,
  Medal,
  Power,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { Criterion, LiveMode, QccTeamWithStats } from '../types/qcc';
import { SoundEffectType } from '../utils/soundEngine';
import { RadarChartSvg } from './RadarChartSvg';

interface LiveCeremonyViewProps {
  activeYear: number;
  eventSubtitle: string;
  rankedTeams: QccTeamWithStats[];
  orderedTeams: QccTeamWithStats[];
  criteria: Criterion[];
  globalBenchmark: Record<string, number>;
  popularAwardTeamId: string | null;
  liveMode: LiveMode;
  onSetLiveMode: (mode: LiveMode) => void;
  onBackToDashboard: () => void;
  onOpenStageInsight: (teamId: string) => void;
  playSfx: (type: SoundEffectType) => void;
  speak: (text: string) => void;
}

export const LiveCeremonyView: React.FC<LiveCeremonyViewProps> = ({
  activeYear,
  eventSubtitle,
  rankedTeams,
  orderedTeams,
  criteria,
  globalBenchmark,
  popularAwardTeamId,
  liveMode,
  onSetLiveMode,
  onBackToDashboard,
  onOpenStageInsight,
  playSfx,
  speak,
}) => {
  const [isOpened, setIsOpened] = useState(false);
  const [announceStep, setAnnounceStep] = useState(0); // 0: Ready, 1: 3rd, 2: 2nd, 3: 1st, 4: Full Podium
  const [isRevealing, setIsRevealing] = useState(false);
  const [loopIdx, setLoopIdx] = useState(0);
  const [loopProgress, setLoopProgress] = useState(0);

  // Showcase Break Auto-Loop
  useEffect(() => {
    if (liveMode !== 'showcase' || orderedTeams.length === 0) return;
    setLoopProgress(0);
    const tick = setInterval(() => {
      setLoopProgress((prev) => {
        if (prev >= 100) {
          setLoopIdx((idx) => (idx + 1) % orderedTeams.length);
          return 0;
        }
        return prev + 1.25; // ~8 seconds per team
      });
    }, 100);
    return () => clearInterval(tick);
  }, [liveMode, orderedTeams.length]);

  const fireConfetti = (count = 350, colors?: string[]) => {
    confetti({
      particleCount: count,
      spread: 180,
      origin: { y: 0.55 },
      colors: colors || ['#da291c', '#fbbf24', '#ffffff'],
    });
  };

  const handleActivateOpening = () => {
    setIsOpened(true);
    playSfx('bonus');
    fireConfetti(420);
    speak(
      `ยินดีต้อนรับทุกท่านเข้าสู่พิธีประกาศผลรางวัล SCG HEIM QCC Story ประจำปี ${activeYear} ขอให้ทุกทีมโชคดีครับ`
    );
  };

  const handleEpicReveal = () => {
    setIsRevealing(true);
    playSfx('drumroll');

    setTimeout(() => {
      setIsRevealing(false);
      const nextStep = announceStep + 1;
      setAnnounceStep(nextStep);

      if (liveMode === 'popular') {
        const win = rankedTeams.find((t) => t.id === popularAwardTeamId);
        playSfx('bonus');
        fireConfetti(450, ['#db2777', '#f472b6', '#fbbf24']);
        if (win) {
          speak(`รางวัลขวัญใจมหาชน Popular Choice Award ได้แก่ ทีม ${win.code} ${win.name}`);
        }
      } else if (liveMode === 'rank') {
        const top3 = rankedTeams.slice(0, 3);
        if (nextStep === 1 && top3[2]) {
          playSfx('score');
          fireConfetti(220, ['#ea580c', '#fbbf24']);
          speak(`รางวัลรองชนะเลิศอันดับ 2 ได้แก่ ทีม ${top3[2].code} ${top3[2].name}`);
        } else if (nextStep === 2 && top3[1]) {
          playSfx('leadChange');
          fireConfetti(300, ['#cbd5e1', '#38bdf8', '#ffffff']);
          speak(`รางวัลรองชนะเลิศอันดับ 1 ได้แก่ ทีม ${top3[1].code} ${top3[1].name}`);
        } else if (nextStep === 3 && top3[0]) {
          playSfx('bonus');
          fireConfetti(650, ['#fbbf24', '#da291c', '#fde047']);
          speak(
            `และรางวัลชนะเลิศ Gold Award ประจำปี ${activeYear} ได้แก่ ทีม ${top3[0].code} ${top3[0].name}`
          );
        }
      }
    }, 1900);
  };

  // =========================================================================
  // DRUMROLL SUSPENSE SCREEN (Fixed missing visual reveal state from V8.1!)
  // =========================================================================
  if (isRevealing) {
    return (
      <div className="h-screen w-full epic-gradient-dark flex flex-col items-center justify-center p-10 text-white relative overflow-hidden">
        <div className="w-28 h-28 rounded-[2rem] bg-[#da291c] flex items-center justify-center shadow-[0_0_80px_rgba(218,41,28,0.7)] animate-bounce mb-8">
          <Sparkles className="w-14 h-14 text-amber-300 animate-spin" />
        </div>
        <p className="text-amber-400 font-black text-sm lg:text-base uppercase tracking-[0.7em] animate-pulse mb-3 font-heading">
          SCG HEIM QCC STORY {activeYear}
        </p>
        <h2 className="text-4xl lg:text-6xl font-black uppercase tracking-wider font-heading text-center">
          กำลังเปิดซองประกาศผลรางวัล...
        </h2>
      </div>
    );
  }

  // =========================================================================
  // CEREMONY LOBBY MENU
  // =========================================================================
  if (!liveMode) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center p-8 bg-white text-slate-900 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(#da291c 1.2px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="text-center relative z-10 mb-12">
          <div className="w-20 h-20 bg-[#da291c]/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Award className="w-10 h-10 text-[#da291c]" />
          </div>
          <span className="px-4 py-1 rounded-full bg-slate-900 text-amber-400 text-xs font-mono-num font-black uppercase tracking-widest">
            YEAR {activeYear} • V9.0 LIVE STAGE
          </span>
          <h2 className="text-5xl lg:text-7xl font-black text-slate-950 uppercase tracking-tighter leading-none font-heading mt-4 mb-3">
            Live Ceremony
          </h2>
          <p className="text-sm lg:text-lg font-black text-[#da291c] uppercase tracking-[0.55em] opacity-85 font-heading">
            {eventSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl w-full relative z-10">
          <button
            onClick={() => {
              setIsOpened(false);
              onSetLiveMode('opening');
            }}
            className="bg-slate-950 p-8 rounded-3xl border-2 border-amber-400/30 hover:border-amber-400 group shadow-xl flex flex-col items-center transition-all hover:-translate-y-1.5"
          >
            <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mb-5 text-white group-hover:bg-amber-400 group-hover:text-slate-950 transition-all">
              <Power className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-black uppercase text-white tracking-tight font-heading">
              Grand Opening
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">พิธีเปิดงานอย่างเป็นทางการ</p>
          </button>

          <button
            onClick={() => {
              setAnnounceStep(0);
              onSetLiveMode('rank');
            }}
            className="bg-white p-8 rounded-3xl border-2 border-slate-200 hover:border-[#da291c] group shadow-xl flex flex-col items-center transition-all hover:-translate-y-1.5"
          >
            <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mb-5 text-slate-800 group-hover:bg-[#da291c] group-hover:text-white transition-all">
              <Crown className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-black uppercase text-slate-950 tracking-tight font-heading">
              The Podium (Top 3)
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">ประกาศรางวัลชนะเลิศทีละลำดับ</p>
          </button>

          <button
            onClick={() => {
              setAnnounceStep(0);
              onSetLiveMode('popular');
            }}
            className="bg-white p-8 rounded-3xl border-2 border-slate-200 hover:border-pink-600 group shadow-xl flex flex-col items-center transition-all hover:-translate-y-1.5"
          >
            <div className="w-14 h-14 bg-pink-50 rounded-2xl flex items-center justify-center mb-5 text-pink-600 group-hover:bg-pink-600 group-hover:text-white transition-all">
              <Heart className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-black uppercase text-slate-950 tracking-tight font-heading">
              Popular Award
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">ประกาศรางวัลขวัญใจมหาชน</p>
          </button>

          <button
            onClick={() => {
              setLoopIdx(0);
              onSetLiveMode('showcase');
            }}
            className="bg-slate-900 p-8 rounded-3xl border-2 border-slate-700 hover:border-amber-400 group shadow-xl flex flex-col items-center transition-all hover:-translate-y-1.5"
          >
            <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mb-5 text-white group-hover:bg-amber-400 group-hover:text-slate-950 transition-all">
              <RefreshCw className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-black uppercase text-white tracking-tight font-heading">
              Showcase Cycle
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">วนแสดงผลงานทุกทีมอัตโนมัติ</p>
          </button>
        </div>

        <button
          onClick={onBackToDashboard}
          className="text-slate-400 font-bold uppercase tracking-[0.35em] text-xs hover:text-[#da291c] transition-all font-heading relative z-10 mt-12 flex items-center gap-2"
        >
          <ChevronLeft size={15} /> กลับสู่แผงควบคุม (Dashboard)
        </button>
      </div>
    );
  }

  // =========================================================================
  // 1. GRAND OPENING MODE (Dynamic Auto Year!)
  // =========================================================================
  if (liveMode === 'opening') {
    if (!isOpened) {
      return (
        <div className="h-screen w-full epic-gradient-dark flex flex-col items-center justify-center p-12 relative overflow-hidden">
          <button
            onClick={() => onSetLiveMode(null)}
            className="absolute top-8 left-8 text-xs font-black text-white/40 hover:text-white tracking-[0.35em] uppercase"
          >
            ← BACK
          </button>
          <div className="text-center">
            <Lock className="w-16 h-16 text-amber-400 mx-auto mb-6 opacity-60 animate-pulse" />
            <h2 className="text-3xl lg:text-5xl font-black text-white uppercase tracking-[0.5em] mb-10 font-heading">
              READY FOR LAUNCH • {activeYear}
            </h2>
            <button
              onClick={handleActivateOpening}
              className="px-14 py-7 bg-white text-slate-950 rounded-full font-black uppercase shadow-[0_0_60px_rgba(255,255,255,0.35)] tracking-[0.35em] text-xl lg:text-2xl hover:scale-105 active:scale-95 transition-all font-heading"
            >
              ACTIVATE GRAND OPENING
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="h-screen w-full bg-white text-slate-900 flex flex-col items-center justify-center p-12 relative overflow-hidden">
        <button
          onClick={() => onSetLiveMode(null)}
          className="absolute top-8 left-8 text-xs font-black text-slate-400 hover:text-[#da291c] tracking-[0.35em] uppercase"
        >
          ✕ CLOSE
        </button>
        <div className="text-center relative z-10 space-y-6 animate-reveal-winner">
          <div className="flex flex-wrap items-center justify-center gap-6 mb-6">
            <div className="w-28 h-28 bg-[#da291c] rounded-[2.2rem] flex items-center justify-center shadow-2xl animate-bounce">
              <Award className="w-14 h-14 text-white" />
            </div>
            <div className="hidden sm:block w-1.5 h-28 bg-slate-200 rounded-full" />
            <div className="text-center sm:text-left">
              <p className="text-[#da291c] font-black text-xl lg:text-2xl uppercase tracking-[0.4em] mb-2">
                SCG HEIM
              </p>
              <h1 className="text-6xl lg:text-8xl font-black text-slate-950 uppercase tracking-tighter leading-none font-heading">
                QCC STORY
              </h1>
            </div>
          </div>
          <h3 className="text-3xl lg:text-5xl font-black text-slate-950 uppercase tracking-[0.6em] font-heading">
            YEAR {activeYear}
          </h3>
          <div className="w-full h-1 bg-gradient-to-r from-transparent via-[#da291c] to-transparent max-w-2xl mx-auto opacity-40" />
          <p className="text-lg lg:text-xl font-black text-slate-400 uppercase tracking-[0.55em] font-heading">
            {eventSubtitle} • V9.0
          </p>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. SHOWCASE BREAK AUTO-CYCLE MODE
  // =========================================================================
  if (liveMode === 'showcase') {
    const team = orderedTeams[loopIdx] || orderedTeams[0];
    if (!team) return null;

    return (
      <div className="h-screen w-full epic-gradient-dark text-white flex flex-col items-center justify-center p-10 lg:p-16 relative overflow-hidden">
        <button
          onClick={() => onSetLiveMode(null)}
          className="absolute top-8 left-8 text-xs font-black text-white/40 hover:text-white tracking-[0.35em] uppercase z-20"
        >
          ✕ QUIT SHOWCASE
        </button>

        <div
          key={team.id}
          className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 items-center gap-12 relative z-10 animate-reveal-winner"
        >
          <div className="lg:col-span-7 space-y-8">
            <div className="border-l-8 border-amber-400 pl-8">
              <p className="text-amber-400 font-bold uppercase tracking-[0.4em] mb-2 text-sm lg:text-base font-heading">
                SHOWCASING PROJECT ({loopIdx + 1}/{orderedTeams.length}) • YEAR {activeYear}
              </p>
              <h2 className="text-4xl lg:text-6xl font-black uppercase leading-tight tracking-tight gold-glow font-heading">
                {team.name}
              </h2>
              <p className="text-white/50 font-mono-num text-lg lg:text-xl uppercase tracking-widest mt-3">
                CODE: {team.code} | TEAM: {team.parties}
              </p>
            </div>

            {/* Dynamic Judges Strip */}
            <div
              className="grid gap-3"
              style={{
                gridTemplateColumns: `repeat(${Math.min(
                  5,
                  Math.max(2, team.stats.judgeTotals.length)
                )}, minmax(0, 1fr))`,
              }}
            >
              {team.stats.judgeTotals.map((jt) => (
                <div
                  key={jt.judge.id}
                  className="bg-white/5 p-4 rounded-3xl border border-white/10 flex flex-col items-center backdrop-blur-xl"
                >
                  <p className="text-[10px] font-bold text-white/50 uppercase truncate max-w-full">
                    {jt.judge.name}
                  </p>
                  <p className="text-3xl font-black text-amber-400 font-mono-num tracking-tighter mt-1">
                    {jt.scoredCount > 0 ? jt.total.toFixed(1) : '—'}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-6">
              <div className="w-20 h-20 bg-amber-400/20 rounded-3xl flex items-center justify-center border border-amber-400/40">
                <Award className="text-amber-400 w-10 h-10" />
              </div>
              <div>
                <p className="text-xs font-black text-white/50 uppercase tracking-widest font-heading">
                  Final Evaluation Average
                </p>
                <p className="text-7xl lg:text-8xl font-black leading-none font-mono-num gold-glow tracking-tighter">
                  {team.stats.avg.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white/5 p-8 rounded-[3rem] border border-white/10 backdrop-blur-xl flex flex-col items-center">
            <p className="text-[10px] font-black uppercase text-white/50 tracking-[0.4em] mb-4 font-heading">
              Score Balance Matrix
            </p>
            <div className="w-full max-w-[340px]">
              <RadarChartSvg
                criteria={criteria}
                primaryValues={team.stats.criteriaAvg}
                primaryLabel={team.code}
                primaryColor="#f59e0b"
                benchmarkValues={globalBenchmark}
                darkSurface={true}
              />
            </div>
          </div>
        </div>

        {/* Bottom Progress Bar */}
        <div className="absolute bottom-0 left-0 w-full h-2 bg-white/10">
          <div
            className="h-full bg-amber-400 transition-all duration-100"
            style={{ width: `${loopProgress}%` }}
          />
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. POPULAR CHOICE AWARD REVEAL
  // =========================================================================
  if (liveMode === 'popular') {
    const win = rankedTeams.find((t) => t.id === popularAwardTeamId);
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center p-8 relative overflow-hidden bg-white text-slate-900">
        <button
          onClick={() => onSetLiveMode(null)}
          className="absolute top-8 left-8 text-xs font-black text-slate-400 hover:text-[#da291c] uppercase tracking-widest"
        >
          ← BACK
        </button>

        {announceStep === 0 ? (
          <div className="text-center space-y-6">
            <Heart className="w-20 h-20 text-pink-600 mx-auto animate-pulse" />
            <p className="text-sm font-black uppercase tracking-[0.5em] text-slate-400">
              POPULAR CHOICE AWARD • YEAR {activeYear}
            </p>
            <button
              onClick={handleEpicReveal}
              className="px-16 py-7 bg-pink-600 text-white rounded-full font-black uppercase shadow-2xl tracking-[0.4em] text-2xl lg:text-3xl hover:scale-105 transition-transform font-heading"
            >
              OPEN POPULAR WINNER
            </button>
          </div>
        ) : (
          <div className="bg-pink-600 text-white rounded-[4rem] p-12 lg:p-16 text-center shadow-2xl border-[14px] border-pink-100 animate-reveal-winner max-w-4xl w-full">
            <Heart className="w-24 h-24 mx-auto mb-6 fill-white drop-shadow-lg animate-bounce" />
            <p className="text-sm lg:text-base font-bold uppercase tracking-[0.6em] mb-4 opacity-90 font-heading">
              POPULAR CHOICE AWARD • {activeYear}
            </p>
            <h2 className="text-4xl lg:text-6xl font-black uppercase tracking-tight leading-tight mb-4 font-heading">
              {win ? `[${win.code}] ${win.name}` : 'ยังไม่ได้เลือกทีม Popular Award'}
            </h2>
            <p className="text-xl font-bold text-white/85 mb-8 font-heading">
              {win ? `By Team: ${win.parties}` : 'สามารถเลือกทีมได้ในหน้าวิเคราะห์ผลรายกลุ่ม'}
            </p>
            {win && (
              <button
                onClick={() => onOpenStageInsight(win.id)}
                className="px-10 py-4 bg-white text-pink-600 rounded-full font-black uppercase tracking-widest text-sm hover:scale-105 transition-all shadow-lg"
              >
                ดูกราฟวิเคราะห์เชิงลึก (Deep Analysis)
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 4. THE PODIUM (RANK 3 -> RANK 2 -> RANK 1 -> FULL 3D PODIUM)
  // =========================================================================
  const top3 = rankedTeams.slice(0, 3);

  if (announceStep === 4) {
    const podiumCols = [
      {
        rankIdx: 1,
        label: 'รองชนะเลิศอันดับ 1 (Silver)',
        height: 'h-36 lg:h-44',
        color: 'bg-gradient-to-t from-slate-500 to-slate-300 text-slate-900',
        rankNum: '2',
      },
      {
        rankIdx: 0,
        label: 'รางวัลชนะเลิศ (Gold Champion)',
        height: 'h-48 lg:h-60',
        color: 'bg-gradient-to-t from-amber-600 via-amber-400 to-yellow-200 text-slate-950',
        rankNum: '1',
      },
      {
        rankIdx: 2,
        label: 'รองชนะเลิศอันดับ 2 (Bronze)',
        height: 'h-28 lg:h-36',
        color: 'bg-gradient-to-t from-amber-950 to-orange-700 text-white',
        rankNum: '3',
      },
    ];

    return (
      <div className="h-screen w-full flex flex-col justify-between items-center relative bg-slate-950 overflow-hidden backdrop-spotlight text-white pt-10 px-6">
        <button
          onClick={() => onSetLiveMode(null)}
          className="absolute top-6 left-8 z-50 text-xs font-bold text-white/40 hover:text-white tracking-[0.35em] uppercase"
        >
          ← FINISH CEREMONY
        </button>

        <div className="text-center z-10">
          <p className="text-amber-400 font-black text-sm lg:text-base uppercase tracking-[0.65em] mb-2 animate-pulse font-heading">
            SCG HEIM QCC STORY {activeYear} • V9.0
          </p>
          <h2 className="text-4xl lg:text-6xl font-black text-white uppercase tracking-tight gold-glow font-heading">
            PODIUM OF EXCELLENCE
          </h2>
        </div>

        <div className="w-full max-w-6xl grid grid-cols-3 items-end gap-4 lg:gap-10 relative z-20">
          {podiumCols.map((p) => {
            const t = top3[p.rankIdx];
            const isGold = p.rankIdx === 0;
            return (
              <div key={p.rankNum} className="flex flex-col items-center">
                {t && (
                  <div
                    onClick={() => onOpenStageInsight(t.id)}
                    className={`cursor-pointer bg-white text-slate-900 rounded-[2rem] p-5 lg:p-6 text-center shadow-2xl w-full mb-5 animate-reveal-winner relative border-4 transition-transform hover:scale-[1.03] ${
                      isGold ? 'border-amber-400 scale-105 z-30' : 'border-white/20 opacity-95'
                    }`}
                  >
                    {isGold && (
                      <Crown className="w-12 h-12 text-amber-400 fill-amber-400 absolute -top-11 left-1/2 -translate-x-1/2 animate-float-crown drop-shadow-[0_0_15px_rgba(251,191,36,0.9)]" />
                    )}
                    <p
                      className={`text-[10px] font-black uppercase tracking-widest mb-1.5 ${
                        isGold ? 'text-amber-600' : 'text-slate-400'
                      }`}
                    >
                      {p.label}
                    </p>
                    <span className="px-2.5 py-0.5 rounded bg-slate-900 text-white font-mono-num text-xs font-black">
                      {t.code}
                    </span>
                    <h4 className="text-base lg:text-xl font-black line-clamp-2 leading-snug text-slate-900 font-heading mt-2">
                      {t.name}
                    </h4>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-1 truncate">
                      TEAM: {t.parties}
                    </p>
                    <div className="text-3xl lg:text-4xl font-black text-slate-950 font-mono-num tracking-tighter mt-3">
                      {t.stats.avg.toFixed(2)}
                    </div>
                  </div>
                )}

                <div
                  className={`${p.height} w-full ${p.color} rounded-t-[2.5rem] flex flex-col items-center justify-start pt-5 shadow-2xl border-t-4 border-white/50`}
                >
                  <span className="text-5xl lg:text-7xl font-black font-mono-num leading-none">
                    {p.rankNum}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const stepConfigs = [
    {
      idx: 2,
      label: 'รางวัลรองชนะเลิศอันดับ 2 (2nd Runner-Up)',
      borderClass: 'bronze-border',
      colorClass: 'text-orange-400',
      icon: <Award className="w-12 h-12 text-orange-500" />,
    },
    {
      idx: 1,
      label: 'รางวัลรองชนะเลิศอันดับ 1 (1st Runner-Up)',
      borderClass: 'silver-border',
      colorClass: 'text-slate-300',
      icon: <Medal className="w-12 h-12 text-slate-400" />,
    },
    {
      idx: 0,
      label: 'รางวัลชนะเลิศ (GOLD CHAMPION)',
      borderClass: 'gold-border',
      colorClass: 'text-amber-400',
      icon: <Crown className="w-12 h-12 text-amber-400 fill-amber-400 animate-bounce" />,
    },
  ];

  const activeCfg = stepConfigs[announceStep - 1];
  const currentWinner = activeCfg ? top3[activeCfg.idx] : null;

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center p-8 relative overflow-hidden bg-white text-slate-900">
      <button
        onClick={() => onSetLiveMode(null)}
        className="absolute top-8 left-8 text-xs font-black text-slate-400 hover:text-[#da291c] tracking-widest uppercase"
      >
        ← BACK
      </button>

      {announceStep === 0 || !currentWinner ? (
        <div className="text-center space-y-8">
          <p className="text-sm font-black text-[#da291c] uppercase tracking-[0.5em]">
            SCG HEIM QCC STORY {activeYear}
          </p>
          <h3 className="text-4xl lg:text-5xl font-black text-slate-900 uppercase tracking-wider font-heading">
            The Podium is Ready
          </h3>
          <button
            onClick={handleEpicReveal}
            className="px-16 py-7 bg-slate-950 text-white rounded-full font-black uppercase shadow-2xl tracking-[0.35em] text-xl lg:text-2xl font-heading hover:scale-105 active:scale-95 transition-transform"
          >
            ประกาศรางวัลรองชนะเลิศอันดับ 2
          </button>
        </div>
      ) : (
        <div className="animate-reveal-winner flex flex-col items-center w-full max-w-4xl">
          <div className="w-24 h-24 rounded-3xl bg-slate-100 border-4 border-white shadow-xl flex items-center justify-center mb-5">
            {activeCfg.icon}
          </div>

          <div
            className={`w-full bg-slate-950 text-white rounded-[3.5rem] p-10 lg:p-12 text-center shadow-2xl relative ${activeCfg.borderClass}`}
          >
            <p
              className={`text-xs lg:text-sm font-black uppercase mb-4 ${activeCfg.colorClass} tracking-[0.45em] font-heading`}
            >
              {activeCfg.label} • YEAR {activeYear}
            </p>
            <span className="px-4 py-1 rounded-xl bg-white/10 text-amber-300 font-mono-num text-base font-black">
              TEAM {currentWinner.code}
            </span>
            <h4 className="text-3xl lg:text-5xl font-black uppercase leading-tight mt-4 mb-3 tracking-tight font-heading">
              {currentWinner.name}
            </h4>
            <p className="text-base lg:text-xl font-bold text-slate-400 uppercase tracking-widest mb-6">
              By: {currentWinner.parties}
            </p>

            <div className="flex items-center justify-center gap-6">
              <div className="h-px bg-white/15 flex-1" />
              <div
                className={`text-7xl lg:text-8xl font-black font-mono-num tracking-tighter ${activeCfg.colorClass} gold-glow leading-none`}
              >
                {currentWinner.stats.avg.toFixed(2)}
              </div>
              <div className="h-px bg-white/15 flex-1" />
            </div>

            <div className="mt-6">
              <button
                onClick={() => onOpenStageInsight(currentWinner.id)}
                className="px-8 py-3 bg-white/10 rounded-full font-black uppercase text-xs tracking-widest text-white border border-white/15 hover:bg-white hover:text-slate-950 transition-all"
              >
                ดูข้อมูลวิเคราะห์ (Insight Data)
              </button>
            </div>
          </div>

          <div className="mt-8">
            {announceStep < 3 ? (
              <button
                onClick={handleEpicReveal}
                className="px-12 py-5 bg-slate-900 text-white rounded-full font-black uppercase tracking-widest text-sm lg:text-base font-heading hover:bg-[#da291c] transition-all shadow-xl"
              >
                {announceStep === 1
                  ? 'ประกาศลำดับถัดไป: รองชนะเลิศอันดับ 1 →'
                  : 'ประกาศรางวัลสูงสุด: ชนะเลิศ GOLD AWARD →'}
              </button>
            ) : (
              <button
                onClick={() => setAnnounceStep(4)}
                className="px-14 py-6 bg-amber-500 text-slate-950 rounded-full font-black uppercase shadow-2xl tracking-[0.3em] text-lg lg:text-xl animate-pulse font-heading"
              >
                แสดงโพเดียมรวมผู้ชนะทั้ง 3 อันดับ (FINAL PODIUM)
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
