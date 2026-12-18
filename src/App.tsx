import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AnalyticsView } from './components/AnalyticsView';
import { DashboardView } from './components/DashboardView';
import { InsightOverlayModal } from './components/InsightOverlayModal';
import { LiveCeremonyView } from './components/LiveCeremonyView';
import { ManageView } from './components/ManageView';
import { PitchTimerView } from './components/PitchTimerView';
import { ReportView } from './components/ReportView';
import { ScoringView } from './components/ScoringView';
import { SidebarNav } from './components/SidebarNav';
import { TopHeader } from './components/TopHeader';
import { useQccStore } from './hooks/useQccStore';

export const App: React.FC = () => {
  const store = useQccStore();
  const { db, activeYear, currentCalendarYear } = store;

  const insightTeam = store.insightTeamId
    ? store.orderedTeams.find((t) => t.id === store.insightTeamId) || null
    : null;

  return (
    <div
      className={`min-h-screen flex transition-colors ${
        db.darkMode
          ? 'theme-dark bg-slate-950 text-slate-100'
          : 'theme-light bg-slate-50 text-slate-900'
      }`}
    >
      {/* Toast Notification */}
      {store.toast && (
        <div className="fixed bottom-7 left-1/2 -translate-x-1/2 z-[200] bg-slate-900/95 backdrop-blur-xl text-white px-6 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-white/10 no-print">
          <CheckCircle2 className="text-emerald-400 w-5 h-5 shrink-0" />
          <span className="text-xs font-bold">{store.toast.message}</span>
        </div>
      )}

      {/* Fullscreen Stage Insight Modal */}
      <InsightOverlayModal
        team={insightTeam}
        activeYear={activeYear}
        criteria={db.criteria}
        maxPossibleScore={store.maxPossibleScore}
        globalBenchmark={store.globalBenchmark}
        onClose={() => store.setInsightTeamId(null)}
      />

      {/* Fullscreen Live Ceremony hides Sidebar & TopHeader */}
      {store.tab === 'live' ? (
        <LiveCeremonyView
          activeYear={activeYear}
          eventSubtitle={db.eventSubtitle}
          rankedTeams={store.rankedTeams}
          orderedTeams={store.orderedTeams}
          criteria={db.criteria}
          globalBenchmark={store.globalBenchmark}
          popularAwardTeamId={db.popularAwardTeamId}
          liveMode={store.liveMode}
          onSetLiveMode={store.setLiveMode}
          onBackToDashboard={() => store.switchTab('dashboard')}
          onOpenStageInsight={(tid) => store.setInsightTeamId(tid)}
          playSfx={store.playSfx}
          speak={store.speak}
        />
      ) : (
        <>
          <SidebarNav
            activeTab={store.tab}
            onSelectTab={store.switchTab}
            activeYear={activeYear}
            autoYear={db.autoYear}
            teamsCount={db.teams.length}
            judgesCount={db.judges.length}
            isLocked={db.isLocked}
            onToggleLock={store.toggleLock}
            darkMode={db.darkMode}
          />

          <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
            <TopHeader
              activeYear={activeYear}
              autoYear={db.autoYear}
              eventSubtitle={db.eventSubtitle}
              isMuted={db.isMuted}
              onToggleMute={store.toggleMute}
              voiceEnabled={db.voiceEnabled}
              onToggleVoice={store.toggleVoice}
              darkMode={db.darkMode}
              onToggleDarkMode={store.toggleDarkMode}
              onQuickNavigateManage={() => store.switchTab('manage')}
              activeTab={store.tab}
            />

            <div className="flex-1 relative overflow-hidden">
              {store.tab === 'dashboard' && (
                <DashboardView
                  activeYear={activeYear}
                  rankedTeams={store.rankedTeams}
                  orderedTeams={store.orderedTeams}
                  judges={db.judges}
                  criteria={db.criteria}
                  maxPossibleScore={store.maxPossibleScore}
                  globalAverage={store.globalAverage}
                  popularAwardTeamId={db.popularAwardTeamId}
                  judgeCompletionMap={store.judgeCompletionMap}
                  darkMode={db.darkMode}
                  onInspectAnalytics={(tid) => {
                    store.setSelectedTeamId(tid);
                    store.switchTab('analytics');
                  }}
                  onOpenStageInsight={(tid) => store.setInsightTeamId(tid)}
                  onGoToManage={() => store.switchTab('manage')}
                  onGoToScoring={() => store.switchTab('scoring')}
                />
              )}

              {store.tab === 'scoring' && (
                <ScoringView
                  orderedTeams={store.orderedTeams}
                  judges={db.judges}
                  criteria={db.criteria}
                  maxPossibleScore={store.maxPossibleScore}
                  activeJudgeId={store.activeJudgeId}
                  onSelectJudge={store.setActiveJudgeId}
                  judgeCompletionMap={store.judgeCompletionMap}
                  isLocked={db.isLocked}
                  onToggleLock={store.toggleLock}
                  darkMode={db.darkMode}
                  onUpdateScore={store.updateScore}
                  onUpdateNote={store.updateJudgeNote}
                  onSimulateJudge={store.simulateJudgeScores}
                  onClearJudge={store.clearJudgeScores}
                  onQuickAddJudge={() => store.addJudge()}
                />
              )}

              {store.tab === 'timer' && (
                <PitchTimerView
                  orderedTeams={store.orderedTeams}
                  isMuted={db.isMuted}
                  darkMode={db.darkMode}
                />
              )}

              {store.tab === 'analytics' && (
                <AnalyticsView
                  orderedTeams={store.orderedTeams}
                  selectedTeamId={store.selectedTeamId}
                  onSelectTeam={store.setSelectedTeamId}
                  compareTeamId={store.compareTeamId}
                  onSelectCompareTeam={store.setCompareTeamId}
                  criteria={db.criteria}
                  maxPossibleScore={store.maxPossibleScore}
                  globalBenchmark={store.globalBenchmark}
                  popularAwardTeamId={db.popularAwardTeamId}
                  onTogglePopularVote={store.setPopularVote}
                  onOpenStageInsight={(tid) => store.setInsightTeamId(tid)}
                  isLocked={db.isLocked}
                  darkMode={db.darkMode}
                />
              )}

              {store.tab === 'manage' && (
                <ManageView
                  db={db}
                  activeYear={activeYear}
                  currentCalendarYear={currentCalendarYear}
                  orderedTeams={store.orderedTeams}
                  rankedTeams={store.rankedTeams}
                  maxPossibleScore={store.maxPossibleScore}
                  judgeCompletionMap={store.judgeCompletionMap}
                  darkMode={db.darkMode}
                  onSetAutoYear={store.setAutoYear}
                  onSetCustomYear={store.setCustomYear}
                  onSetEventSubtitle={store.setEventSubtitle}
                  onStartNewYearSession={store.startNewYearSession}
                  onAddTeam={store.addTeam}
                  onUpdateTeam={store.updateTeam}
                  onMoveTeam={store.moveTeamOrder}
                  onDeleteTeam={store.deleteTeam}
                  onAddJudge={store.addJudge}
                  onUpdateJudge={store.updateJudge}
                  onDeleteJudge={store.deleteJudge}
                  onUpdateCriterion={store.updateCriterion}
                  onAddCriterion={store.addCriterion}
                  onDeleteCriterion={store.deleteCriterion}
                  onResetStandardCriteria={store.resetStandardCriteria}
                  onImportBackupJson={store.importBackupJson}
                />
              )}

              {store.tab === 'report' && (
                <ReportView
                  activeYear={activeYear}
                  eventSubtitle={db.eventSubtitle}
                  rankedTeams={store.rankedTeams}
                  judges={db.judges}
                  criteria={db.criteria}
                  maxPossibleScore={store.maxPossibleScore}
                  popularAwardTeamId={db.popularAwardTeamId}
                />
              )}
            </div>
          </main>
        </>
      )}
    </div>
  );
};

export default App;
