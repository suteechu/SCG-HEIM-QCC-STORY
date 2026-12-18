import React from 'react';
import {
  Award,
  BarChart2,
  Calendar,
  Edit3,
  FileText,
  LayoutDashboard,
  Lock,
  Presentation,
  Settings,
  Timer,
  Unlock,
} from 'lucide-react';
import { AppTab } from '../types/qcc';

interface SidebarNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  activeYear: number;
  autoYear: boolean;
  teamsCount: number;
  judgesCount: number;
  isLocked: boolean;
  onToggleLock: () => void;
  darkMode: boolean;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeTab,
  onSelectTab,
  activeYear,
  autoYear,
  teamsCount,
  judgesCount,
  isLocked,
  onToggleLock,
  darkMode,
}) => {
  const navItems: { id: AppTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    {
      id: 'dashboard',
      label: 'แผงควบคุม (Dashboard)',
      icon: <LayoutDashboard size={17} />,
    },
    {
      id: 'scoring',
      label: 'บันทึกผลคะแนนประเมิน',
      icon: <Edit3 size={17} />,
      badge: `${judgesCount} ท่าน`,
    },
    {
      id: 'timer',
      label: 'จับเวลานำเสนอ (Pitch Timer)',
      icon: <Timer size={17} />,
    },
    {
      id: 'analytics',
      label: 'วิเคราะห์ผลรายกลุ่ม (Radar)',
      icon: <BarChart2 size={17} />,
    },
    {
      id: 'manage',
      label: 'จัดการทีม • กรรมการ • ปี',
      icon: <Settings size={17} />,
      badge: `${teamsCount} ทีม`,
    },
    {
      id: 'report',
      label: 'สรุปรายงานผล (PDF)',
      icon: <FileText size={17} />,
    },
  ];

  return (
    <aside
      className={`w-64 shrink-0 flex flex-col h-screen border-r z-40 no-print transition-colors ${
        darkMode
          ? 'bg-slate-950/95 border-white/10 text-slate-100'
          : 'bg-white border-slate-200 text-slate-800 shadow-sm'
      }`}
    >
      {/* Brand Header */}
      <div className="p-5 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-[#da291c] rounded-xl flex items-center justify-center shadow-lg shadow-red-600/25 shrink-0">
            <Award className="text-white w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-base font-black leading-none tracking-tight uppercase font-heading">
                QCC STORY
              </h1>
              <span className="px-1.5 py-0.5 rounded bg-[#da291c] text-white text-[9px] font-mono-num font-black">
                V9.0
              </span>
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 truncate">
              SCG HEIM ELITE REACT
            </p>
          </div>
        </div>

        {/* Clickable Auto-Year Pill */}
        <button
          onClick={() => onSelectTab('manage')}
          title="คลิกเพื่อตั้งค่าปีการแข่งขัน (Auto Year / กำหนดเอง)"
          className={`mt-4 w-full px-3 py-2 rounded-xl border flex items-center justify-between text-xs font-bold transition-all ${
            darkMode
              ? 'bg-white/5 border-white/10 hover:border-red-500/50 text-slate-200'
              : 'bg-slate-50 border-slate-200 hover:border-red-400 text-slate-700'
          }`}
        >
          <span className="flex items-center gap-2">
            <Calendar size={14} className="text-[#da291c]" />
            <span className="font-mono-num font-black">YEAR {activeYear}</span>
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
              autoYear
                ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                : 'bg-amber-500/15 text-amber-500 border border-amber-500/30'
            }`}
          >
            {autoYear ? 'AUTO' : 'CUSTOM'}
          </span>
        </button>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto custom-scroll">
        <div className="px-3 py-2 text-[9px] font-bold text-slate-400 uppercase tracking-widest font-heading">
          เมนูระบบประเมิน
        </div>
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-3 text-xs font-bold rounded-xl transition-all ${
                isActive
                  ? 'bg-[#da291c]/10 text-[#da291c] border-r-4 border-[#da291c]'
                  : darkMode
                  ? 'text-slate-400 hover:bg-white/5 hover:text-white'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-3 truncate">
                {item.icon}
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[9px] font-mono-num font-bold shrink-0 ${
                    isActive
                      ? 'bg-[#da291c] text-white'
                      : darkMode
                      ? 'bg-white/10 text-slate-300'
                      : 'bg-slate-200/70 text-slate-600'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-4 px-3 py-2 text-[9px] font-bold text-[#da291c] uppercase tracking-widest font-heading">
          พิธีประกาศผลรางวัล
        </div>
        <button
          onClick={() => onSelectTab('live')}
          className={`w-full flex items-center gap-3 px-3.5 py-3.5 text-xs font-black rounded-xl transition-all shadow-md ${
            activeTab === 'live'
              ? 'bg-[#da291c] text-white'
              : 'bg-gradient-to-r from-[#da291c] to-red-700 text-white hover:brightness-110'
          }`}
        >
          <Presentation size={17} />
          <span>เวทีประกาศผลรางวัล (LIVE)</span>
        </button>
      </nav>

      {/* Lock / Unlock Protection Footer */}
      <div className="p-4 border-t border-slate-200/15">
        <button
          onClick={onToggleLock}
          className={`w-full py-2.5 px-3 text-[11px] font-bold rounded-xl flex items-center justify-center gap-2 border transition-all ${
            isLocked
              ? 'bg-amber-500/10 text-amber-600 border-amber-500/30 hover:bg-amber-500/20'
              : 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/20'
          }`}
        >
          {isLocked ? <Lock size={14} /> : <Unlock size={14} />}
          <span>{isLocked ? 'ระบบล็อกอยู่ (กดเพื่อปลดล็อก)' : 'ปลดล็อกอยู่ (กดเพื่อล็อกคะแนน)'}</span>
        </button>
      </div>
    </aside>
  );
};
