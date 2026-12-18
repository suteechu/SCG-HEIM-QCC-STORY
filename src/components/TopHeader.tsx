import React, { useEffect, useState } from 'react';
import {
  Maximize,
  Mic,
  MicOff,
  Moon,
  Sun,
  UserPlus,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppTab } from '../types/qcc';

interface TopHeaderProps {
  activeYear: number;
  autoYear: boolean;
  eventSubtitle: string;
  isMuted: boolean;
  onToggleMute: () => void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onQuickNavigateManage: () => void;
  activeTab: AppTab;
}

const TAB_TITLES: Record<AppTab, string> = {
  dashboard: 'Executive Audit Command Center',
  scoring: 'Multi-Auditor Evaluation Matrix',
  timer: 'Live QCC Presentation Timer & Stage Bell',
  analytics: 'Radar Balance & Gap Diagnostic Analytics',
  manage: 'Year, Team Roster & Judge Committee Configuration',
  report: 'Official Audit Summary Document (V9.0)',
  live: 'Live Award Ceremony Stage',
};

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeYear,
  autoYear,
  eventSubtitle,
  isMuted,
  onToggleMute,
  voiceEnabled,
  onToggleVoice,
  darkMode,
  onToggleDarkMode,
  onQuickNavigateManage,
  activeTab,
}) => {
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString('th-TH', { hour12: false })
  );

  useEffect(() => {
    const t = setInterval(() => {
      setClock(new Date().toLocaleTimeString('th-TH', { hour12: false }));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  return (
    <header
      className={`h-16 flex items-center justify-between px-6 border-b shrink-0 z-30 no-print transition-colors ${
        darkMode
          ? 'bg-slate-950/85 border-white/10 text-slate-100'
          : 'bg-white border-slate-200 text-slate-900'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-lg animate-pulse shrink-0" />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-black uppercase tracking-widest font-heading truncate">
              SCG HEIM QCC STORY {activeYear}
            </h2>
            <span className="hidden md:inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#da291c]/10 text-[#da291c] whitespace-nowrap shrink-0">
              V9.0 {autoYear ? '• AUTO YEAR' : ''}
            </span>
          </div>
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider truncate">
            {TAB_TITLES[activeTab]} • {eventSubtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          onClick={onQuickNavigateManage}
          className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all whitespace-nowrap shrink-0 ${
            darkMode
              ? 'bg-white/5 border-white/10 hover:border-red-500/40 text-slate-200'
              : 'bg-slate-50 border-slate-200 hover:border-red-400 text-slate-700'
          }`}
          title="แก้ไขรายชื่อทีม / เพิ่มกรรมการ / ตั้งค่าปี"
        >
          <UserPlus size={14} className="text-[#da291c]" />
          <span>จัดการทีม & กรรมการ</span>
        </button>

        <button
          onClick={onToggleVoice}
          className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all ${
            voiceEnabled && !isMuted
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
              : darkMode
              ? 'bg-white/5 border-white/10 text-slate-400'
              : 'bg-slate-50 border-slate-200 text-slate-400'
          }`}
          title="เปิด/ปิด เสียงผู้บรรยายประกาศรางวัล (TTS Voice)"
        >
          {voiceEnabled && !isMuted ? <Mic size={16} /> : <MicOff size={16} />}
        </button>

        <button
          onClick={onToggleMute}
          className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all ${
            isMuted
              ? 'bg-red-500/10 border-red-500/30 text-red-500'
              : darkMode
              ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
          }`}
          title="เปิด/ปิด เสียงเอฟเฟกต์ทั้งหมด"
        >
          {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>

        <button
          onClick={onToggleDarkMode}
          className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all ${
            darkMode
              ? 'bg-white/5 border-white/10 text-amber-400 hover:bg-white/10'
              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
          }`}
          title="สลับโหมดสว่าง / โหมดมืด"
        >
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <div className="hidden md:block text-base font-bold font-mono-num px-2">{clock}</div>

        <button
          onClick={toggleFullscreen}
          className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all ${
            darkMode
              ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
          }`}
          title="ขยายเต็มหน้าจอ (Fullscreen)"
        >
          <Maximize size={16} />
        </button>
      </div>
    </header>
  );
};
