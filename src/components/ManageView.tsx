import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  CheckCircle2,
  Download,
  ListChecks,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { Criterion, Judge, QccDatabaseState, QccTeam, QccTeamWithStats } from '../types/qcc';
import { exportQccBackupJson, exportQccCsv } from '../utils/qccExport';

interface ManageViewProps {
  db: QccDatabaseState;
  activeYear: number;
  currentCalendarYear: number;
  orderedTeams: QccTeamWithStats[];
  rankedTeams: QccTeamWithStats[];
  maxPossibleScore: number;
  judgeCompletionMap: Record<string, { scoredTeams: number; totalTeams: number; isAllDone: boolean }>;
  darkMode: boolean;
  // Year & Session
  onSetAutoYear: (auto: boolean) => void;
  onSetCustomYear: (year: number) => void;
  onSetEventSubtitle: (text: string) => void;
  onStartNewYearSession: (keepTeams: boolean) => void;
  // Teams
  onAddTeam: (payload?: Partial<Pick<QccTeam, 'code' | 'name' | 'parties' | 'department'>>) => void;
  onUpdateTeam: (
    teamId: string,
    patch: Partial<Pick<QccTeam, 'code' | 'name' | 'parties' | 'department'>>
  ) => void;
  onMoveTeam: (teamId: string, dir: 'up' | 'down') => void;
  onDeleteTeam: (teamId: string) => void;
  // Judges
  onAddJudge: (payload?: { name?: string; role?: string }) => void;
  onUpdateJudge: (judgeId: string, patch: Partial<Omit<Judge, 'id'>>) => void;
  onDeleteJudge: (judgeId: string) => void;
  // Criteria
  onUpdateCriterion: (id: string, patch: Partial<Omit<Criterion, 'id'>>) => void;
  onAddCriterion: () => void;
  onDeleteCriterion: (id: string) => void;
  onResetStandardCriteria: () => void;
  // Backup
  onImportBackupJson: (jsonText: string) => boolean;
}

export const ManageView: React.FC<ManageViewProps> = ({
  db,
  activeYear,
  currentCalendarYear,
  orderedTeams,
  rankedTeams,
  maxPossibleScore,
  judgeCompletionMap,
  darkMode,
  onSetAutoYear,
  onSetCustomYear,
  onSetEventSubtitle,
  onStartNewYearSession,
  onAddTeam,
  onUpdateTeam,
  onMoveTeam,
  onDeleteTeam,
  onAddJudge,
  onUpdateJudge,
  onDeleteJudge,
  onUpdateCriterion,
  onAddCriterion,
  onDeleteCriterion,
  onResetStandardCriteria,
  onImportBackupJson,
}) => {
  const [section, setSection] = useState<'teams' | 'judges' | 'year' | 'criteria'>('teams');

  // Quick Add Team Form State
  const [newTeamCode, setNewTeamCode] = useState('');
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamParties, setNewTeamParties] = useState('');
  const [newTeamDept, setNewTeamDept] = useState('');

  // Quick Add Judge Form State
  const [newJudgeName, setNewJudgeName] = useState('');
  const [newJudgeRole, setNewJudgeRole] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    onAddTeam({
      code: newTeamCode,
      name: newTeamName,
      parties: newTeamParties,
      department: newTeamDept,
    });
    setNewTeamCode('');
    setNewTeamName('');
    setNewTeamParties('');
    setNewTeamDept('');
  };

  const handleCreateJudge = (e: React.FormEvent) => {
    e.preventDefault();
    onAddJudge({
      name: newJudgeName,
      role: newJudgeRole,
    });
    setNewJudgeName('');
    setNewJudgeRole('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportBackupJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const inputClass = `px-3 py-2 rounded-xl border text-xs font-bold focus:outline-none focus:border-[#da291c] transition-all ${
    darkMode
      ? 'bg-slate-900/90 border-white/15 text-white'
      : 'bg-white border-slate-200 text-slate-900'
  }`;

  return (
    <div className="p-5 lg:p-7 h-full flex flex-col gap-5 overflow-hidden">
      {/* Sub-Navigation Pills */}
      <div className="bento-card p-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSection('teams')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all ${
              section === 'teams'
                ? 'bg-[#da291c] text-white shadow-md'
                : 'hover:bg-slate-500/10 opacity-75'
            }`}
          >
            <Users size={15} /> รายชื่อทีม QCC ({db.teams.length} ทีม)
          </button>

          <button
            onClick={() => setSection('judges')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all ${
              section === 'judges'
                ? 'bg-[#da291c] text-white shadow-md'
                : 'hover:bg-slate-500/10 opacity-75'
            }`}
          >
            <UserCheck size={15} /> คณะกรรมการ ({db.judges.length} ท่าน)
          </button>

          <button
            onClick={() => setSection('year')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all ${
              section === 'year'
                ? 'bg-[#da291c] text-white shadow-md'
                : 'hover:bg-slate-500/10 opacity-75'
            }`}
          >
            <Calendar size={15} /> ตั้งค่าปี ({activeYear} {db.autoYear ? 'AUTO' : 'CUSTOM'}) & สำรองข้อมูล
          </button>

          <button
            onClick={() => setSection('criteria')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all ${
              section === 'criteria'
                ? 'bg-[#da291c] text-white shadow-md'
                : 'hover:bg-slate-500/10 opacity-75'
            }`}
          >
            <ListChecks size={15} /> เกณฑ์คะแนน ({maxPossibleScore} คะแนน)
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportQccBackupJson(activeYear, db)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 flex items-center gap-1.5"
          >
            <Download size={14} /> สำรองไฟล์ปี {activeYear} (.JSON)
          </button>
        </div>
      </div>

      {/* =================================================================
          SECTION 1: TEAM ROSTER MANAGER (ปรับแก้ไข รายชื่อทีมได้)
         ================================================================= */}
      {section === 'teams' && (
        <div className="flex-1 flex flex-col gap-4 min-h-0 overflow-hidden">
          {/* Quick Add Team Bar */}
          <form
            onSubmit={handleCreateTeam}
            className="bento-card p-4 flex flex-wrap items-end gap-3 shrink-0"
          >
            <div className="w-24">
              <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">
                รหัสทีม (Code)
              </label>
              <input
                value={newTeamCode}
                onChange={(e) => setNewTeamCode(e.target.value.toUpperCase())}
                placeholder="เช่น BF"
                className={`${inputClass} w-full font-mono-num uppercase`}
              />
            </div>
            <div className="flex-1 min-w-[220px]">
              <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">
                ชื่อหัวข้อโครงการ QCC Story
              </label>
              <input
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                placeholder="พิมพ์ชื่อเรื่อง QCC..."
                className={`${inputClass} w-full`}
              />
            </div>
            <div className="w-44">
              <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">
                สมาชิกผู้รับผิดชอบ
              </label>
              <input
                value={newTeamParties}
                onChange={(e) => setNewTeamParties(e.target.value)}
                placeholder="เช่น Chit / Bird"
                className={`${inputClass} w-full`}
              />
            </div>
            <div className="w-40">
              <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">
                แผนก / หน่วยงาน
              </label>
              <input
                value={newTeamDept}
                onChange={(e) => setNewTeamDept(e.target.value)}
                placeholder="เช่น Production"
                className={`${inputClass} w-full`}
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#da291c] hover:bg-red-700 text-white text-xs font-black uppercase flex items-center gap-1.5 shadow-md transition-all"
            >
              <Plus size={15} /> เพิ่มทีมใหม่
            </button>
          </form>

          {/* Editable Team List */}
          <div className="flex-1 bento-card overflow-y-auto custom-scroll p-4 space-y-2.5">
            {orderedTeams.map((team, idx) => (
              <div
                key={team.id}
                className={`p-3.5 rounded-2xl border flex flex-wrap lg:flex-nowrap items-center gap-3 transition-all ${
                  darkMode
                    ? 'bg-white/5 border-white/10 hover:border-white/25'
                    : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Order Move Up / Down */}
                <div className="flex items-center gap-1 shrink-0">
                  <span className="w-7 text-center font-mono-num text-xs font-black text-slate-400">
                    #{idx + 1}
                  </span>
                  <div className="flex flex-col">
                    <button
                      onClick={() => onMoveTeam(team.id, 'up')}
                      disabled={idx === 0}
                      className="p-0.5 hover:text-[#da291c] disabled:opacity-20"
                      title="เลื่อนลำดับขึ้น"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      onClick={() => onMoveTeam(team.id, 'down')}
                      disabled={idx === orderedTeams.length - 1}
                      className="p-0.5 hover:text-[#da291c] disabled:opacity-20"
                      title="เลื่อนลำดับลง"
                    >
                      <ArrowDown size={13} />
                    </button>
                  </div>
                </div>

                {/* Code */}
                <input
                  value={team.code}
                  onChange={(e) => onUpdateTeam(team.id, { code: e.target.value.toUpperCase() })}
                  className={`${inputClass} w-20 text-center font-mono-num uppercase !text-[#da291c]`}
                  title="รหัสทีม"
                />

                {/* Project Story Name */}
                <input
                  value={team.name}
                  onChange={(e) => onUpdateTeam(team.id, { name: e.target.value })}
                  className={`${inputClass} flex-1 min-w-[220px]`}
                  title="ชื่อหัวข้อโครงการ QCC"
                />

                {/* Responsible Members */}
                <input
                  value={team.parties}
                  onChange={(e) => onUpdateTeam(team.id, { parties: e.target.value })}
                  placeholder="ผู้รับผิดชอบ"
                  className={`${inputClass} w-40`}
                  title="สมาชิกผู้รับผิดชอบ"
                />

                {/* Department */}
                <input
                  value={team.department || ''}
                  onChange={(e) => onUpdateTeam(team.id, { department: e.target.value })}
                  placeholder="แผนก"
                  className={`${inputClass} w-36`}
                  title="แผนก / หน่วยงาน"
                />

                {/* Current Avg Score Badge */}
                <div className="px-3 py-1.5 rounded-xl bg-slate-900 text-amber-400 font-mono-num text-xs font-black shrink-0">
                  {team.stats.avg.toFixed(1)} pts
                </div>

                {/* Delete Team */}
                <button
                  disabled={orderedTeams.length <= 1}
                  onClick={() => {
                    if (confirm(`ยืนยันการลบทีม [${team.code}] ${team.name}?`)) {
                      onDeleteTeam(team.id);
                    }
                  }}
                  className="p-2 rounded-xl text-red-500 hover:bg-red-500/15 disabled:opacity-20 transition-all"
                  title="ลบทีมนี้"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================
          SECTION 2: JUDGE / AUDITOR MANAGER (เพิ่ม กรรมการ ได้ด้วย)
         ================================================================= */}
      {section === 'judges' && (
        <div className="flex-1 flex flex-col gap-4 min-h-0 overflow-hidden">
          <form
            onSubmit={handleCreateJudge}
            className="bento-card p-4 flex flex-wrap items-end gap-3 shrink-0"
          >
            <div className="flex-1 min-w-[220px]">
              <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">
                ชื่อกรรมการตัดสิน / รหัสเรียก
              </label>
              <input
                value={newJudgeName}
                onChange={(e) => setNewJudgeName(e.target.value)}
                placeholder={`เช่น กรรมการท่านที่ 0${db.judges.length + 1} หรือ ชื่อ-สกุล`}
                className={`${inputClass} w-full`}
              />
            </div>
            <div className="w-64">
              <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">
                ตำแหน่ง / บทบาท (Role)
              </label>
              <input
                value={newJudgeRole}
                onChange={(e) => setNewJudgeRole(e.target.value)}
                placeholder="เช่น ผู้จัดการฝ่ายผลิต / ผู้ทรงคุณวุฒิ"
                className={`${inputClass} w-full`}
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#da291c] hover:bg-red-700 text-white text-xs font-black uppercase flex items-center gap-1.5 shadow-md transition-all"
            >
              <UserPlus size={15} /> + เพิ่มกรรมการใหม่
            </button>
          </form>

          <div className="flex-1 bento-card overflow-y-auto custom-scroll p-4 space-y-3">
            {db.judges.map((judge, idx) => {
              const comp = judgeCompletionMap[judge.id];
              return (
                <div
                  key={judge.id}
                  className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                    darkMode
                      ? 'bg-white/5 border-white/10'
                      : 'bg-slate-50/80 border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
                    <span className="w-8 h-8 rounded-xl bg-[#da291c] text-white font-mono-num text-xs font-black flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <input
                      value={judge.code}
                      onChange={(e) =>
                        onUpdateJudge(judge.id, { code: e.target.value.toUpperCase() })
                      }
                      className={`${inputClass} w-24 font-mono-num text-center uppercase`}
                      title="รหัสย่อกรรมการ"
                    />
                    <input
                      value={judge.name}
                      onChange={(e) => onUpdateJudge(judge.id, { name: e.target.value })}
                      className={`${inputClass} flex-1 min-w-[180px]`}
                      title="ชื่อกรรมการ"
                    />
                    <input
                      value={judge.role || ''}
                      onChange={(e) => onUpdateJudge(judge.id, { role: e.target.value })}
                      placeholder="ตำแหน่ง / หน่วยงาน"
                      className={`${inputClass} w-52`}
                      title="ตำแหน่งกรรมการ"
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                        comp?.isAllDone
                          ? 'bg-emerald-500/15 text-emerald-600'
                          : 'bg-amber-500/15 text-amber-600'
                      }`}
                    >
                      {comp?.isAllDone && <CheckCircle2 size={13} />}
                      ประเมินแล้ว {comp?.scoredTeams || 0}/{comp?.totalTeams || 0} ทีม
                    </span>

                    <button
                      disabled={db.judges.length <= 1}
                      onClick={() => {
                        if (
                          confirm(
                            `ยืนยันการลบ "${judge.name}" (คะแนนของกรรมการท่านนี้จะถูกนำออกจากการคำนวณค่าเฉลี่ย)?`
                          )
                        ) {
                          onDeleteJudge(judge.id);
                        }
                      }}
                      className="p-2 rounded-xl text-red-500 hover:bg-red-500/15 disabled:opacity-20 transition-all"
                      title="ลบกรรมการท่านนี้"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================
          SECTION 3: AUTO-YEAR & MULTI-YEAR REUSE (เก็บไว้ใช้ทุกปี!)
         ================================================================= */}
      {section === 'year' && (
        <div className="flex-1 overflow-y-auto custom-scroll grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Auto-Year Card */}
          <div className="bento-card p-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#da291c]/10 text-[#da291c] flex items-center justify-center">
                  <Calendar size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-black font-heading">
                    ระบบปีการแข่งขันอัตโนมัติ (Auto Year V9.0)
                  </h3>
                  <p className="text-xs text-slate-400">
                    อัปเดตปีตามปฏิทินเครื่องอัตโนมัติ (ปัจจุบัน ค.ศ. {currentCalendarYear}) เก็บไว้ใช้ซ้ำได้ทุกปี
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => onSetAutoYear(true)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all ${
                    db.autoYear
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-slate-300/30 opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="text-xs font-black uppercase text-emerald-600">
                    ● โหมดอัตโนมัติ (แนะนำ)
                  </div>
                  <div className="text-2xl font-black font-mono-num mt-1">
                    YEAR {currentCalendarYear}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    เปลี่ยนปีให้เองอัตโนมัติเมื่อขึ้นปีใหม่
                  </p>
                </button>

                <button
                  onClick={() => onSetAutoYear(false)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all ${
                    !db.autoYear
                      ? 'border-amber-500 bg-amber-500/10'
                      : 'border-slate-300/30 opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="text-xs font-black uppercase text-amber-600">
                    ● กำหนดปีด้วยตนเอง
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="number"
                      min={2020}
                      max={2099}
                      value={db.customYear}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => onSetCustomYear(Number(e.target.value))}
                      className={`${inputClass} w-28 text-lg font-mono-num`}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    สำหรับเปิดดูข้อมูลย้อนหลัง เช่น 2025
                  </p>
                </button>
              </div>

              <div>
                <label className="text-[11px] font-black uppercase text-slate-400 block mb-1.5">
                  สโลแกน / คำโปรยประจำปี (Event Subtitle)
                </label>
                <input
                  value={db.eventSubtitle}
                  onChange={(e) => onSetEventSubtitle(e.target.value)}
                  className={`${inputClass} w-full`}
                />
              </div>
            </div>

            {/* New Year Reset Box */}
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-3">
              <h4 className="text-xs font-black uppercase text-amber-600 flex items-center gap-2">
                <RefreshCw size={14} /> เริ่มฤดูกาลแข่งขันปีใหม่ (New Year Rollover)
              </h4>
              <p className="text-xs opacity-80">
                ล้างเฉพาะคะแนนและผลโหวตของปีเก่า โดยเก็บรายชื่อคณะกรรมการ เกณฑ์คะแนน และรายชื่อทีมไว้ใช้งานในปีถัดไปทันที (แนะนำให้กดสำรองไฟล์ .JSON เก็บไว้ก่อน)
              </p>
              <button
                onClick={() => {
                  if (
                    confirm(
                      'ยืนยันการล้างคะแนนเพื่อเริ่มฤดูกาลแข่งขันปีใหม่ (รายชื่อทีมและกรรมการทั้งหมดจะยังอยู่ครบ)?'
                    )
                  ) {
                    onStartNewYearSession(true);
                  }
                }}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black uppercase transition-all"
              >
                ล้างคะแนนเพื่อเริ่มปีใหม่ (เก็บทีม & กรรมการไว้)
              </button>
            </div>
          </div>

          {/* Backup & Archive Card */}
          <div className="bento-card p-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-black font-heading">
                คลังจัดเก็บไฟล์ข้อมูลรายปี (Yearly Archive & Export)
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                คุณสามารถบันทึกข้อมูลการแข่งขันของแต่ละปีเก็บไว้เป็นไฟล์ <code>.JSON</code> เพื่อนำกลับมาเปิดดูย้อนหลังเมื่อไหร่ก็ได้ หรือส่งออกเป็นไฟล์ <code>.CSV</code> สำหรับเปิดใน Microsoft Excel / Power BI
              </p>

              <div className="space-y-3 pt-2">
                <button
                  onClick={() => exportQccBackupJson(activeYear, db)}
                  className="w-full p-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-between transition-all shadow-md"
                >
                  <div className="text-left">
                    <div className="text-sm font-black">
                      ดาวน์โหลดไฟล์สำรองข้อมูลปี {activeYear} (.JSON)
                    </div>
                    <div className="text-[11px] text-slate-400">
                      เก็บครบทั้งทีม กรรมการ เกณฑ์ และคะแนนทุกช่อง
                    </div>
                  </div>
                  <Download size={20} className="text-amber-400" />
                </button>

                <button
                  onClick={() => exportQccCsv(activeYear, rankedTeams, db.judges, db.criteria)}
                  className="w-full p-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-between transition-all shadow-md"
                >
                  <div className="text-left">
                    <div className="text-sm font-black">
                      ส่งออกตารางคะแนนรวม Excel / Power BI (.CSV)
                    </div>
                    <div className="text-[11px] text-emerald-100">
                      รองรับภาษาไทย 100% (UTF-8 BOM)
                    </div>
                  </div>
                  <Download size={20} />
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full p-4 rounded-2xl border-2 border-dashed border-[#da291c]/40 hover:border-[#da291c] text-[#da291c] flex items-center justify-between transition-all"
                >
                  <div className="text-left">
                    <div className="text-sm font-black">
                      นำเข้าไฟล์ข้อมูลสำรอง (.JSON) จากปีก่อนหน้า
                    </div>
                    <div className="text-[11px] opacity-75">
                      คลิกเพื่อเลือกไฟล์ Backup .json ที่เคยบันทึกไว้
                    </div>
                  </div>
                  <Upload size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          SECTION 4: EVALUATION CRITERIA MANAGER
         ================================================================= */}
      {section === 'criteria' && (
        <div className="flex-1 bento-card p-5 flex flex-col gap-4 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div>
              <h3 className="text-base font-black font-heading">
                กำหนดเกณฑ์การพิจารณาและน้ำหนักคะแนน (รวม {maxPossibleScore} คะแนน)
              </h3>
              <p className="text-xs text-slate-400">
                ปรับชื่อหัวข้อเกณฑ์และคะแนนเต็มได้ตามมาตรฐานของแต่ละปี
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={onResetStandardCriteria}
                className="px-3.5 py-2 rounded-xl border border-slate-300/40 text-xs font-bold hover:bg-slate-500/10"
              >
                คืนค่ามาตรฐาน 6 มิติ (100 คะแนน)
              </button>
              <button
                onClick={onAddCriterion}
                className="px-4 py-2 rounded-xl bg-[#da291c] text-white text-xs font-black flex items-center gap-1.5"
              >
                <Plus size={14} /> เพิ่มเกณฑ์
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scroll space-y-2.5">
            {db.criteria.map((c, idx) => (
              <div
                key={c.id}
                className={`p-3.5 rounded-2xl border flex flex-wrap items-center gap-3 ${
                  darkMode ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <span className="w-7 font-mono-num text-xs font-black text-slate-400">
                  #{idx + 1}
                </span>
                <input
                  value={c.label}
                  onChange={(e) => onUpdateCriterion(c.id, { label: e.target.value })}
                  className={`${inputClass} w-44`}
                  placeholder="ชื่อเกณฑ์"
                />
                <input
                  value={c.description || ''}
                  onChange={(e) => onUpdateCriterion(c.id, { description: e.target.value })}
                  className={`${inputClass} flex-1 min-w-[220px]`}
                  placeholder="คำอธิบายเกณฑ์การพิจารณา"
                />
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-400">เต็ม:</span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={c.max}
                    onChange={(e) =>
                      onUpdateCriterion(c.id, { max: Math.max(1, Number(e.target.value) || 1) })
                    }
                    className={`${inputClass} w-20 text-center font-mono-num`}
                  />
                </div>
                <button
                  disabled={db.criteria.length <= 2}
                  onClick={() => onDeleteCriterion(c.id)}
                  className="p-2 rounded-xl text-red-500 hover:bg-red-500/15 disabled:opacity-20"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
