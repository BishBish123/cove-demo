import { useState } from 'react';
import { Bell, Printer, RotateCcw, Settings2, Sparkles, Wifi, WifiOff, X } from 'lucide-react';
import { useCoveState } from '../hooks/useCoveState';
import { IPhoneFrame } from '../components/IPhoneFrame';
import { ParentApp } from '../components/ParentApp';
import { PrintModal } from '../components/PrintModal';

export function ParentSimulatorApp() {
  const cove = useCoveState();
  const [menuOpen, setMenuOpen] = useState(false);
  const [printMode, setPrintMode] = useState<'visit' | 'schedule' | null>(null);

  return (
    <div className="simulator-stage flex items-center justify-center p-4 overflow-hidden">
      <div className="no-print relative">
        <IPhoneFrame
          deviceTitle="iPhone 17 Pro"
          appBadge="Cove Parent"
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
          <ParentApp
            state={cove.state}
            onReplyToHelp={cove.replyToHelp}
            onSaveCaptureDraft={cove.saveCaptureDraft}
            onAcknowledgeHandoff={cove.acknowledgeHandoff}
            onSendDirectEncouragement={cove.sendDirectEncouragement}
            onToggleVisitPrepEntry={cove.toggleVisitPrepEntry}
            onShareEntry={cove.shareEntry}
            onUpdateVisitPrep={cove.updateVisitPrep}
            onAddFollowUp={cove.addFollowUp}
            onCycleFollowUpStatus={cove.cycleFollowUpStatus}
            onUpdateStep={cove.updateStep}
            onMoveStep={cove.moveStep}
            onAddStep={cove.addStep}
            onDeleteStep={cove.deleteStep}
            onUpdateDepartureChange={cove.updateDepartureChange}
            onUpdateCommunicationProfile={cove.updateCommunicationProfile}
            onImplementSuggestion={cove.implementSuggestion}
            onSaveCorrection={cove.saveCorrection}
            onAddQuestionToVisitPrep={cove.addQuestionToVisitPrep}
            onOpenPrint={(mode) => setPrintMode(mode)}
          />
        </IPhoneFrame>

        {/* Discreet Floating Simulator Popover (closed by default so screen is 100% pure iPhone) */}
        {menuOpen && (
          <div className="absolute right-0 top-9 z-50 w-64 rounded-2xl bg-[#181B25]/95 backdrop-blur-xl border border-white/15 p-3.5 shadow-2xl text-white space-y-2.5 animate-fade">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-300">
                Parent Simulator
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                cove.simulateChildHelpPing();
                setMenuOpen(false);
              }}
              className="w-full px-2.5 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/30 text-[11px] font-bold text-indigo-100 flex items-center gap-2"
            >
              <Bell className="w-3.5 h-3.5" />
              Simulate help ping from Alex
            </button>

            <button
              type="button"
              onClick={() => {
                setPrintMode('visit');
                setMenuOpen(false);
              }}
              className="w-full px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-slate-200 flex items-center gap-2"
            >
              <Printer className="w-3.5 h-3.5" />
              Preview 1-Page Visit Brief PDF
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

            <p className="text-[10px] text-slate-400 leading-snug pt-1 border-t border-white/10">
              Tip: Open <strong>Cove Child</strong> in another browser window to watch phrases,
              photos, checklists, and replies sync live between both phones!
            </p>
          </div>
        )}
      </div>

      {cove.toast && (
        <div className="no-print fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1.5 rounded-full bg-indigo-600/95 text-white px-4 py-2 text-xs font-bold shadow-xl border border-indigo-300/30 animate-sheet">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{cove.toast}</span>
        </div>
      )}

      {printMode && (
        <PrintModal mode={printMode} state={cove.state} onClose={() => setPrintMode(null)} />
      )}
    </div>
  );
}
