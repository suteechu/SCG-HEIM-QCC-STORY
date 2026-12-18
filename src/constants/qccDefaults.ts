import { Criterion, Judge, QccDatabaseState, QccTeam } from '../types/qcc';

export const STORAGE_KEY = 'SCG_HEIM_QCC_STORY_REACT_V9';
export const LEGACY_STORAGE_KEY = 'QCC_ELITE_DATA_V75';

export const DEFAULT_CRITERIA: Criterion[] = [
  { id: 'c1', label: 'นโยบาย', description: 'ความสอดคล้องกับนโยบายและเป้าหมายองค์กร', max: 5 },
  { id: 'c2', label: 'ตรรกะ', description: 'ความเชื่อมโยงของเหตุและผลตามหลัก PDCA', max: 25 },
  { id: 'c3', label: 'เครื่องมือ', description: 'การเลือกใช้เครื่องมือ QC 7 Tools / สถิติอย่างเหมาะสม', max: 10 },
  { id: 'c4', label: '3Gen', description: 'การลงพื้นที่จริง ของจริง สถานการณ์จริง (Genba, Genbutsu, Genjitsu)', max: 25 },
  { id: 'c5', label: 'วิเคราะห์', description: 'การวิเคราะห์รากเหง้าของปัญหา (Root Cause Analysis)', max: 25 },
  { id: 'c6', label: 'ผลลัพธ์', description: 'ผลลัพธ์ที่เป็นรูปธรรม การลดต้นทุน และการขยายผลมาตรฐาน', max: 10 },
];

export const DEFAULT_JUDGES: Judge[] = [
  { id: 'j1', code: 'AUD 01', name: 'กรรมการท่านที่ 01', role: 'ประธานกรรมการ' },
  { id: 'j2', code: 'AUD 02', name: 'กรรมการท่านที่ 02', role: 'กรรมการผู้ทรงคุณวุฒิ' },
  { id: 'j3', code: 'AUD 03', name: 'กรรมการท่านที่ 03', role: 'กรรมการเทคนิค' },
  { id: 'j4', code: 'AUD 04', name: 'กรรมการท่านที่ 04', role: 'กรรมการคุณภาพ' },
];

export const SEED_TEAMS_RAW = [
  { code: 'BF', name: 'การปรับปรุงคุณภาพการตัดบอร์ด 8 mm.', parties: 'Chit / Bird', department: 'Board Cutting' },
  { code: 'PF', name: 'การปรับปรุงคุณภาพการผลิตผนัง Exterior Panel', parties: 'Ae / Bird', department: 'Panel Fabrication' },
  { code: 'ST', name: 'การลด Loss & Rework การทำ Floor & Ceiling Frame', parties: 'New / Ben', department: 'Structure Frame' },
  { code: 'IW', name: 'การปรับปรุงคุณภาพมุมฉากผนังภายในบ้าน', parties: 'S / Ben', department: 'Interior Wall' },
  { code: 'FN', name: 'แก้ปัญหา Window sash เป็นรอย', parties: 'Tor / Ben', department: 'Finishing' },
  { code: 'MN', name: 'เพิ่มกำลังการผลิตบอร์ด 8 mm.', parties: 'Golf / Keng', department: 'Maintenance' },
  { code: 'QC', name: 'การปรับปรุงคุณภาพการตรวจผนังภายใน', parties: 'Taew / Tui', department: 'Quality Control' },
  { code: 'SP', name: 'การลดเวลารับ Part เข้าโรงงาน', parties: 'Jeab / Nae', department: 'Supply Receiving' },
  { code: 'SC', name: 'การลดต้นทุน Supply part', parties: 'Kwang / Tan', department: 'Supply Chain' },
  { code: 'BOM', name: 'การแก้ไขปัญหา Sub drain ห้องน้ำ', parties: 'Nuch / Pat', department: 'BOM & Sanitary' },
];

export function createSeedTeams(judges: Judge[] = DEFAULT_JUDGES): QccTeam[] {
  return SEED_TEAMS_RAW.map((item, idx) => {
    const scores: Record<string, Record<string, number>> = {};
    judges.forEach((j) => {
      scores[j.id] = {};
    });
    return {
      id: `team_${idx + 1}`,
      code: item.code,
      name: item.name,
      parties: item.parties,
      department: item.department,
      order: idx + 1,
      scores,
      notes: {},
    };
  });
}

export function createInitialDatabase(): QccDatabaseState {
  const currentYear = new Date().getFullYear();
  return {
    version: '9.0.0',
    autoYear: true,
    customYear: currentYear,
    eventSubtitle: 'CONTINUOUS IMPROVEMENT & EXCELLENCE AWARD',
    criteria: DEFAULT_CRITERIA,
    judges: DEFAULT_JUDGES,
    teams: createSeedTeams(DEFAULT_JUDGES),
    popularAwardTeamId: null,
    isLocked: false,
    isMuted: false,
    voiceEnabled: true,
    darkMode: false,
  };
}
