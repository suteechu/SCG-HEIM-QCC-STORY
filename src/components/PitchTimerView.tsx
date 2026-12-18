import React, { useEffect, useState } from 'react';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { QccTeamWithStats } from '../types/qcc';
import { playArenaSound, SoundEffectType } from '../utils/soundEngine';

interface PitchTimerViewProps {
  orderedTeams: QccTeamWithStats[];
  isMuted: boolean;
  darkMode: boolean;
}

const TIMER_PRESETS = [
  { label: 'นำเสนอ 15 นาที', sec: 900 },
  { label: 'นำเสนอ 12 นาที', sec: 720 },
  { label: 'นำเสนอ 10 นาที', sec: 600 },
  { label: 'ถาม-ตอบ 5 นาที', sec: 300 },
  { label: 'สรุป 3 นาที', sec: 180 },
  { label: 'ทดสอบ 1 นาที', sec: 60 },
];

export const PitchTimerView: React.FC<PitchTimerViewProps> = ({
  orderedTeams,
  isMuted,
  darkMode,
}) => {
  const [teamIdx, setTeamIdx] = useState(0);
  const [duration, setDuration] = useState(900);
  const [timeLeft, setTimeLeft] = useState(900);
  const [running, setRunning] = useState(false);
  const [editing, setEditing] = useState(false);
  const [customInput, setCustomInput] = useState('15:00');
  const [stageNotice, setStageNotice] = useState<string | null>(null);

  const currentTeam = orderedTeams[teamIdx] || orderedTeams[0];

  const triggerSfx = (type: SoundEffectType) => {
    playArenaSound(type, !isMuted);
  };

  useEffect(() => {
    if (!running) return;
    if (timeLeft <= 0) {
      setRunning(false);
      triggerSfx('buzzer');
      setStageNotice('หมดเวลานำเสนอ!');
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === 181 && duration >= 360) {
          triggerSfx('bell');
          setStageNotice('🔔 เตือนครั้งที่ 1: เหลือเวลา 3 นาที');
        } else if (prev === 61 && duration >= 120) {
          triggerSfx('bell');
          setTimeout(() => triggerSfx('bell'), 280);
          setStageNotice('🔔🔔 เตือนครั้งที่ 2: เหลือเวลา 1 นาทีสุดท้าย!');
        } else if (prev <= 11 && prev > 1) {
          triggerSfx('click');
        }
        return Math.max(0, prev - 1);
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, timeLeft, duration, isMuted]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const applyPreset = (sec: number) => {
    setRunning(false);
    setDuration(sec);
    setTimeLeft(sec);
    setStageNotice(null);
    triggerSfx('click');
  };

  const submitCustomTime = (e: React.FormEvent) => {
    e.preventDefault();
    const parts = customInput.trim().split(':');
    const total =
      parts.length === 2
        ? (parseInt(parts[0], 10) || 0) * 60 + (parseInt(parts[1], 10) || 0)
        : (parseInt(parts[0], 10) || 0) * 60;
    if (total > 0 && total <= 5999) {
      setDuration(total);
      setTimeLeft(total);
      setStageNotice(null);
    }
    setEditing(false);
  };

  const pct = Math.min(100, Math.max(0, (timeLeft / Math.max(1, duration)) * 100));

  return (
    <div className="p-5 lg:p-8 h-full flex flex-col gap-5 overflow-y-auto custom-scroll">
      {/* Presenting Team Banner */}
      <div className="bento-card p-5 flex flex-wrap items-center justify-between gap-4 border-l-8 border-l-[#da291c] shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          <span className="px-4 py-2 rounded-2xl bg-slate-950 text-white font-mono-num text-xl font-black shrink-0">
            {currentTeam?.code || '--'}
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-widest text-[#da291c]">
              กำลังนำเสนอบนเวที (ลำดับที่ {teamIdx + 1} จาก {orderedTeams.length})
            </p>
            <h3 className="text-xl lg:text-2xl font-black font-heading truncate">
              {currentTeam?.name || 'เลือกทีมนำเสนอ'}
            </h3>
            <p className="text-xs font-bold text-slate-400">
              ผู้นำเสนอ: {currentTeam?.parties || '-'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setTeamIdx((i) => Math.max(0, i - 1))}
            disabled={teamIdx === 0}
            className="p-2.5 rounded-xl border border-slate-400/25 hover:bg-[#da291c] hover:text-white disabled:opacity-30 transition-all"
          >
            <ChevronLeft size={18} />
          </button>
          <select
            value={teamIdx}
            onChange={(e) => setTeamIdx(Number(e.target.value))}
            className={`px-3 py-2 rounded-xl text-xs font-bold border focus:outline-none ${
              darkMode
                ? 'bg-slate-900 border-white/15 text-white'
                : 'bg-slate-50 border-slate-200 text-slate-800'
            }`}
          >
            {orderedTeams.map((t, i) => (
              <option key={t.id} value={i}>
                #{i + 1} [{t.code}] {t.name}
              </option>
            ))}
          </select>
          <button
            onClick={() => setTeamIdx((i) => Math.min(orderedTeams.length - 1, i + 1))}
            disabled={teamIdx >= orderedTeams.length - 1}
            className="p-2.5 rounded-xl border border-slate-400/25 hover:bg-[#da291c] hover:text-white disabled:opacity-30 transition-all"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Giant Stage Clock Card */}
      <div className="flex-1 bento-card !bg-slate-950 text-white p-6 lg:p-10 flex flex-col items-center justify-between relative overflow-hidden shadow-2xl min-h-[380px]">
        {/* Top Progress Bar */}
        <div className="absolute top-0 left-0 right-0 h-2.5 bg-white/10">
          <div
            className="h-full transition-all duration-700"
            style={{
              width: `${pct}%`,
              background:
                timeLeft <= 60
                  ? '#ef4444'
                  : timeLeft <= 180
                  ? '#f59e0b'
                  : 'linear-gradient(90deg, #da291c, #f59e0b, #10b981)',
            }}
          />
        </div>

        {/* Stage Notice */}
        <div className="h-8 flex items-center justify-center">
          {stageNotice ? (
            <span className="px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-black tracking-wider animate-pulse">
              {stageNotice}
            </span>
          ) : (
            <span className="text-[11px] font-bold uppercase tracking-[0.35em] text-slate-400">
              {running ? '● PRESENTATION LIVE' : 'คลิกที่ตัวเลขเวลาเพื่อกำหนดเวลาเอง (MM:SS)'}
            </span>
          )}
        </div>

        {/* Digital Clock */}
        <div className="my-auto py-4 flex flex-col items-center">
          {editing ? (
            <form onSubmit={submitCustomTime} className="flex flex-col items-center">
              <input
                autoFocus
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                onBlur={submitCustomTime}
                className="font-mono-num text-7xl lg:text-8xl font-black text-center w-80 bg-white/10 border-2 border-[#da291c] rounded-2xl py-2 text-white focus:outline-none"
              />
              <span className="text-xs text-slate-400 mt-2">รูปแบบ MM:SS แล้วกด Enter</span>
            </form>
          ) : (
            <div
              onClick={() => {
                if (!running) {
                  setCustomInput(formatTime(timeLeft));
                  setEditing(true);
                }
              }}
              style={{ fontSize: 'clamp(5rem, 15vw, 13rem)', lineHeight: 0.95 }}
              className={`font-mono-num font-black tracking-tighter select-none transition-all ${
                !running ? 'cursor-pointer hover:scale-[1.02]' : ''
              } ${
                timeLeft <= 60
                  ? 'text-red-500 animate-pulse drop-shadow-[0_0_45px_rgba(239,68,68,0.75)]'
                  : timeLeft <= 180
                  ? 'text-amber-400 drop-shadow-[0_0_35px_rgba(245,158,11,0.5)]'
                  : 'text-white drop-shadow-[0_0_35px_rgba(218,41,28,0.35)]'
              }`}
            >
              {formatTime(timeLeft)}
            </div>
          )}

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            <button
              onClick={() => {
                setRunning((r) => !r);
                triggerSfx('click');
              }}
              className={`px-12 py-4 rounded-2xl font-heading font-black text-lg uppercase tracking-wider flex items-center gap-3 shadow-xl transition-all active:scale-95 ${
                running ? 'bg-slate-800 text-white border border-white/15' : 'bg-[#da291c] text-white'
              }`}
            >
              {running ? <Pause size={22} /> : <Play size={22} />}
              {running ? 'หยุดเวลาชั่วคราว' : 'เริ่มจับเวลานำเสนอ'}
            </button>

            <button
              onClick={() => {
                setRunning(false);
                setTimeLeft(duration);
                setStageNotice(null);
                triggerSfx('click');
              }}
              className="p-4 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-all"
              title="รีเซ็ตเวลา"
            >
              <RotateCcw size={20} />
            </button>
          </div>

          {/* Time Presets */}
          <div className="flex flex-wrap justify-center gap-2 mt-5">
            {TIMER_PRESETS.map((p) => (
              <button
                key={p.sec}
                onClick={() => applyPreset(p.sec)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  duration === p.sec
                    ? 'bg-[#da291c] text-white'
                    : 'bg-white/5 text-slate-300 hover:bg-white/15'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stage Bell & Sound Effects Strip */}
        <div className="w-full pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
            <Volume2 size={14} className="text-[#da291c]" /> เสียงสัญญาณเวทีนำเสนอ (Stage Soundboard)
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => triggerSfx('bell')}
              className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500 hover:text-slate-950 text-amber-300 text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <Bell size={14} /> กระดิ่งเตือน (1 ครั้ง)
            </button>
            <button
              onClick={() => {
                triggerSfx('bell');
                setTimeout(() => triggerSfx('bell'), 260);
              }}
              className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500 hover:text-slate-950 text-amber-300 text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <Bell size={14} /> กระดิ่งเตือน (2 ครั้ง)
            </button>
            <button
              onClick={() => triggerSfx('cheer')}
              className="px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 hover:text-white text-emerald-300 text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <Sparkles size={14} /> เสียงปรบมือต้อนรับ
            </button>
            <button
              onClick={() => triggerSfx('buzzer')}
              className="px-3.5 py-2 rounded-xl bg-red-500/20 hover:bg-red-600 hover:text-white text-red-300 text-xs font-bold transition-all"
            >
              🚨 กริ่งหมดเวลา
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
