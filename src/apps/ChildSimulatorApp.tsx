import { useState } from 'react';
import { Bell, RotateCcw, Settings2, Sparkles, Wifi, WifiOff, X } from 'lucide-react';
import type { ScenarioId } from '../types';
import { useCoveState } from '../hooks/useCoveState';
import { IPhoneFrame } from '../components/IPhoneFrame';
import { ChildApp } from '../components/ChildApp';

const SCENARIOS: { id: ScenarioId; label: string }[] = [
  { id: 'morning', label: '☀️ Morning' },
  { id: 'changed_departure', label: '🚙 Changed departure' },
  { id: 'after_school', label: '🎧 After school' },
  { id: 'bedtime_story', label: '🌙 Bedtime story' },
];

export function ChildSimulatorApp() {
  const cove = useCoveState();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="simulator-stage flex items-center justify-center p-4 overflow-hidden">
      <div className="relative">
        <IPhoneFrame
          deviceTitle="iPhone 17 Pro"
          appBadge="Cove Child"
          isOffline={cove.state.isOffline}
          headerRight={
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition"
              title="Simulator controls"
            >
              <Settings2 className="w-3 h-3" />
              Simulator
            </button>
          }
        >
          <ChildApp
            state={cove.state}
            onCompleteStep={cove.completeStep}
            onDeferStep={cove.deferStep}
            onRestoreStep={cove.restoreStep}
            onResetRoutine={cove.resetRoutine}
            onToggleChecklistItem={cove.toggleChecklistItem}
            onLogFeeling={cove.logFeeling}
            onSendHelpRequest={cove.sendHelpRequest}
            onIncrementMilestone={cove.incrementMilestone}
            onSelectScenario={cove.selectScenario}
            onToggleOffline={cove.toggleOffline}
            onSimulateCaregiverReply={cove.simulateCaregiverReply}
            onResetDemo={cove.resetDemo}
          />
        </IPhoneFrame>

        {/* Discreet Floating Simulator Popover (closed by default so screen is 100% pure iPhone) */}
        {menuOpen && (
          <div className="absolute right-0 top-9 z-50 w-64 rounded-2xl bg-[#181B25]/95 backdrop-blur-xl border border-white/15 p-3.5 shadow-2xl text-white space-y-3 animate-fade">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-300">
                Child Simulator
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Scenario</p>
              <div className="grid grid-cols-2 gap-1.5">
                {SCENARIOS.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      cove.selectScenario(sc.id);
                      setMenuOpen(false);
                    }}
                    className={`px-2 py-1.5 rounded-lg text-[11px] font-bold text-left border transition ${
                      cove.state.activeScenario === sc.id
                        ? 'bg-indigo-600 border-indigo-400 text-white'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  cove.simulateCaregiverReply();
                  setMenuOpen(false);
                }}
                className="w-full px-2.5 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/30 text-[11px] font-bold text-indigo-100 flex items-center gap-2"
              >
                <Bell className="w-3.5 h-3.5" />
                Simulate caregiver reply
              </button>

              <button
                type="button"
                onClick={() => cove.toggleOffline()}
                className={`w-full px-2.5 py-2 rounded-xl border text-[11px] font-bold flex items-center gap-2 ${
                  cove.state.isOffline
                    ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                {cove.state.isOffline ? (
                  <WifiOff className="w-3.5 h-3.5" />
                ) : (
                  <Wifi className="w-3.5 h-3.5" />
                )}
                {cove.state.isOffline ? 'Offline mode: ON' : 'Offline mode: OFF'}
              </button>

              <button
                type="button"
                onClick={() => {
                  cove.resetDemo();
                  setMenuOpen(false);
                }}
                className="w-full px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-slate-300 flex items-center gap-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset demo data
              </button>
            </div>

            <p className="text-[10px] text-slate-400 leading-snug pt-1 border-t border-white/10">
              Tip: Tap the sliders icon inside the app &amp; enter <strong>1234</strong> for adult
              demo controls. Open Cove Parent in another window to sync live.
            </p>
          </div>
        )}
      </div>

      {cove.toast && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1.5 rounded-full bg-indigo-600/95 text-white px-4 py-2 text-xs font-bold shadow-xl border border-indigo-300/30 animate-sheet">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{cove.toast}</span>
        </div>
      )}
    </div>
  );
}
