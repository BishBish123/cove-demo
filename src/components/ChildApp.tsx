import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Hand,
  HelpCircle,
  Home,
  Lightbulb,
  Mic,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import type { AppState, Routine, RoutineStep, ScenarioId } from '../types';
import { FEELING_CHOICES, HELP_NEEDS } from '../data/seedData';
import { StepIllustration } from './StepIllustration';
import { speakAloud, startVoiceDictation, stopSpeaking } from '../utils/speech';

interface ChildAppProps {
  state: AppState;
  onCompleteStep: (routineId: Routine['id'], stepId: string) => void;
  onDeferStep: (routineId: Routine['id'], stepId: string) => void;
  onRestoreStep: (routineId: Routine['id'], stepId: string) => void;
  onResetRoutine: (routineId: Routine['id']) => void;
  onToggleChecklistItem: (routineId: Routine['id'], stepId: string, itemId: string) => void;
  onLogFeeling: (emoji: string, label: string) => void;
  onSendHelpRequest: (emoji: string, text: string, contextStepTitle?: string) => void;
  onIncrementMilestone: () => void;
  onSelectScenario: (scenario: ScenarioId) => void;
  onToggleOffline: () => void;
  onSimulateCaregiverReply: () => void;
  onResetDemo: () => void;
}

type ChildTab = 'today' | 'myday' | 'help';

export const ChildApp: React.FC<ChildAppProps> = ({
  state,
  onCompleteStep,
  onDeferStep,
  onRestoreStep,
  onResetRoutine,
  onToggleChecklistItem,
  onLogFeeling,
  onSendHelpRequest,
  onIncrementMilestone,
  onSelectScenario,
  onToggleOffline,
  onSimulateCaregiverReply,
  onResetDemo,
}) => {
  const [tab, setTab] = useState<ChildTab>('today');
  const [activeRoutineId, setActiveRoutineId] = useState<Routine['id'] | null>(null);
  const [activeStepId, setActiveStepId] = useState<string | null>(null);
  const [showMeHowOpen, setShowMeHowOpen] = useState(false);

  // Full-screen "Show someone" modal
  const [showCard, setShowCard] = useState<{ emoji: string; text: string; stepTitle?: string } | null>(null);
  const [customHelpText, setCustomHelpText] = useState('');
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [speakingText, setSpeakingText] = useState<string | null>(null);

  // Undo toast for "Do later"
  const [undoToast, setUndoToast] = useState<{
    routineId: Routine['id'];
    stepId: string;
    title: string;
  } | null>(null);

  // Sent feedback banner
  const [sentBanner, setSentBanner] = useState<string | null>(null);
  const [dismissedReplyId, setDismissedReplyId] = useState<string | null>(null);

  // PIN gate modal (1234) -> opens Child App Adult Demo Controls (not a merged Parent app)
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [adultDemoSheetOpen, setAdultDemoSheetOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0 });
  }, [tab, activeRoutineId, activeStepId]);

  // Determine default primary routine based on active scenario
  const primaryRoutineId: Routine['id'] = useMemo(() => {
    if (state.activeScenario === 'after_school') return 'after_school';
    if (state.activeScenario === 'bedtime_story') return 'bedtime';
    return 'morning';
  }, [state.activeScenario]);

  const primaryRoutine = useMemo(
    () => state.routines.find((r) => r.id === primaryRoutineId) || state.routines[0],
    [state.routines, primaryRoutineId]
  );

  const activeRoutine = useMemo(
    () => (activeRoutineId ? state.routines.find((r) => r.id === activeRoutineId) || null : null),
    [state.routines, activeRoutineId]
  );

  const activeStep: RoutineStep | null = useMemo(() => {
    if (!activeRoutine || !activeStepId) return null;
    return activeRoutine.steps.find((s) => s.id === activeStepId) || null;
  }, [activeRoutine, activeStepId]);

  // Reset active step player if scenario switches externally
  useEffect(() => {
    setActiveRoutineId(null);
    setActiveStepId(null);
    setShowMeHowOpen(false);
  }, [state.activeScenario]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const handleRead = (text: string) => {
    speakAloud(text, {
      onStart: () => setSpeakingText(text),
      onEnd: () => setSpeakingText(null),
    });
  };

  const openRoutine = (routine: Routine, specificStepId?: string) => {
    const nextStep =
      (specificStepId && routine.steps.find((s) => s.id === specificStepId)) ||
      routine.steps.find((s) => s.status === 'pending') ||
      routine.steps.find((s) => s.status === 'later') ||
      routine.steps[0];

    if (nextStep) {
      setActiveRoutineId(routine.id);
      setActiveStepId(nextStep.id);
      setShowMeHowOpen(false);
      setTab('today');
    }
  };

  const handleStepDone = () => {
    if (!activeRoutine || !activeStep) return;
    const currentId = activeStep.id;
    onCompleteStep(activeRoutine.id, currentId);

    // Move to next pending step automatically
    const remaining = activeRoutine.steps.filter(
      (s) => s.id !== currentId && s.status === 'pending'
    );
    if (remaining.length > 0) {
      setActiveStepId(remaining[0].id);
      setShowMeHowOpen(false);
    } else {
      setActiveRoutineId(null);
      setActiveStepId(null);
      setShowMeHowOpen(false);
    }
  };

  const handleStepDefer = () => {
    if (!activeRoutine || !activeStep) return;
    const deferred = activeStep;
    onDeferStep(activeRoutine.id, deferred.id);
    setUndoToast({
      routineId: activeRoutine.id,
      stepId: deferred.id,
      title: deferred.familiarPhrase || deferred.title,
    });
    window.setTimeout(() => {
      setUndoToast((cur) => (cur?.stepId === deferred.id ? null : cur));
    }, 6500);

    const remaining = activeRoutine.steps.filter(
      (s) => s.id !== deferred.id && s.status === 'pending'
    );
    if (remaining.length > 0) {
      setActiveStepId(remaining[0].id);
      setShowMeHowOpen(false);
    } else {
      setActiveRoutineId(null);
      setActiveStepId(null);
    }
  };

  const triggerSendHelp = (emoji: string, text: string, stepTitle?: string) => {
    const clean = text.trim();
    if (!clean) return;
    onSendHelpRequest(emoji, clean, stepTitle);
    setSentBanner(
      state.isOffline
        ? 'Saved offline — will send to Mom & Dad when back online.'
        : `Sent to ${state.childProfile.caregiverName} & ${state.childProfile.partnerName} 💜`
    );
    window.setTimeout(() => setSentBanner(null), 4200);
  };

  const handleVoiceHelp = () => {
    if (isListeningMic) return;
    setIsListeningMic(true);
    const handle = startVoiceDictation({
      onTranscript: (t) => setCustomHelpText(t),
      onEnd: () => setIsListeningMic(false),
      onError: () => {
        setIsListeningMic(false);
        setCustomHelpText('My headphones feel tight, can we adjust them?');
      },
    });
    if (!handle) {
      window.setTimeout(() => {
        setCustomHelpText('I want my blue water bottle please');
        setIsListeningMic(false);
      }, 900);
    }
  };

  const handlePinDigit = (digit: string) => {
    if (pinInput.length >= 4) return;
    const next = pinInput + digit;
    setPinInput(next);
    setPinError(false);
    if (next.length === 4) {
      if (next === '1234') {
        window.setTimeout(() => {
          setPinModalOpen(false);
          setPinInput('');
          setAdultDemoSheetOpen(true);
        }, 160);
      } else {
        setPinError(true);
        window.setTimeout(() => setPinInput(''), 550);
      }
    }
  };

  const latestRepliedHelp = useMemo(
    () =>
      state.helpRequests.find(
        (h) => h.status === 'replied' && h.reply && h.id !== dismissedReplyId
      ),
    [state.helpRequests, dismissedReplyId]
  );

  const greetingText = useMemo(() => {
    if (state.activeScenario === 'after_school') return `Welcome back, ${state.childProfile.name}! 🌤️`;
    if (state.activeScenario === 'bedtime_story') return `Cozy evening, ${state.childProfile.name} 🌙`;
    return `Hi, ${state.childProfile.name}! ☀️`;
  }, [state.activeScenario, state.childProfile.name]);

  const completedCount = primaryRoutine.steps.filter((s) => s.status === 'done').length;
  const totalSteps = primaryRoutine.steps.length;
  const deferredSteps = primaryRoutine.steps.filter((s) => s.status === 'later');
  const latestFeeling = state.feelingsLog[0];

  const queuedOfflineCount = state.helpRequests.filter((h) => h.status === 'queued_offline').length;

  return (
    <div className="relative flex flex-col h-full bg-[#FAF7F2] text-[#1A2645] select-none">
      {/* Top Child App Bar */}
      <div className="flex items-center justify-between px-5 pt-2 pb-2.5 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-xs font-bold shadow-sm">
            C
          </div>
          <span className="text-sm font-bold tracking-tight text-[#1A2645]">Cove</span>
          {speakingText && (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 animate-speaking">
              <Volume2 className="w-3 h-3" />
              Reading…
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {state.isOffline && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
              <WifiOff className="w-3 h-3" />
              Offline
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setPinInput('');
              setPinError(false);
              setPinModalOpen(true);
            }}
            aria-label="Open caregiver controls (PIN 1234)"
            title="Caregiver mode (PIN 1234)"
            className="w-9 h-9 rounded-full bg-white/90 border border-slate-200/80 shadow-xs flex items-center justify-center text-slate-600 hover:text-indigo-600 hover:border-indigo-200 active:scale-95 transition"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Scrollable Child Viewport */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto ios-scroll px-5 pb-6">
        {/* ================= STEP-BY-STEP ROUTINE PLAYER ================= */}
        {activeRoutine && activeStep ? (
          <div className="space-y-4 animate-fade">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setActiveRoutineId(null);
                  setActiveStepId(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs border border-slate-200/80 active:scale-95"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
              <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full">
                {activeRoutine.title} · Step{' '}
                {activeRoutine.steps.findIndex((s) => s.id === activeStep.id) + 1} of{' '}
                {activeRoutine.steps.length}
              </span>
            </div>

            {/* Step progress dots */}
            <div className="flex items-center gap-1.5 px-1">
              {activeRoutine.steps.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setActiveStepId(s.id);
                    setShowMeHowOpen(false);
                  }}
                  aria-label={`Jump to ${s.title}`}
                  className={`h-2 flex-1 rounded-full transition-all ${
                    s.id === activeStep.id
                      ? 'bg-indigo-600'
                      : s.status === 'done'
                      ? 'bg-emerald-400'
                      : s.status === 'later'
                      ? 'bg-amber-300'
                      : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>

            {/* Main Step Focus Card */}
            <div className="rounded-[28px] bg-[#EBE6FA] p-5 shadow-xs border border-indigo-200/50 flex flex-col items-center text-center">
              <StepIllustration
                artworkKey={activeStep.artworkKey}
                customPhotoUrl={activeStep.customPhotoUrl}
                size="lg"
                className="mb-4"
              />

              <span className="inline-block rounded-full bg-white/80 px-3 py-0.5 text-[11px] font-semibold text-indigo-700 mb-1.5">
                {activeStep.title}
              </span>
              <h2 className="text-[24px] leading-tight font-extrabold text-[#1A2645]">
                “{activeStep.familiarPhrase}”
              </h2>
              <p className="text-sm text-[#435070] mt-1.5 leading-snug max-w-[280px]">
                {activeStep.detail}
              </p>

              {/* Inline Picture Checklist if enabled by Parent ("Implement now") */}
              {activeStep.checklistEnabled && activeStep.checklist.length > 0 && (
                <div className="w-full mt-4 rounded-2xl bg-white/95 p-3 text-left shadow-xs border border-indigo-100">
                  <div className="flex items-center justify-between mb-2 px-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                      Picture Checklist
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-700">
                      {activeStep.checklist.filter((c) => c.checked).length}/{activeStep.checklist.length}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {activeStep.checklist.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          onToggleChecklistItem(activeRoutine.id, activeStep.id, item.id)
                        }
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition active:scale-[0.98] ${
                          item.checked
                            ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                            : 'bg-[#FAF7F2] border border-slate-200/70 text-[#1A2645]'
                        }`}
                      >
                        <span className="text-lg">{item.emoji}</span>
                        <span
                          className={`flex-1 text-sm font-semibold ${
                            item.checked ? 'line-through opacity-75' : ''
                          }`}
                        >
                          {item.label}
                        </span>
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center ${
                            item.checked
                              ? 'bg-emerald-500 text-white'
                              : 'border-2 border-slate-300 bg-white'
                          }`}
                        >
                          {item.checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Listen + Show me how row */}
              <div className="grid grid-cols-2 gap-2.5 w-full mt-4">
                <button
                  type="button"
                  onClick={() =>
                    handleRead(`${activeStep.familiarPhrase}. ${activeStep.detail}`)
                  }
                  className="flex items-center justify-center gap-2 rounded-2xl bg-white py-3 px-3 text-sm font-bold text-indigo-700 shadow-xs border border-indigo-100 active:scale-95 transition"
                >
                  <Volume2 className="w-4 h-4" />
                  Listen
                </button>
                <button
                  type="button"
                  onClick={() => setShowMeHowOpen((v) => !v)}
                  className={`flex items-center justify-center gap-1.5 rounded-2xl py-3 px-2.5 text-[13px] font-bold whitespace-nowrap shadow-xs border active:scale-95 transition ${
                    showMeHowOpen
                      ? 'bg-amber-100 text-amber-900 border-amber-300'
                      : 'bg-white text-[#1A2645] border-slate-200/80'
                  }`}
                >
                  <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
                  Show me how
                </button>
              </div>

              {/* Expandable "Show me how" helper */}
              {showMeHowOpen && (
                <div className="w-full mt-3 rounded-2xl bg-[#FFF7E2] border border-amber-200/80 p-3.5 text-left animate-fade">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-medium text-amber-950 leading-relaxed">
                      {activeStep.showMeHowTip}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleRead(activeStep.showMeHowTip)}
                      className="shrink-0 w-7 h-7 rounded-full bg-white text-amber-700 flex items-center justify-center shadow-xs"
                      aria-label="Read tip aloud"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {!activeStep.checklistEnabled && activeStep.checklist.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {activeStep.checklist.map((item) => (
                        <span
                          key={item.id}
                          className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-amber-950"
                        >
                          {item.emoji} {item.label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Primary Done CTA */}
            <button
              type="button"
              onClick={handleStepDone}
              className="w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-base font-bold shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 active:scale-[0.98] transition"
            >
              <CheckCircle2 className="w-5 h-5" />
              Done
            </button>

            {/* Help me + Do later */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  const helpMsg = `I need help with this step: ${activeStep.title}`;
                  triggerSendHelp('✋', helpMsg, activeStep.title);
                  setShowCard({ emoji: '✋', text: helpMsg, stepTitle: activeStep.title });
                }}
                className="py-3.5 px-3 rounded-2xl bg-[#FFE8DC] text-[#7C2D12] text-sm font-bold flex items-center justify-center gap-1.5 border border-orange-200/70 active:scale-95 transition"
              >
                <HelpCircle className="w-4 h-4" />
                Help me
              </button>
              <button
                type="button"
                onClick={handleStepDefer}
                className="py-3.5 px-3 rounded-2xl bg-white text-slate-700 text-sm font-bold flex items-center justify-center gap-1.5 border border-slate-200/90 active:scale-95 transition"
              >
                <Clock className="w-4 h-4" />
                Do later
              </button>
            </div>
          </div>
        ) : tab === 'today' ? (
          /* ================= TODAY TAB ================= */
          <div className="space-y-4 animate-fade">
            <div className="pt-1">
              <h1 className="text-[28px] font-extrabold tracking-tight leading-tight">
                {greetingText}
              </h1>
              <p className="text-xs font-medium text-[#586580] mt-0.5">
                One gentle step at a time · {primaryRoutine.periodLabel}
              </p>
            </div>

            {/* Incoming Caregiver Reply Banner */}
            {latestRepliedHelp && latestRepliedHelp.reply && (
              <div className="rounded-[22px] bg-indigo-600 text-white p-4 shadow-md shadow-indigo-600/15 animate-sheet">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-100">
                    <Sparkles className="w-3.5 h-3.5" />
                    Message from {latestRepliedHelp.reply.from}
                  </div>
                  <button
                    type="button"
                    onClick={() => setDismissedReplyId(latestRepliedHelp.id)}
                    className="text-indigo-200 hover:text-white p-0.5"
                    aria-label="Dismiss reply"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[15px] font-bold mt-1.5 leading-snug">
                  “{latestRepliedHelp.reply.text}”
                </p>
                <div className="mt-2.5 flex items-center justify-between">
                  <span className="text-[11px] text-indigo-200">
                    {latestRepliedHelp.reply.timestamp}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRead(latestRepliedHelp.reply!.text)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/20 hover:bg-white/30 px-3 py-1 text-xs font-bold text-white"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Listen
                  </button>
                </div>
              </div>
            )}

            {/* Plan Change Highlight (Changed Departure Scenario) */}
            {state.myDayPlan.departureChange.active && (
              <div className="rounded-[24px] bg-[#FFF3D6] border border-amber-300/70 p-4 flex items-center gap-3.5 shadow-xs">
                <StepIllustration
                  artworkKey={state.myDayPlan.departureChange.artworkKey}
                  size="sm"
                />
                <div className="flex-1 min-w-0">
                  <span className="inline-block rounded-full bg-amber-200/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-950">
                    {state.myDayPlan.departureChange.badge}
                  </span>
                  <p className="text-sm font-extrabold text-[#1A2645] mt-1">
                    {state.myDayPlan.departureChange.title}
                  </p>
                  <p className="text-xs text-[#4C4228] mt-0.5 leading-snug">
                    {state.myDayPlan.departureChange.detail}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleRead(
                      `${state.myDayPlan.departureChange.title}. ${state.myDayPlan.departureChange.detail}`
                    )
                  }
                  aria-label="Listen to plan change"
                  className="shrink-0 w-9 h-9 rounded-full bg-white text-amber-800 flex items-center justify-center shadow-xs active:scale-95"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Primary Routine Card */}
            {completedCount < totalSteps ? (
              <div className="rounded-[26px] bg-[#EBE6FA] p-5 border border-indigo-200/50 shadow-xs">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-3xl">{primaryRoutine.emoji}</span>
                    <h2 className="text-xl font-extrabold mt-2">{primaryRoutine.title}</h2>
                    <p className="text-sm font-medium text-[#465173] mt-0.5">
                      {completedCount} of {totalSteps} steps finished
                    </p>
                  </div>
                  <StepIllustration
                    artworkKey={
                      (
                        primaryRoutine.steps.find((s) => s.status === 'pending') ||
                        primaryRoutine.steps[0]
                      ).artworkKey
                    }
                    customPhotoUrl={
                      (
                        primaryRoutine.steps.find((s) => s.status === 'pending') ||
                        primaryRoutine.steps[0]
                      ).customPhotoUrl
                    }
                    size="md"
                  />
                </div>

                {/* Progress bar */}
                <div className="mt-4 h-2.5 w-full rounded-full bg-white/80 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                    style={{ width: `${Math.round((completedCount / totalSteps) * 100)}%` }}
                  />
                </div>

                {/* Next step preview */}
                {(() => {
                  const nextPending = primaryRoutine.steps.find((s) => s.status === 'pending');
                  if (!nextPending) return null;
                  return (
                    <div className="mt-3 flex items-center justify-between text-xs text-[#435070] bg-white/65 rounded-xl px-3 py-2">
                      <span>
                        Up next:{' '}
                        <strong className="text-[#1A2645]">
                          “{nextPending.familiarPhrase}”
                        </strong>
                      </span>
                      {nextPending.checklistEnabled && (
                        <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">
                          Checklist on
                        </span>
                      )}
                    </div>
                  );
                })()}

                <button
                  type="button"
                  onClick={() => openRoutine(primaryRoutine)}
                  className="mt-4 w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-base font-bold shadow-md shadow-indigo-600/20 active:scale-[0.98] transition"
                >
                  {completedCount === 0 ? 'Start' : 'Continue'}
                </button>
              </div>
            ) : (
              <div className="rounded-[26px] bg-[#E0F5EB] p-5 border border-emerald-200/70 shadow-xs">
                <div className="text-3xl">🎉</div>
                <h2 className="text-xl font-extrabold mt-2">All done!</h2>
                <p className="text-sm text-emerald-950/80 mt-1">
                  Your {primaryRoutine.title.toLowerCase()} routine is finished. Great pacing,{' '}
                  {state.childProfile.name}!
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => onIncrementMilestone()}
                    className="flex-1 py-3 rounded-2xl bg-emerald-600 text-white text-sm font-bold shadow-xs active:scale-95"
                  >
                    + Add to family goal
                  </button>
                  <button
                    type="button"
                    onClick={() => onResetRoutine(primaryRoutine.id)}
                    className="px-4 py-3 rounded-2xl bg-white text-slate-700 text-sm font-bold border border-emerald-200 active:scale-95"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* For Later tray (if any steps deferred) */}
            {deferredSteps.length > 0 && (
              <div className="rounded-[22px] bg-[#FFF7E2] border border-amber-200 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wide text-amber-900">
                    For later ({deferredSteps.length})
                  </span>
                  <span className="text-[11px] text-amber-800">No rush</span>
                </div>
                {deferredSteps.map((step) => (
                  <div
                    key={step.id}
                    className="flex items-center justify-between gap-2 bg-white/90 rounded-xl p-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1A2645] truncate">
                        “{step.familiarPhrase}”
                      </p>
                      <p className="text-[11px] text-slate-500">{step.title}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onRestoreStep(primaryRoutine.id, step.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold"
                      >
                        Undo
                      </button>
                      <button
                        type="button"
                        onClick={() => openRoutine(primaryRoutine, step.id)}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold"
                      >
                        Do now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Next Up Card */}
            <div className="rounded-[24px] bg-[#E0F5EB] p-4 border border-emerald-200/60 flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-white/90 flex items-center justify-center text-2xl shadow-xs shrink-0">
                {state.myDayPlan.nextUpEmoji}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-base font-extrabold text-[#1A2645]">
                  {state.myDayPlan.nextUpTitle}
                </p>
                <p className="text-xs text-[#2C5243] mt-0.5 leading-snug">
                  {state.myDayPlan.nextUpDetail}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleRead(`${state.myDayPlan.nextUpTitle}. ${state.myDayPlan.nextUpDetail}`)
                }
                aria-label="Listen to next up"
                className="w-9 h-9 rounded-full bg-white text-emerald-700 flex items-center justify-center shadow-xs shrink-0 active:scale-95"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            {/* Optional Feelings Check-In */}
            <div className="rounded-[24px] bg-white p-4 border border-slate-200/70 shadow-xs">
              <div className="flex items-center justify-between mb-2.5">
                <p className="text-sm font-bold text-[#1A2645]">How do you feel right now?</p>
                <span className="text-[11px] font-medium text-slate-400">Optional</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {FEELING_CHOICES.map((f) => {
                  const selected = latestFeeling?.label === f.label;
                  return (
                    <button
                      key={f.label}
                      type="button"
                      onClick={() => onLogFeeling(f.emoji, f.label)}
                      className={`flex flex-col items-center py-2.5 px-1 rounded-2xl border transition active:scale-95 ${
                        selected
                          ? 'bg-indigo-50 border-indigo-300 text-indigo-900 shadow-xs'
                          : 'bg-[#FAF7F2] border-transparent text-slate-700 hover:bg-slate-100/80'
                      }`}
                    >
                      <span className="text-xl">{f.emoji}</span>
                      <span className="text-[10px] font-bold mt-1">{f.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* "Something we can do together now" (ordinary meaningful wins) */}
            <div className="rounded-[24px] bg-white p-4 border border-slate-200/70 shadow-xs">
              <div className="flex items-center gap-3">
                <StepIllustration artworkKey="grocery" size="sm" />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    {state.familyMilestone.title}
                  </span>
                  <p className="text-sm font-extrabold text-[#1A2645] leading-snug mt-0.5">
                    {state.familyMilestone.subtitle}
                  </p>
                  <div className="mt-2 flex items-center gap-1.5">
                    {Array.from({ length: state.familyMilestone.targetCount }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`h-2 flex-1 rounded-full ${
                          idx < state.familyMilestone.currentCount
                            ? 'bg-emerald-500'
                            : 'bg-slate-200'
                        }`}
                      />
                    ))}
                    <span className="text-[11px] font-bold text-emerald-700 ml-1">
                      {state.familyMilestone.currentCount}/{state.familyMilestone.targetCount}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : tab === 'myday' ? (
          /* ================= MY DAY TAB ================= */
          <div className="space-y-4 animate-fade">
            <div className="pt-1">
              <h1 className="text-[28px] font-extrabold tracking-tight">My day</h1>
              <p className="text-xs font-medium text-[#586580]">
                Tap any part of your day to see your steps
              </p>
            </div>

            {/* Highlighted Schedule Change */}
            <div
              className={`rounded-[24px] p-4 border shadow-xs ${
                state.myDayPlan.departureChange.active
                  ? 'bg-[#FFF3D6] border-amber-300'
                  : 'bg-[#EBE6FA] border-indigo-200/50'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <StepIllustration artworkKey="grandma_car" size="sm" />
                <div className="flex-1">
                  <span className="inline-block rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                    {state.myDayPlan.departureChange.active
                      ? state.myDayPlan.departureChange.badge
                      : 'After-school pickup'}
                  </span>
                  <p className="text-base font-extrabold mt-1">
                    {state.myDayPlan.departureChange.title}
                  </p>
                  <p className="text-xs text-[#424E6C] mt-0.5 leading-snug">
                    {state.myDayPlan.departureChange.detail}
                  </p>
                </div>
              </div>
            </div>

            {/* Visual Day Routine Blocks */}
            <div className="space-y-3">
              {state.routines.map((routine) => {
                const done = routine.steps.filter((s) => s.status === 'done').length;
                const bg =
                  routine.accent === 'mint'
                    ? 'bg-[#E0F5EB] border-emerald-200/60'
                    : routine.accent === 'butter'
                    ? 'bg-[#FFF3D6] border-amber-200/70'
                    : 'bg-[#EBE6FA] border-indigo-200/60';

                const summaryText =
                  routine.id === 'morning'
                    ? state.myDayPlan.morningSummary
                    : routine.id === 'after_school'
                    ? state.myDayPlan.afterSchoolSummary
                    : state.myDayPlan.eveningSummary;

                return (
                  <button
                    key={routine.id}
                    type="button"
                    onClick={() => openRoutine(routine)}
                    className={`w-full text-left rounded-[24px] p-4 border shadow-xs active:scale-[0.99] transition ${bg}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{routine.emoji}</span>
                          <span className="text-[11px] font-bold text-slate-600">
                            {routine.periodLabel}
                          </span>
                        </div>
                        <h3 className="text-lg font-extrabold mt-1">{routine.title}</h3>
                        <p className="text-xs text-[#435070] mt-0.5">{summaryText}</p>
                      </div>
                      <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-[#1A2645] shrink-0">
                        {done}/{routine.steps.length} done
                      </span>
                    </div>

                    {/* Step mini chips */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {routine.steps.map((s) => (
                        <span
                          key={s.id}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            s.status === 'done'
                              ? 'bg-emerald-600/15 text-emerald-900 line-through'
                              : s.status === 'later'
                              ? 'bg-amber-200/80 text-amber-950'
                              : 'bg-white/85 text-[#1A2645]'
                          }`}
                        >
                          {s.status === 'done' && <Check className="w-3 h-3" />}
                          {s.familiarPhrase}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Things we can do together now */}
            <div className="rounded-[24px] bg-white p-4 border border-slate-200/70 shadow-xs">
              <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 mb-2">
                Proud moments together ✨
              </p>
              <ul className="space-y-1.5">
                {state.familyMilestone.recentWins.map((win, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-[#2B3757]">
                    <span className="text-emerald-500 font-bold mt-0.5">✓</span>
                    <span>{win}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          /* ================= HELP TAB ================= */
          <div className="space-y-4 animate-fade">
            <div className="pt-1">
              <h1 className="text-[28px] font-extrabold tracking-tight">What do you need?</h1>
              <p className="text-xs font-medium text-[#586580]">
                Tap a picture to show someone nearby or tell {state.childProfile.caregiverName} &{' '}
                {state.childProfile.partnerName}
              </p>
            </div>

            {sentBanner && (
              <div className="rounded-2xl bg-emerald-600 text-white px-4 py-3 text-xs font-bold shadow-sm animate-fade">
                {sentBanner}
              </div>
            )}

            {queuedOfflineCount > 0 && (
              <div className="rounded-2xl bg-amber-100 border border-amber-300 px-3.5 py-2.5 text-xs font-semibold text-amber-950 flex items-center gap-2">
                <WifiOff className="w-4 h-4 shrink-0" />
                <span>
                  {queuedOfflineCount} help message{queuedOfflineCount > 1 ? 's' : ''} saved
                  offline — will send automatically when reconnected.
                </span>
              </div>
            )}

            {/* 5 Large Tap-Target Picture/Phrase Cards */}
            <div className="space-y-2.5">
              {HELP_NEEDS.map((need) => {
                const bg =
                  need.tint === 'mint'
                    ? 'bg-[#E0F5EB] border-emerald-200/70'
                    : need.tint === 'butter'
                    ? 'bg-[#FFF3D6] border-amber-200/80'
                    : need.tint === 'peach'
                    ? 'bg-[#FFE8DC] border-orange-200/70'
                    : 'bg-[#EBE6FA] border-indigo-200/70';

                return (
                  <div
                    key={need.id}
                    className={`rounded-[22px] p-3 border shadow-xs flex items-center gap-3 ${bg}`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setShowCard({ emoji: need.emoji, text: need.text });
                        handleRead(need.text);
                      }}
                      className="flex-1 flex items-center gap-3 text-left min-h-[46px] active:scale-[0.98] transition"
                    >
                      <span className="w-11 h-11 rounded-2xl bg-white/90 flex items-center justify-center text-2xl shadow-xs shrink-0">
                        {need.emoji}
                      </span>
                      <span className="text-[16px] font-extrabold text-[#1A2645] leading-tight">
                        {need.text}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => triggerSendHelp(need.emoji, need.text)}
                      aria-label={`Send "${need.text}" to caregiver`}
                      className="shrink-0 px-3 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1 shadow-xs active:scale-95"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Send
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Custom Text / Voice Message */}
            <div className="rounded-[24px] bg-white p-4 border border-slate-200/80 shadow-xs space-y-2.5">
              <label className="block text-xs font-bold text-slate-600">
                Or say / type something else
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customHelpText}
                  onChange={(e) => setCustomHelpText(e.target.value)}
                  placeholder="Type what you need…"
                  className="flex-1 rounded-xl bg-[#FAF7F2] border border-slate-200 px-3.5 py-2.5 text-sm text-[#1A2645] focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
                <button
                  type="button"
                  onClick={handleVoiceHelp}
                  aria-label="Speak custom message"
                  className={`w-11 h-11 rounded-xl flex items-center justify-center border shrink-0 transition active:scale-95 ${
                    isListeningMic
                      ? 'bg-rose-500 text-white border-rose-500 animate-speaking'
                      : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={!customHelpText.trim()}
                  onClick={() => {
                    setShowCard({ emoji: '💬', text: customHelpText.trim() });
                    handleRead(customHelpText.trim());
                  }}
                  className="py-2.5 rounded-xl bg-slate-900 disabled:opacity-35 text-white text-xs font-bold active:scale-95"
                >
                  Show someone
                </button>
                <button
                  type="button"
                  disabled={!customHelpText.trim()}
                  onClick={() => {
                    triggerSendHelp('💬', customHelpText.trim());
                    setCustomHelpText('');
                  }}
                  className="py-2.5 rounded-xl bg-indigo-600 disabled:opacity-35 text-white text-xs font-bold active:scale-95"
                >
                  Send to Parent
                </button>
              </div>
            </div>

            {/* Recent Help & Caregiver Replies */}
            {state.helpRequests.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 px-1">
                  Recent messages
                </p>
                {state.helpRequests.slice(0, 4).map((req) => (
                  <div
                    key={req.id}
                    className="rounded-2xl bg-white p-3.5 border border-slate-200/70 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-[#1A2645]">
                        {req.emoji} {req.text}
                      </p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          req.status === 'replied'
                            ? 'bg-emerald-100 text-emerald-800'
                            : req.status === 'queued_offline'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-indigo-100 text-indigo-800'
                        }`}
                      >
                        {req.status === 'replied'
                          ? 'Replied'
                          : req.status === 'queued_offline'
                          ? 'Offline queue'
                          : 'Sent'}
                      </span>
                    </div>
                    {req.reply && (
                      <div className="rounded-xl bg-[#EBE6FA]/80 px-3 py-2 flex items-center justify-between gap-2">
                        <p className="text-xs text-[#1A2645]">
                          <strong>{req.reply.from}:</strong> {req.reply.text}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleRead(req.reply!.text)}
                          className="shrink-0 w-7 h-7 rounded-full bg-white text-indigo-700 flex items-center justify-center shadow-xs"
                          aria-label="Listen to reply"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Undo Toast for "Do later" */}
      {undoToast && (
        <div className="absolute bottom-[74px] left-4 right-4 z-30 rounded-2xl bg-[#1A2645] text-white px-4 py-3 shadow-xl flex items-center justify-between gap-3 animate-sheet">
          <p className="text-xs font-medium truncate">
            Moved <strong>{undoToast.title}</strong> to For later
          </p>
          <button
            type="button"
            onClick={() => {
              onRestoreStep(undoToast.routineId, undoToast.stepId);
              if (activeRoutineId === undoToast.routineId) {
                setActiveStepId(undoToast.stepId);
              }
              setUndoToast(null);
            }}
            className="shrink-0 rounded-lg bg-amber-300 px-3 py-1 text-xs font-extrabold text-slate-900"
          >
            Undo
          </button>
        </div>
      )}

      {/* Bottom iOS Child Tab Bar */}
      <nav className="shrink-0 grid grid-cols-3 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-2 pt-2 pb-1.5 z-20">
        {(
          [
            { id: 'today', label: 'Today', icon: Home },
            { id: 'myday', label: 'My Day', icon: Calendar },
            { id: 'help', label: 'Help', icon: Hand },
          ] as const
        ).map(({ id, label, icon: Icon }) => {
          const active = tab === id && !activeRoutine;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveRoutineId(null);
                setActiveStepId(null);
                setTab(id);
              }}
              className={`flex flex-col items-center justify-center py-1 rounded-xl transition ${
                active ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'stroke-[2.5]' : 'stroke-[2]'}`} />
              <span className="text-[11px] font-bold mt-0.5">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Full-Screen "Show Someone" Modal */}
      {showCard && (
        <div className="absolute inset-0 z-40 bg-[#FAF7F2] flex flex-col justify-between p-6 text-center animate-sheet">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full">
              Show someone nearby
            </span>
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setShowCard(null);
              }}
              className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="my-auto rounded-[32px] bg-[#EBE6FA] border-2 border-indigo-200 p-8 shadow-sm">
            <div className="text-6xl mb-4">{showCard.emoji}</div>
            <p className="text-[28px] leading-tight font-extrabold text-[#1A2645]">
              {showCard.text}
            </p>
            <p className="text-xs font-semibold text-indigo-700 mt-4">
              {state.childProfile.name} is showing you this message
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => handleRead(showCard.text)}
              className="w-full py-3.5 rounded-2xl bg-white border border-indigo-200 text-indigo-700 font-bold text-base flex items-center justify-center gap-2 shadow-xs"
            >
              <Volume2 className="w-5 h-5" />
              Listen aloud
            </button>
            <button
              type="button"
              onClick={() => {
                triggerSendHelp(showCard.emoji, showCard.text, showCard.stepTitle);
                setShowCard(null);
              }}
              className="w-full py-3.5 rounded-2xl bg-indigo-600 text-white font-bold text-base flex items-center justify-center gap-2 shadow-md"
            >
              <Send className="w-4 h-4" />
              Also send to {state.childProfile.caregiverName} & {state.childProfile.partnerName}
            </button>
          </div>
        </div>
      )}

      {/* Caregiver PIN Sheet (1234) */}
      {pinModalOpen && (
        <div className="absolute inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-end justify-center animate-fade">
          <div className="w-full rounded-t-[30px] bg-[#FAF7F2] p-5 pb-7 shadow-2xl animate-sheet">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#1A2645]">Adult demo controls</h3>
                <p className="text-xs text-slate-500">Enter PIN 1234 to switch child flows</p>
              </div>
              <button
                type="button"
                onClick={() => setPinModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* PIN Dots */}
            <div className="flex justify-center gap-3 my-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`w-3.5 h-3.5 rounded-full transition ${
                    pinError
                      ? 'bg-rose-500'
                      : i < pinInput.length
                      ? 'bg-indigo-600 scale-110'
                      : 'bg-slate-300'
                  }`}
                />
              ))}
            </div>
            {pinError && (
              <p className="text-center text-xs font-bold text-rose-600 -mt-2 mb-2">
                Try 1234 for the demo
              </p>
            )}

            <div className="grid grid-cols-3 gap-2 max-w-[240px] mx-auto">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((key, idx) =>
                key === '' ? (
                  <div key={`spacer-${idx}`} />
                ) : (
                  <button
                    key={`pin-${key}`}
                    type="button"
                    onClick={() =>
                      key === '⌫'
                        ? setPinInput((p) => p.slice(0, -1))
                        : handlePinDigit(key)
                    }
                    className="h-12 rounded-2xl bg-white border border-slate-200/90 text-lg font-bold text-[#1A2645] shadow-xs active:bg-indigo-50 active:scale-95 transition"
                  >
                    {key}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {/* Child App Adult Demo Controls Sheet (after PIN 1234 — standalone Child app only!) */}
      {adultDemoSheetOpen && (
        <div className="absolute inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-end justify-center animate-fade">
          <div className="w-full rounded-t-[30px] bg-[#FAF7F2] p-5 pb-7 shadow-2xl space-y-4 animate-sheet">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700">
                  Cove Child · Demo Controls
                </span>
                <h3 className="text-base font-extrabold text-[#1A2645]">
                  Try different child flows
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAdultDemoSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'morning', label: '☀️ Morning' },
                  { id: 'changed_departure', label: '🚙 Changed departure' },
                  { id: 'after_school', label: '🎧 After school' },
                  { id: 'bedtime_story', label: '🌙 Bedtime story' },
                ] as const
              ).map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    onSelectScenario(sc.id);
                    setAdultDemoSheetOpen(false);
                  }}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border text-left transition ${
                    state.activeScenario === sc.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-[#1A2645] border-slate-200'
                  }`}
                >
                  {sc.label}
                </button>
              ))}
            </div>

            <div className="space-y-2 pt-1 border-t border-slate-200/80">
              <button
                type="button"
                onClick={() => {
                  onSimulateCaregiverReply();
                  setAdultDemoSheetOpen(false);
                }}
                className="w-full py-2.5 px-3.5 rounded-xl bg-[#EBE6FA] text-indigo-950 text-xs font-extrabold text-left flex items-center justify-between"
              >
                <span>💜 Simulate incoming caregiver reply</span>
                <Sparkles className="w-4 h-4 text-indigo-600" />
              </button>

              <button
                type="button"
                onClick={() => onToggleOffline()}
                className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-extrabold text-left flex items-center justify-between border ${
                  state.isOffline
                    ? 'bg-amber-100 border-amber-300 text-amber-950'
                    : 'bg-white border-slate-200 text-[#1A2645]'
                }`}
              >
                <span>
                  {state.isOffline
                    ? '📡 Offline mode is ON (tap to reconnect)'
                    : '📡 Simulate Offline mode'}
                </span>
                <WifiOff className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  setAdultDemoSheetOpen(false);
                }}
                className="w-full py-2.5 px-3.5 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-bold text-left flex items-center justify-between"
              >
                <span>Reset child demo progress</span>
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
