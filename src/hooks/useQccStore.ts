import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createInitialDatabase,
  createSeedTeams,
  DEFAULT_CRITERIA,
  DEFAULT_JUDGES,
  LEGACY_STORAGE_KEY,
  STORAGE_KEY,
} from '../constants/qccDefaults';
import { AppTab, Criterion, Judge, LiveMode, QccDatabaseState, QccTeam } from '../types/qcc';
import { computeAllTeamsStats, getMaxPossibleScore } from '../utils/qccAnalytics';
import { playArenaSound, speakAnnouncement } from '../utils/soundEngine';

const SYNC_CHANNEL = 'scg_heim_qcc_story_v9_sync';

function loadInitialDb(): QccDatabaseState {
  const fallback = createInitialDatabase();
  try {
    const rawV9 = localStorage.getItem(STORAGE_KEY);
    if (rawV9) {
      const parsed = JSON.parse(rawV9) as Partial<QccDatabaseState>;
      return {
        ...fallback,
        ...parsed,
        version: '9.0.0',
        criteria: Array.isArray(parsed.criteria) && parsed.criteria.length > 0 ? parsed.criteria : fallback.criteria,
        judges: Array.isArray(parsed.judges) && parsed.judges.length > 0 ? parsed.judges : fallback.judges,
        teams: Array.isArray(parsed.teams) && parsed.teams.length > 0 ? parsed.teams : fallback.teams,
      };
    }

    // Migrate seamlessly from V8.x localStorage if present
    const rawLegacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (rawLegacy) {
      const legacy = JSON.parse(rawLegacy);
      if (Array.isArray(legacy?.teams) && legacy.teams.length > 0) {
        return {
          ...fallback,
          teams: legacy.teams.map((t: QccTeam, i: number) => ({
            id: t.id || `team_${i + 1}`,
            code: t.code || `T${i + 1}`,
            name: t.name || `Team ${i + 1}`,
            parties: t.parties || '-',
            department: t.department || '',
            order: typeof t.order === 'number' ? t.order + 1 : i + 1,
            scores: t.scores || {},
            notes: {},
          })),
          popularAwardTeamId: legacy.popularAwardTeamId || null,
          isLocked: Boolean(legacy.isLocked),
        };
      }
    }
  } catch {
    // Fallback to clean V9 seed
  }
  return fallback;
}

export function useQccStore() {
  const [db, setDb] = useState<QccDatabaseState>(loadInitialDb);
  const [tab, setTab] = useState<AppTab>('dashboard');
  const [activeJudgeId, setActiveJudgeId] = useState<string>(() => db.judges[0]?.id || 'j1');
  const [selectedTeamId, setSelectedTeamId] = useState<string>(() => db.teams[0]?.id || '');
  const [compareTeamId, setCompareTeamId] = useState<string>('');
  const [insightTeamId, setInsightTeamId] = useState<string | null>(null);
  const [liveMode, setLiveMode] = useState<LiveMode>(null);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);

  const instanceIdRef = useRef(`qcc_${Math.random().toString(36).slice(2, 9)}`);
  const isRemoteUpdateRef = useRef(false);
  const channelRef = useRef<BroadcastChannel | null>(null);

  const currentCalendarYear = new Date().getFullYear();
  const activeYear = db.autoYear ? currentCalendarYear : db.customYear;

  const showToast = useCallback((message: string) => {
    const id = Date.now();
    setToast({ id, message });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 2400);
  }, []);

  // Keep activeJudgeId & selectedTeamId valid when judges/teams are added or deleted
  useEffect(() => {
    if (!db.judges.some((j) => j.id === activeJudgeId) && db.judges[0]) {
      setActiveJudgeId(db.judges[0].id);
    }
  }, [db.judges, activeJudgeId]);

  useEffect(() => {
    if (!db.teams.some((t) => t.id === selectedTeamId) && db.teams[0]) {
      setSelectedTeamId(db.teams[0].id);
    }
  }, [db.teams, selectedTeamId]);

  // Dynamic document title with active year & V9.0
  useEffect(() => {
    document.title = `SCG HEIM QCC STORY ${activeYear} — V9.0 Elite Edition`;
  }, [activeYear]);

  // Persist to localStorage & broadcast across tabs/projector windows
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // quota full
    }
    if (!isRemoteUpdateRef.current && channelRef.current) {
      channelRef.current.postMessage({ sender: instanceIdRef.current, db });
    }
  }, [db]);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel(SYNC_CHANNEL);
    channelRef.current = ch;
    ch.onmessage = (ev) => {
      if (ev.data?.sender && ev.data.sender !== instanceIdRef.current && ev.data.db) {
        isRemoteUpdateRef.current = true;
        setDb(ev.data.db);
        setTimeout(() => {
          isRemoteUpdateRef.current = false;
        }, 25);
      }
    };
    return () => {
      ch.close();
      channelRef.current = null;
    };
  }, []);

  const playSfx = useCallback(
    (type: Parameters<typeof playArenaSound>[0]) => {
      playArenaSound(type, !db.isMuted);
    },
    [db.isMuted]
  );

  const speak = useCallback(
    (text: string) => {
      speakAnnouncement(text, !db.isMuted && db.voiceEnabled);
    },
    [db.isMuted, db.voiceEnabled]
  );

  const switchTab = useCallback(
    (nextTab: AppTab) => {
      playSfx('click');
      setTab(nextTab);
      if (nextTab !== 'live') {
        setLiveMode(null);
      }
    },
    [playSfx]
  );

  // ==================== YEAR & THEME CONTROLS ====================
  const setAutoYear = useCallback(
    (autoYear: boolean) => {
      setDb((prev) => ({
        ...prev,
        autoYear,
        customYear: autoYear ? new Date().getFullYear() : prev.customYear,
      }));
      showToast(
        autoYear
          ? `ตั้งเป็นปีอัตโนมัติ (YEAR ${new Date().getFullYear()}) แล้ว`
          : 'เปลี่ยนเป็นโหมดกำหนดปีด้วยตนเอง'
      );
    },
    [showToast]
  );

  const setCustomYear = useCallback((year: number) => {
    if (year >= 2000 && year <= 2100) {
      setDb((prev) => ({ ...prev, autoYear: false, customYear: year }));
    }
  }, []);

  const setEventSubtitle = useCallback((eventSubtitle: string) => {
    setDb((prev) => ({ ...prev, eventSubtitle }));
  }, []);

  const startNewYearSession = useCallback(
    (keepTeams = true) => {
      setDb((prev) => ({
        ...prev,
        autoYear: true,
        customYear: new Date().getFullYear(),
        popularAwardTeamId: null,
        isLocked: false,
        teams: keepTeams
          ? prev.teams.map((t) => ({
              ...t,
              scores: Object.fromEntries(prev.judges.map((j) => [j.id, {}])),
              notes: {},
            }))
          : createSeedTeams(prev.judges),
      }));
      playSfx('bonus');
      showToast(`เริ่มฤดูกาลแข่งขันใหม่ YEAR ${new Date().getFullYear()} เรียบร้อย`);
    },
    [playSfx, showToast]
  );

  const toggleLock = useCallback(() => {
    setDb((prev) => {
      const next = !prev.isLocked;
      showToast(next ? 'ล็อกระบบคะแนนแล้ว (ป้องกันการแก้ไข)' : 'ปลดล็อกระบบพร้อมแก้ไขข้อมูล');
      return { ...prev, isLocked: next };
    });
    playSfx('click');
  }, [playSfx, showToast]);

  const toggleMute = useCallback(() => {
    setDb((prev) => {
      const next = !prev.isMuted;
      showToast(next ? 'ปิดเสียงทั้งหมดแล้ว' : 'เปิดเสียงเอฟเฟกต์แล้ว');
      return { ...prev, isMuted: next };
    });
  }, [showToast]);

  const toggleVoice = useCallback(() => {
    setDb((prev) => {
      const next = !prev.voiceEnabled;
      showToast(next ? 'เปิดเสียงผู้บรรยายประกาศรางวัล (TTS)' : 'ปิดเสียงผู้บรรยาย (คงเหลือเฉพาะ SFX)');
      return { ...prev, voiceEnabled: next };
    });
  }, [showToast]);

  const toggleDarkMode = useCallback(() => {
    setDb((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  // ==================== SCORING CONTROLS ====================
  const updateScore = useCallback(
    (teamId: string, judgeId: string, criterionId: string, rawValue: string) => {
      setDb((prev) => {
        if (prev.isLocked) return prev;
        const criterion = prev.criteria.find((c) => c.id === criterionId);
        if (!criterion) return prev;

        const trimmed = rawValue.trim();
        const isCleared = trimmed === '';
        const parsed = parseFloat(trimmed);
        const clamped = isCleared
          ? undefined
          : Math.min(criterion.max, Math.max(0, Number.isNaN(parsed) ? 0 : parsed));

        return {
          ...prev,
          teams: prev.teams.map((t) => {
            if (t.id !== teamId) return t;
            const prevJudgeScores = { ...(t.scores[judgeId] || {}) };
            if (clamped === undefined) {
              delete prevJudgeScores[criterionId];
            } else {
              prevJudgeScores[criterionId] = clamped;
            }
            return {
              ...t,
              scores: {
                ...t.scores,
                [judgeId]: prevJudgeScores,
              },
            };
          }),
        };
      });
    },
    []
  );

  const updateJudgeNote = useCallback((teamId: string, judgeId: string, note: string) => {
    setDb((prev) => {
      if (prev.isLocked) return prev;
      return {
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === teamId ? { ...t, notes: { ...(t.notes || {}), [judgeId]: note } } : t
        ),
      };
    });
  }, []);

  const simulateJudgeScores = useCallback(
    (judgeId: string) => {
      setDb((prev) => {
        if (prev.isLocked) return prev;
        return {
          ...prev,
          teams: prev.teams.map((t) => {
            const simulated: Record<string, number> = {};
            prev.criteria.forEach((c) => {
              const raw = Math.random() * (c.max * 0.32) + c.max * 0.68;
              simulated[c.id] = Math.min(c.max, Math.round(raw * 2) / 2);
            });
            return {
              ...t,
              scores: { ...t.scores, [judgeId]: simulated },
            };
          }),
        };
      });
      playSfx('score');
      showToast('จำลองคะแนนกรรมการท่านนี้เรียบร้อย');
    },
    [playSfx, showToast]
  );

  const clearJudgeScores = useCallback(
    (judgeId: string) => {
      setDb((prev) => {
        if (prev.isLocked) return prev;
        return {
          ...prev,
          teams: prev.teams.map((t) => ({
            ...t,
            scores: { ...t.scores, [judgeId]: {} },
          })),
        };
      });
      playSfx('click');
      showToast('ล้างคะแนนของกรรมการท่านนี้แล้ว');
    },
    [playSfx, showToast]
  );

  const setPopularVote = useCallback(
    (teamId: string | null) => {
      setDb((prev) => {
        if (prev.isLocked) return prev;
        return {
          ...prev,
          popularAwardTeamId: prev.popularAwardTeamId === teamId ? null : teamId,
        };
      });
      playSfx('score');
      showToast('อัปเดตรางวัล Popular Award แล้ว');
    },
    [playSfx, showToast]
  );

  // ==================== TEAM MANAGEMENT ====================
  const addTeam = useCallback(
    (payload?: Partial<Pick<QccTeam, 'code' | 'name' | 'parties' | 'department'>>) => {
      const newId = `team_${Date.now()}`;
      setDb((prev) => {
        const nextNum = prev.teams.length + 1;
        const newTeam: QccTeam = {
          id: newId,
          code: payload?.code?.trim() || `Q${nextNum.toString().padStart(2, '0')}`,
          name: payload?.name?.trim() || `หัวข้อโครงการ QCC กลุ่มที่ ${nextNum}`,
          parties: payload?.parties?.trim() || 'ระบุชื่อสมาชิก',
          department: payload?.department?.trim() || 'Production',
          order: nextNum,
          scores: Object.fromEntries(prev.judges.map((j) => [j.id, {}])),
          notes: {},
        };
        return { ...prev, teams: [...prev.teams, newTeam] };
      });
      playSfx('score');
      showToast('เพิ่มทีม QCC ใหม่เรียบร้อย');
      return newId;
    },
    [playSfx, showToast]
  );

  const updateTeam = useCallback(
    (teamId: string, patch: Partial<Pick<QccTeam, 'code' | 'name' | 'parties' | 'department'>>) => {
      setDb((prev) => ({
        ...prev,
        teams: prev.teams.map((t) => (t.id === teamId ? { ...t, ...patch } : t)),
      }));
    },
    []
  );

  const moveTeamOrder = useCallback((teamId: string, direction: 'up' | 'down') => {
    setDb((prev) => {
      const sorted = [...prev.teams].sort((a, b) => a.order - b.order);
      const idx = sorted.findIndex((t) => t.id === teamId);
      if (idx === -1) return prev;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= sorted.length) return prev;
      const temp = sorted[idx];
      sorted[idx] = sorted[swapIdx];
      sorted[swapIdx] = temp;
      const reindexed = sorted.map((t, i) => ({ ...t, order: i + 1 }));
      return { ...prev, teams: reindexed };
    });
  }, []);

  const deleteTeam = useCallback(
    (teamId: string) => {
      setDb((prev) => {
        if (prev.teams.length <= 1) return prev;
        const filtered = prev.teams
          .filter((t) => t.id !== teamId)
          .sort((a, b) => a.order - b.order)
          .map((t, i) => ({ ...t, order: i + 1 }));
        return {
          ...prev,
          teams: filtered,
          popularAwardTeamId: prev.popularAwardTeamId === teamId ? null : prev.popularAwardTeamId,
        };
      });
      showToast('ลบทีมออกจากรายการแล้ว');
    },
    [showToast]
  );

  // ==================== JUDGE MANAGEMENT ====================
  const addJudge = useCallback(
    (payload?: { name?: string; role?: string }) => {
      const newJudgeId = `j_${Date.now()}`;
      setDb((prev) => {
        const nextNum = prev.judges.length + 1;
        const numStr = nextNum.toString().padStart(2, '0');
        const newJudge: Judge = {
          id: newJudgeId,
          code: `AUD ${numStr}`,
          name: payload?.name?.trim() || `กรรมการท่านที่ ${numStr}`,
          role: payload?.role?.trim() || 'กรรมการตัดสิน',
        };
        return {
          ...prev,
          judges: [...prev.judges, newJudge],
          teams: prev.teams.map((t) => ({
            ...t,
            scores: { ...t.scores, [newJudgeId]: {} },
          })),
        };
      });
      setActiveJudgeId(newJudgeId);
      playSfx('score');
      showToast('เพิ่มกรรมการท่านใหม่เรียบร้อย');
      return newJudgeId;
    },
    [playSfx, showToast]
  );

  const updateJudge = useCallback((judgeId: string, patch: Partial<Omit<Judge, 'id'>>) => {
    setDb((prev) => ({
      ...prev,
      judges: prev.judges.map((j) => (j.id === judgeId ? { ...j, ...patch } : j)),
    }));
  }, []);

  const deleteJudge = useCallback(
    (judgeId: string) => {
      setDb((prev) => {
        if (prev.judges.length <= 1) return prev;
        return {
          ...prev,
          judges: prev.judges.filter((j) => j.id !== judgeId),
          teams: prev.teams.map((t) => {
            const nextScores = { ...t.scores };
            delete nextScores[judgeId];
            return { ...t, scores: nextScores };
          }),
        };
      });
      showToast('ลบรายชื่อกรรมการแล้ว');
    },
    [showToast]
  );

  // ==================== CRITERIA & BACKUP MANAGEMENT ====================
  const updateCriterion = useCallback((criterionId: string, patch: Partial<Omit<Criterion, 'id'>>) => {
    setDb((prev) => ({
      ...prev,
      criteria: prev.criteria.map((c) => (c.id === criterionId ? { ...c, ...patch } : c)),
    }));
  }, []);

  const addCriterion = useCallback(() => {
    setDb((prev) => ({
      ...prev,
      criteria: [
        ...prev.criteria,
        {
          id: `c_${Date.now()}`,
          label: `เกณฑ์ที่ ${prev.criteria.length + 1}`,
          description: 'รายละเอียดเกณฑ์การประเมิน',
          max: 10,
        },
      ],
    }));
    showToast('เพิ่มเกณฑ์การพิจารณาใหม่แล้ว');
  }, [showToast]);

  const deleteCriterion = useCallback(
    (criterionId: string) => {
      setDb((prev) => {
        if (prev.criteria.length <= 2) return prev;
        return {
          ...prev,
          criteria: prev.criteria.filter((c) => c.id !== criterionId),
        };
      });
      showToast('ลบเกณฑ์การพิจารณาแล้ว');
    },
    [showToast]
  );

  const resetStandardCriteria = useCallback(() => {
    setDb((prev) => ({ ...prev, criteria: DEFAULT_CRITERIA }));
    showToast('คืนค่าเกณฑ์มาตรฐาน QCC 6 มิติ (100 คะแนน) แล้ว');
  }, [showToast]);

  const importBackupJson = useCallback(
    (rawJson: string): boolean => {
      try {
        const parsed = JSON.parse(rawJson) as Partial<QccDatabaseState>;
        if (!Array.isArray(parsed.teams) || !Array.isArray(parsed.judges)) {
          showToast('ไฟล์ JSON ไม่ถูกรูปแบบ QCC V9.0');
          return false;
        }
        setDb((prev) => ({
          ...prev,
          ...parsed,
          version: '9.0.0',
          criteria: Array.isArray(parsed.criteria) ? parsed.criteria : DEFAULT_CRITERIA,
          judges: parsed.judges || DEFAULT_JUDGES,
          teams: parsed.teams || prev.teams,
        }));
        playSfx('bonus');
        showToast('นำเข้าข้อมูลสำรองสำเร็จ!');
        return true;
      } catch {
        showToast('ไม่สามารถอ่านไฟล์ JSON ได้');
        return false;
      }
    },
    [playSfx, showToast]
  );

  // ==================== COMPUTED ANALYTICS ====================
  const maxPossibleScore = useMemo(() => getMaxPossibleScore(db.criteria), [db.criteria]);

  const { orderedTeams, rankedTeams, globalBenchmark, globalAverage } = useMemo(
    () => computeAllTeamsStats(db.teams, db.judges, db.criteria),
    [db.teams, db.judges, db.criteria]
  );

  const judgeCompletionMap = useMemo(() => {
    const map: Record<string, { scoredTeams: number; totalTeams: number; isAllDone: boolean }> = {};
    db.judges.forEach((j) => {
      let scoredTeams = 0;
      db.teams.forEach((t) => {
        const jScores = t.scores?.[j.id] || {};
        const hasScore = Object.values(jScores).some((v) => typeof v === 'number' && v > 0);
        if (hasScore) scoredTeams += 1;
      });
      map[j.id] = {
        scoredTeams,
        totalTeams: db.teams.length,
        isAllDone: db.teams.length > 0 && scoredTeams === db.teams.length,
      };
    });
    return map;
  }, [db.judges, db.teams]);

  return {
    db,
    activeYear,
    currentCalendarYear,
    maxPossibleScore,
    orderedTeams,
    rankedTeams,
    globalBenchmark,
    globalAverage,
    judgeCompletionMap,
    tab,
    switchTab,
    activeJudgeId,
    setActiveJudgeId,
    selectedTeamId,
    setSelectedTeamId,
    compareTeamId,
    setCompareTeamId,
    insightTeamId,
    setInsightTeamId,
    liveMode,
    setLiveMode,
    toast,
    showToast,
    playSfx,
    speak,
    // Mutations
    setAutoYear,
    setCustomYear,
    setEventSubtitle,
    startNewYearSession,
    toggleLock,
    toggleMute,
    toggleVoice,
    toggleDarkMode,
    updateScore,
    updateJudgeNote,
    simulateJudgeScores,
    clearJudgeScores,
    setPopularVote,
    addTeam,
    updateTeam,
    moveTeamOrder,
    deleteTeam,
    addJudge,
    updateJudge,
    deleteJudge,
    updateCriterion,
    addCriterion,
    deleteCriterion,
    resetStandardCriteria,
    importBackupJson,
  };
}
