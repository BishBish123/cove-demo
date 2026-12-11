import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookMarked,
  Check,
  Copy,
  Home,
  ListTodo,
  MessageCircleHeart,
  Printer,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import { QUICK_CAREGIVER_REPLIES } from '../data/seedData';
import type {
  AppState,
  CaptureDraftResult,
  CareFollowUp,
  Routine,
  RoutineStep,
  SuggestedActionType,
} from '../types';
import { ParentCaptureTab } from './ParentCaptureTab';
import { ParentJournalTab } from './ParentJournalTab';
import { ParentRoutinesTab } from './ParentRoutinesTab';
import { ParentInsightsTab } from './ParentInsightsTab';

type ParentTab = 'home' | 'journal' | 'routines' | 'insights';

interface ParentAppProps {
  state: AppState;
  onReplyToHelp: (helpId: string, replyText: string) => void;
  onSaveCaptureDraft: (draft: CaptureDraftResult) => void;
  onAcknowledgeHandoff: (handoffId: string) => void;
  onSendDirectEncouragement: (text: string) => void;
  onToggleVisitPrepEntry: (entryId: string) => void;
  onShareEntry: (entryId: string, recipient: string) => void;
  onUpdateVisitPrep: (patch: Partial<AppState['visitPrep']>) => void;
  onAddFollowUp: (item: Omit<CareFollowUp, 'id'>) => void;
  onCycleFollowUpStatus: (id: string) => void;
  onUpdateStep: (routineId: Routine['id'], stepId: string, patch: Partial<RoutineStep>) => void;
  onMoveStep: (routineId: Routine['id'], stepId: string, direction: 'up' | 'down') => void;
  onAddStep: (routineId: Routine['id'], step: Omit<RoutineStep, 'id'>) => void;
  onDeleteStep: (routineId: Routine['id'], stepId: string) => void;
  onUpdateDepartureChange: (patch: Partial<AppState['myDayPlan']['departureChange']>) => void;
  onUpdateCommunicationProfile: (
    patch: Partial<AppState['childProfile']['communicationProfile']>
  ) => void;
  onImplementSuggestion: (insightId: string, actionType: SuggestedActionType) => void;
  onSaveCorrection: (insightId: string, correction: string) => void;
  onAddQuestionToVisitPrep: (question: string) => void;
  onOpenPrint: (mode: 'visit' | 'schedule') => void;
}

export const ParentApp: React.FC<ParentAppProps> = ({
  state,
  onReplyToHelp,
  onSaveCaptureDraft,
  onAcknowledgeHandoff,
  onSendDirectEncouragement,
  onToggleVisitPrepEntry,
  onShareEntry,
  onUpdateVisitPrep,
  onAddFollowUp,
  onCycleFollowUpStatus,
  onUpdateStep,
  onMoveStep,
  onAddStep,
  onDeleteStep,
  onUpdateDepartureChange,
  onUpdateCommunicationProfile,
  onImplementSuggestion,
  onSaveCorrection,
  onAddQuestionToVisitPrep,
  onOpenPrint,
}) => {
  const [tab, setTab] = useState<ParentTab>('home');
  const [journalFilter, setJournalFilter] = useState<string | null>(null);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(0);
  const [visitBuilderOpen, setVisitBuilderOpen] = useState(false);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [briefCopied, setBriefCopied] = useState(false);
  const [helpNowOpen, setHelpNowOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0 });
  }, [tab]);

  const selectedVisitEntries = useMemo(
    () => state.journalEntries.filter((e) => e.includeInVisitPrep),
    [state.journalEntries]
  );

  const handleCopyBrief = () => {
    const lines = [
      `COVE ONE-PAGE VISIT BRIEF — ${state.childProfile.name} (Age ${state.childProfile.age})`,
      `For: ${state.visitPrep.providerName} · ${state.visitPrep.visitDate}`,
      '',
      '1. MAIN QUESTIONS WE NEED ANSWERED TODAY:',
      ...state.visitPrep.mainQuestions.map((q, i) => `   ${i + 1}. ${q}`),
      '',
      `2. PRACTICAL TIP TO MAKE THIS VISIT WORK FOR ${state.childProfile.name.toUpperCase()}:`,
      `   ${state.visitPrep.practicalVisitTip}`,
      '',
      `3. DATED OBSERVATIONS & WHAT ${state.childProfile.name.toUpperCase()} COMMUNICATED:`,
      ...selectedVisitEntries.map(
        (e) =>
          `   • [${e.dateLabel} · ${e.observer}] ${e.whatNoticed}${
            e.childCommunicated ? ` | ${state.childProfile.name} communicated: ${e.childCommunicated}` : ''
          }`
      ),
    ];
    navigator.clipboard?.writeText(lines.join('\n')).catch(() => {});
    setBriefCopied(true);
    window.setTimeout(() => setBriefCopied(false), 2600);
  };

  const pendingHelpCount = state.helpRequests.filter((h) => h.status !== 'replied').length;

  const handleJumpToJournalTag = (tag: string) => {
    setJournalFilter(tag);
    setTab('journal');
  };

  return (
    <div className="relative flex flex-col h-full bg-[#FAF7F2] text-[#1A2645]">
      {/* Parent Top App Bar */}
      <div className="flex items-center justify-between px-4 pt-2 pb-2.5 border-b border-slate-200/70 bg-[#FAF7F2] shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-slate-900 text-white flex items-center justify-center text-xs font-bold shadow-xs">
            C
          </div>
          <div>
            <span className="text-xs font-extrabold tracking-tight text-[#1A2645] block leading-none">
              Cove Caregiver
            </span>
            <span className="text-[10px] font-semibold text-indigo-700">
              For {state.childProfile.name}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {state.isOffline ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-900">
              <WifiOff className="w-3 h-3" />
              Offline
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[10px] font-bold text-emerald-800">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Connected to {state.childProfile.name}
            </span>
          )}
        </div>
      </div>

      {/* Main Scrollable Parent Content */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto ios-scroll px-4 py-3 pb-6">
        {tab === 'home' && (
          <ParentCaptureTab
            state={state}
            onReplyToHelp={onReplyToHelp}
            onSaveCaptureDraft={onSaveCaptureDraft}
            onAcknowledgeHandoff={onAcknowledgeHandoff}
            onOpenHelpNow={() => setHelpNowOpen(true)}
          />
        )}

        {tab === 'journal' && (
          <ParentJournalTab
            state={state}
            initialTagFilter={journalFilter}
            onClearInitialFilter={() => setJournalFilter(null)}
            onToggleVisitPrepEntry={onToggleVisitPrepEntry}
            onShareEntry={onShareEntry}
            onAddFollowUp={onAddFollowUp}
            onCycleFollowUpStatus={onCycleFollowUpStatus}
            onOpenVisitBuilder={() => setVisitBuilderOpen(true)}
            onOpenPrint={onOpenPrint}
          />
        )}

        {tab === 'routines' && (
          <ParentRoutinesTab
            state={state}
            onUpdateStep={onUpdateStep}
            onMoveStep={onMoveStep}
            onAddStep={onAddStep}
            onDeleteStep={onDeleteStep}
            onUpdateDepartureChange={onUpdateDepartureChange}
            onUpdateCommunicationProfile={onUpdateCommunicationProfile}
            onOpenPrint={onOpenPrint}
            onOpenOnboarding={() => {
              setOnboardingStep(0);
              setOnboardingOpen(true);
            }}
          />
        )}

        {tab === 'insights' && (
          <ParentInsightsTab
            state={state}
            onImplementSuggestion={onImplementSuggestion}
            onSaveCorrection={onSaveCorrection}
            onAddQuestionToVisitPrep={onAddQuestionToVisitPrep}
            onJumpToJournalTag={handleJumpToJournalTag}
          />
        )}
      </div>

      {/* Bottom iOS Parent Tab Bar */}
      <nav className="shrink-0 grid grid-cols-4 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-1.5 pt-2 pb-1.5 z-20">
        {(
          [
            { id: 'home', label: 'Capture', icon: Home, badge: pendingHelpCount },
            { id: 'journal', label: 'Journal', icon: BookMarked, badge: 0 },
            { id: 'routines', label: 'Routines', icon: ListTodo, badge: 0 },
            { id: 'insights', label: 'Insights', icon: Sparkles, badge: 0 },
          ] as const
        ).map(({ id, label, icon: Icon, badge }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`relative flex flex-col items-center justify-center py-1 rounded-xl transition ${
                active ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.5]' : 'stroke-[2]'}`} />
                {badge > 0 && (
                  <span className="absolute -top-1 -right-2 min-w-[16px] h-4 rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center px-1">
                    {badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-bold mt-0.5">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Thoughtful Onboarding Preview Modal (Chat 1 onboarding design) */}
      {onboardingOpen && (
        <div className="fixed sm:absolute inset-0 z-50 bg-[#FAF7F2] flex flex-col animate-sheet">
          <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700">
                Family Setup · Step {onboardingStep + 1} of 3
              </span>
              <h3 className="text-sm font-extrabold text-[#1A2645]">
                Personalize Cove for {state.childProfile.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setOnboardingOpen(false)}
              className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto ios-scroll p-4 space-y-4">
            {onboardingStep === 0 && (
              <div className="space-y-3 animate-fade">
                <h4 className="text-base font-extrabold text-[#1A2645]">
                  How does {state.childProfile.name} understand and express choices today?
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Instead of asking “Is your child verbal?”, we separate understanding, expression,
                  and familiar cues so the child interface actually fits.
                </p>
                <div className="space-y-2">
                  {[
                    'Short familiar action phrases (“Get your shoes”)',
                    'Real photos of his own belongings',
                    'One illustrated step shown at a time',
                    'Large picture tap cards + Listen read-aloud',
                  ].map((option) => (
                    <div
                      key={option}
                      className="rounded-xl bg-white border border-indigo-200 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-bold text-[#1A2645]"
                    >
                      <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                      <span>{option}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {onboardingStep === 1 && (
              <div className="space-y-3 animate-fade">
                <h4 className="text-base font-extrabold text-[#1A2645]">
                  Which part of the day should we start with?
                </h4>
                <p className="text-xs text-slate-600">
                  Start small with one real routine — you can always add after school or bedtime
                  once mornings feel smoother.
                </p>
                {[
                  { emoji: '☀️', title: 'Morning & leaving the house', active: true },
                  { emoji: '🚙', title: 'After-school transition & pickup changes', active: true },
                  { emoji: '🌙', title: 'Bedtime story & wind-down', active: false },
                ].map((r) => (
                  <div
                    key={r.title}
                    className={`rounded-2xl p-3.5 border flex items-center justify-between ${
                      r.active
                        ? 'bg-[#EBE6FA] border-indigo-300'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <span className="text-xs font-extrabold text-[#1A2645]">
                      {r.emoji} {r.title}
                    </span>
                    {r.active && (
                      <span className="rounded-full bg-indigo-600 text-white px-2 py-0.5 text-[10px] font-bold">
                        Active
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {onboardingStep === 2 && (
              <div className="space-y-3 animate-fade">
                <h4 className="text-base font-extrabold text-[#1A2645]">
                  Preview before {state.childProfile.name} uses it
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  You stay in full control: edit any step’s phrase, swap in a photo of his real
                  backpack, and keep medical history completely optional.
                </p>
                <div className="rounded-2xl bg-[#E0F5EB] border border-emerald-200 p-4 space-y-1.5 text-xs text-emerald-950">
                  <p className="font-extrabold">✓ Ready for home pilot</p>
                  <p>• Child side uses familiar wording + Listen audio</p>
                  <p>• Parent side organizes voice notes &amp; prepares 1-page Visit Briefs</p>
                  <p>• Connected insights let you preview &amp; implement changes with 1 tap</p>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 bg-white border-t border-slate-200 flex gap-2">
            {onboardingStep > 0 && (
              <button
                type="button"
                onClick={() => setOnboardingStep((s) => s - 1)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                onboardingStep < 2
                  ? setOnboardingStep((s) => s + 1)
                  : setOnboardingOpen(false)
              }
              className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold"
            >
              {onboardingStep < 2 ? 'Next' : 'Finish & return to Cove'}
            </button>
          </div>
        </div>
      )}

      {/* One-Page Visit Brief Builder Modal (renders cleanly above bottom tab bar!) */}
      {visitBuilderOpen && (
        <div className="absolute inset-0 z-50 bg-[#FAF7F2] flex flex-col animate-sheet">
          <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200 shrink-0">
            <div>
              <h3 className="text-sm font-extrabold text-[#1A2645]">One-Page Visit Brief</h3>
              <p className="text-[10px] text-slate-500">
                Designed to be understood in 60 seconds
              </p>
            </div>
            <button
              type="button"
              onClick={() => setVisitBuilderOpen(false)}
              className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
              aria-label="Close visit brief"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto ios-scroll p-4 space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase">Provider</label>
                <input
                  type="text"
                  value={state.visitPrep.providerName}
                  onChange={(e) => onUpdateVisitPrep({ providerName: e.target.value })}
                  className="mt-0.5 w-full rounded-xl bg-white border border-slate-200 px-2.5 py-2 text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase">Visit date</label>
                <input
                  type="text"
                  value={state.visitPrep.visitDate}
                  onChange={(e) => onUpdateVisitPrep({ visitDate: e.target.value })}
                  className="mt-0.5 w-full rounded-xl bg-white border border-slate-200 px-2.5 py-2 text-xs font-bold"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-2">
              <p className="text-xs font-extrabold text-indigo-800">
                1. Questions we need answered today
              </p>
              {state.visitPrep.mainQuestions.map((q, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 rounded-xl bg-[#EBE6FA]/60 px-3 py-2 text-xs"
                >
                  <span className="font-extrabold text-indigo-700">{idx + 1}.</span>
                  <span className="flex-1 text-[#1A2645] leading-snug">{q}</span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateVisitPrep({
                        mainQuestions: state.visitPrep.mainQuestions.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-slate-400 hover:text-rose-500 shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={newQuestionText}
                  onChange={(e) => setNewQuestionText(e.target.value)}
                  placeholder="Add another question…"
                  className="flex-1 rounded-xl bg-[#FAF7F2] border border-slate-200 px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newQuestionText.trim()) return;
                    onUpdateVisitPrep({
                      mainQuestions: [...state.visitPrep.mainQuestions, newQuestionText.trim()],
                    });
                    setNewQuestionText('');
                  }}
                  className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                >
                  Add
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FFF7E2] border border-amber-200 p-3.5 space-y-1.5">
              <label className="text-xs font-extrabold text-amber-950 block">
                2. One practical detail to make this visit work for {state.childProfile.name}
              </label>
              <textarea
                rows={3}
                value={state.visitPrep.practicalVisitTip}
                onChange={(e) => onUpdateVisitPrep({ practicalVisitTip: e.target.value })}
                className="w-full rounded-xl bg-white border border-amber-200 p-2.5 text-xs text-[#1A2645] leading-relaxed"
              />
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-2">
              <p className="text-xs font-extrabold text-[#1A2645]">
                3. Dated examples &amp; child input ({selectedVisitEntries.length} selected)
              </p>
              {state.journalEntries.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => onToggleVisitPrepEntry(entry.id)}
                  className={`w-full text-left rounded-xl p-2.5 border transition flex items-start gap-2.5 ${
                    entry.includeInVisitPrep
                      ? 'bg-[#E0F5EB]/70 border-emerald-300'
                      : 'bg-[#FAF7F2] border-slate-200/70 opacity-75'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                      entry.includeInVisitPrep
                        ? 'bg-emerald-600 text-white'
                        : 'border border-slate-300 bg-white'
                    }`}
                  >
                    {entry.includeInVisitPrep && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-slate-500">
                      {entry.dateLabel} · {entry.observer}
                    </p>
                    <p className="text-xs font-semibold text-[#1A2645] leading-snug">
                      {entry.whatNoticed}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="p-3.5 bg-white border-t border-slate-200 grid grid-cols-2 gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyBrief}
              className="py-3 rounded-xl bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              {briefCopied ? '✓ Copied!' : 'Copy Brief'}
            </button>
            <button
              type="button"
              onClick={() => {
                setVisitBuilderOpen(false);
                onOpenPrint('visit');
              }}
              className="py-3 rounded-xl bg-slate-900 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              Print 1-Pager
            </button>
          </div>
        </div>
      )}

      {/* Help Now Modal (renders cleanly above bottom tab bar!) */}
      {helpNowOpen && (
        <div className="absolute inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-end justify-center animate-fade">
          <div className="w-full max-h-[88%] overflow-y-auto ios-scroll rounded-t-[30px] bg-[#FAF7F2] p-5 pb-7 shadow-2xl space-y-4 animate-sheet">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-600">
                  Help Now · Immediate support
                </span>
                <h3 className="text-lg font-extrabold text-[#1A2645]">
                  Right-now calm steps for {state.childProfile.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setHelpNowOpen(false)}
                className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#EBE6FA] p-3.5 space-y-1.5">
              <p className="text-xs font-extrabold text-indigo-950">What usually helps first</p>
              <ul className="text-xs text-[#2B3757] space-y-1">
                <li>1. Lower verbal instructions — use one short familiar phrase.</li>
                <li>2. Offer quiet headphones or 5 minutes in his pillow corner.</li>
                <li>3. Check physical comfort first (thirsty, hungry, hot, stomach hurting?).</li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-extrabold text-slate-600">
                Send a calm message straight to {state.childProfile.name}’s screen:
              </p>
              {QUICK_CAREGIVER_REPLIES.map((msg) => (
                <button
                  key={msg}
                  type="button"
                  onClick={() => {
                    onSendDirectEncouragement(msg);
                    setHelpNowOpen(false);
                  }}
                  className="w-full text-left rounded-xl bg-white border border-slate-200 px-3.5 py-3 text-xs font-bold text-[#1A2645] flex items-center justify-between gap-2 active:scale-[0.98]"
                >
                  <span>{msg}</span>
                  <MessageCircleHeart className="w-4 h-4 text-indigo-600 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
