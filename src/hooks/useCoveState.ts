import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AppState,
  CaptureDraftResult,
  CareFollowUp,
  Routine,
  RoutineStep,
  ScenarioId,
  SuggestedActionType,
} from '../types';
import {
  applyScenarioPreset,
  createInitialState,
  STORAGE_KEY,
} from '../data/seedData';

const SYNC_CHANNEL = 'cove_separate_apps_sync_v1';

function loadState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && parsed.version === 1 && Array.isArray(parsed.routines)) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return createInitialState();
}

export function useCoveState() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [toast, setToast] = useState<string | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const isRemoteUpdateRef = useRef(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 3200);
  }, []);

  // Persist locally & broadcast to the sibling standalone app (Child <-> Parent) if open in another window/tab
  useEffect(() => {
    if (isRemoteUpdateRef.current) {
      isRemoteUpdateRef.current = false;
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
    try {
      channelRef.current?.postMessage({ type: 'STATE_SYNC', state });
    } catch {
      // ignore
    }
  }, [state]);

  // Listen for live updates from the other standalone iPhone app window/tab
  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel(SYNC_CHANNEL);
        channelRef.current = channel;
        channel.onmessage = (event) => {
          if (event.data?.type === 'STATE_SYNC' && event.data.state) {
            isRemoteUpdateRef.current = true;
            setState(event.data.state as AppState);
          }
        };
      } catch {
        // BroadcastChannel may be unavailable on file:// in some browsers
      }
    }

    const onStorage = (ev: StorageEvent) => {
      if (ev.key === STORAGE_KEY && ev.newValue) {
        try {
          const next = JSON.parse(ev.newValue) as AppState;
          if (next && next.version === 1) {
            isRemoteUpdateRef.current = true;
            setState(next);
          }
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      channel?.close();
      channelRef.current = null;
    };
  }, []);

  // ================= SCENARIO, OFFLINE & RESET =================
  const selectScenario = (scenario: ScenarioId) => {
    setState((prev) => applyScenarioPreset(prev, scenario));
    const labels: Record<ScenarioId, string> = {
      morning: 'Morning routine',
      changed_departure: 'Changed departure',
      after_school: 'After school',
      bedtime_story: 'Bedtime story',
    };
    showToast(`Scenario: ${labels[scenario]}`);
  };

  const toggleOffline = () => {
    setState((prev) => {
      const nextOffline = !prev.isOffline;
      const updatedHelp = !nextOffline
        ? prev.helpRequests.map((h) =>
            h.status === 'queued_offline' ? { ...h, status: 'sent' as const } : h
          )
        : prev.helpRequests;
      const synced = !nextOffline
        ? prev.helpRequests.filter((h) => h.status === 'queued_offline').length
        : 0;
      if (synced > 0) {
        showToast(`Synced ${synced} offline help message${synced > 1 ? 's' : ''}!`);
      } else {
        showToast(nextOffline ? 'Offline mode ON' : 'Back online');
      }
      return {
        ...prev,
        isOffline: nextOffline,
        helpRequests: updatedHelp,
      };
    });
  };

  const resetDemo = () => {
    const fresh = createInitialState();
    setState(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    showToast('Reset to fresh demo data');
  };

  // ================= CHILD ACTIONS =================
  const completeStep = (routineId: Routine['id'], stepId: string) => {
    setState((prev) => ({
      ...prev,
      routines: prev.routines.map((r) =>
        r.id !== routineId
          ? r
          : {
              ...r,
              steps: r.steps.map((s) => (s.id === stepId ? { ...s, status: 'done' } : s)),
            }
      ),
    }));
  };

  const deferStep = (routineId: Routine['id'], stepId: string) => {
    setState((prev) => ({
      ...prev,
      routines: prev.routines.map((r) =>
        r.id !== routineId
          ? r
          : {
              ...r,
              steps: r.steps.map((s) => (s.id === stepId ? { ...s, status: 'later' } : s)),
            }
      ),
    }));
  };

  const restoreStep = (routineId: Routine['id'], stepId: string) => {
    setState((prev) => ({
      ...prev,
      routines: prev.routines.map((r) =>
        r.id !== routineId
          ? r
          : {
              ...r,
              steps: r.steps.map((s) => (s.id === stepId ? { ...s, status: 'pending' } : s)),
            }
      ),
    }));
  };

  const resetRoutine = (routineId: Routine['id']) => {
    setState((prev) => ({
      ...prev,
      routines: prev.routines.map((r) =>
        r.id !== routineId
          ? r
          : {
              ...r,
              steps: r.steps.map((s) => ({
                ...s,
                status: 'pending',
                checklist: s.checklist.map((c) => ({ ...c, checked: false })),
              })),
            }
      ),
    }));
  };

  const toggleChecklistItem = (routineId: Routine['id'], stepId: string, itemId: string) => {
    setState((prev) => ({
      ...prev,
      routines: prev.routines.map((r) =>
        r.id !== routineId
          ? r
          : {
              ...r,
              steps: r.steps.map((s) =>
                s.id !== stepId
                  ? s
                  : {
                      ...s,
                      checklist: s.checklist.map((c) =>
                        c.id === itemId ? { ...c, checked: !c.checked } : c
                      ),
                    }
              ),
            }
      ),
    }));
  };

  const logFeeling = (emoji: string, label: string) => {
    setState((prev) => ({
      ...prev,
      feelingsLog: [
        { id: `f-${Date.now()}`, emoji, label, timestamp: 'Just now' },
        ...prev.feelingsLog,
      ].slice(0, 12),
    }));
  };

  const sendHelpRequest = (emoji: string, text: string, contextStepTitle?: string) => {
    setState((prev) => {
      const newReq = {
        id: `hr-${Date.now()}`,
        emoji,
        text,
        contextStepTitle,
        timestamp: 'Just now',
        status: prev.isOffline ? ('queued_offline' as const) : ('sent' as const),
      };

      const childJournalNote = {
        id: `j-${Date.now()}`,
        isoDate: new Date().toISOString().slice(0, 10),
        dateLabel: `Today · ${new Date().toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
        })}`,
        observer: `${prev.childProfile.name} (Child app)`,
        rawNote: `${prev.childProfile.name} tapped "${text}"${
          contextStepTitle ? ` during step "${contextStepTitle}"` : ' on the Help screen'
        }.`,
        whatNoticed: contextStepTitle
          ? `Asked for support during "${contextStepTitle}".`
          : `Shared a need from the Help screen.`,
        childCommunicated: `Tapped "${text}"`,
        tags: contextStepTitle ? ['morning-routine', 'communication'] : ['communication', 'sensory'],
        attachments: [],
        sharedWith: [
          `${prev.childProfile.caregiverName} (Mom)`,
          `${prev.childProfile.partnerName} (Dad)`,
        ],
        includeInVisitPrep: false,
      };

      return {
        ...prev,
        helpRequests: [newReq, ...prev.helpRequests],
        journalEntries: [childJournalNote, ...prev.journalEntries],
      };
    });
  };

  const incrementMilestone = () => {
    setState((prev) => ({
      ...prev,
      familyMilestone: {
        ...prev.familyMilestone,
        currentCount: Math.min(
          prev.familyMilestone.targetCount,
          prev.familyMilestone.currentCount + 1
        ),
      },
    }));
  };

  // ================= PARENT ACTIONS =================
  const replyToHelp = (helpId: string, replyText: string) => {
    setState((prev) => ({
      ...prev,
      helpRequests: prev.helpRequests.map((h) =>
        h.id !== helpId
          ? h
          : {
              ...h,
              status: 'replied',
              reply: {
                from: `${prev.childProfile.caregiverName} (Mom)`,
                text: replyText,
                timestamp: 'Just now',
              },
            }
      ),
    }));
    showToast(`Reply sent to ${state.childProfile.name}`);
  };

  const sendDirectEncouragement = (text: string) => {
    setState((prev) => ({
      ...prev,
      helpRequests: [
        {
          id: `hr-enc-${Date.now()}`,
          emoji: '💜',
          text: 'Calm check-in from caregiver',
          timestamp: 'Just now',
          status: 'replied',
          reply: {
            from: `${prev.childProfile.caregiverName} (Mom)`,
            text,
            timestamp: 'Just now',
          },
        },
        ...prev.helpRequests,
      ],
    }));
    showToast(`Sent calm message to ${state.childProfile.name}`);
  };

  /** Helpful when testing the standalone Child app solo without the Parent app open */
  const simulateCaregiverReply = () => {
    setState((prev) => {
      const pending = prev.helpRequests.find((h) => h.status === 'sent');
      if (pending) {
        return {
          ...prev,
          helpRequests: prev.helpRequests.map((h) =>
            h.id !== pending.id
              ? h
              : {
                  ...h,
                  status: 'replied',
                  reply: {
                    from: `${prev.childProfile.caregiverName} (Mom)`,
                    text: 'I hear you — I’m coming right now 💜',
                    timestamp: 'Just now',
                  },
                }
          ),
        };
      }
      return {
        ...prev,
        helpRequests: [
          {
            id: `hr-sim-${Date.now()}`,
            emoji: '💜',
            text: 'Check-in from Mom',
            timestamp: 'Just now',
            status: 'replied',
            reply: {
              from: `${prev.childProfile.caregiverName} (Mom)`,
              text: 'You are doing awesome this morning, Alex! 💜',
              timestamp: 'Just now',
            },
          },
          ...prev.helpRequests,
        ],
      };
    });
    showToast('Simulated caregiver reply arrived');
  };

  /** Helpful when testing the standalone Parent app solo without the Child app open */
  const simulateChildHelpPing = () => {
    sendHelpRequest('✋', 'I need help with this step: Pack my bag', 'Pack my bag');
    showToast('Simulated help ping from Alex arrived');
  };

  const saveCaptureDraft = (draft: CaptureDraftResult) => {
    setState((prev) => {
      const next = { ...prev };
      const todayIso = new Date().toISOString().slice(0, 10);
      const timeStr = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

      if (draft.journalDraft.enabled) {
        const entry = {
          id: `j-${Date.now()}`,
          isoDate: todayIso,
          dateLabel: `Today · ${timeStr}`,
          observer: draft.observer,
          rawNote: draft.rawNote,
          whatNoticed: draft.journalDraft.whatNoticed,
          childCommunicated: draft.journalDraft.childCommunicated || undefined,
          parentWondered: draft.journalDraft.parentWondered || undefined,
          questionForProvider: draft.journalDraft.questionForProvider || undefined,
          tags: draft.journalDraft.tags,
          attachments: [],
          sharedWith: [],
          includeInVisitPrep: Boolean(draft.visitQuestionDraft?.enabled),
        };
        next.journalEntries = [entry, ...prev.journalEntries];
      }

      if (draft.scheduleUpdateDraft?.enabled) {
        next.myDayPlan = {
          ...prev.myDayPlan,
          afterSchoolSummary: draft.scheduleUpdateDraft.detail,
          departureChange: {
            ...prev.myDayPlan.departureChange,
            active: true,
            badge: 'Updated plan today',
            title: draft.scheduleUpdateDraft.title,
            detail: draft.scheduleUpdateDraft.detail,
            who: draft.scheduleUpdateDraft.who,
          },
        };
      }

      if (draft.partnerHandoffDraft?.enabled) {
        next.partnerHandoffs = [
          {
            id: `ho-${Date.now()}`,
            timestamp: `Today · ${timeStr}`,
            from: draft.observer.split(' ')[0],
            to: draft.partnerHandoffDraft.to,
            summary: draft.partnerHandoffDraft.summary,
            actionItems: draft.partnerHandoffDraft.actionItems,
            acknowledged: false,
          },
          ...prev.partnerHandoffs,
        ];
      }

      if (draft.visitQuestionDraft?.enabled && draft.visitQuestionDraft.question.trim()) {
        const q = draft.visitQuestionDraft.question.trim();
        if (!prev.visitPrep.mainQuestions.includes(q)) {
          next.visitPrep = {
            ...prev.visitPrep,
            mainQuestions: [q, ...prev.visitPrep.mainQuestions],
          };
        }
      }

      return next;
    });
    showToast('Update organized & saved');
  };

  const acknowledgeHandoff = (handoffId: string) => {
    setState((prev) => ({
      ...prev,
      partnerHandoffs: prev.partnerHandoffs.map((h) =>
        h.id === handoffId ? { ...h, acknowledged: !h.acknowledged } : h
      ),
    }));
  };

  const toggleVisitPrepEntry = (entryId: string) => {
    setState((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.map((e) =>
        e.id === entryId ? { ...e, includeInVisitPrep: !e.includeInVisitPrep } : e
      ),
    }));
  };

  const shareEntry = (entryId: string, recipient: string) => {
    setState((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.map((e) =>
        e.id === entryId && !e.sharedWith.includes(recipient)
          ? { ...e, sharedWith: [...e.sharedWith, recipient] }
          : e
      ),
    }));
  };

  const updateVisitPrep = (patch: Partial<AppState['visitPrep']>) => {
    setState((prev) => ({
      ...prev,
      visitPrep: { ...prev.visitPrep, ...patch },
    }));
  };

  const addFollowUp = (item: Omit<CareFollowUp, 'id'>) => {
    setState((prev) => ({
      ...prev,
      followUps: [{ ...item, id: `fu-${Date.now()}` }, ...prev.followUps],
    }));
  };

  const cycleFollowUpStatus = (id: string) => {
    const order: CareFollowUp['status'][] = ['open', 'waiting', 'done'];
    setState((prev) => ({
      ...prev,
      followUps: prev.followUps.map((f) => {
        if (f.id !== id) return f;
        const nextIdx = (order.indexOf(f.status) + 1) % order.length;
        return { ...f, status: order[nextIdx] };
      }),
    }));
  };

  const updateStep = (routineId: Routine['id'], stepId: string, patch: Partial<RoutineStep>) => {
    setState((prev) => ({
      ...prev,
      routines: prev.routines.map((r) =>
        r.id !== routineId
          ? r
          : {
              ...r,
              steps: r.steps.map((s) => (s.id === stepId ? { ...s, ...patch } : s)),
            }
      ),
    }));
  };

  const moveStep = (routineId: Routine['id'], stepId: string, direction: 'up' | 'down') => {
    setState((prev) => ({
      ...prev,
      routines: prev.routines.map((r) => {
        if (r.id !== routineId) return r;
        const idx = r.steps.findIndex((s) => s.id === stepId);
        if (idx === -1) return r;
        const target = direction === 'up' ? idx - 1 : idx + 1;
        if (target < 0 || target >= r.steps.length) return r;
        const copy = [...r.steps];
        const [moved] = copy.splice(idx, 1);
        copy.splice(target, 0, moved);
        return { ...r, steps: copy };
      }),
    }));
  };

  const addStep = (routineId: Routine['id'], step: Omit<RoutineStep, 'id'>) => {
    setState((prev) => ({
      ...prev,
      routines: prev.routines.map((r) =>
        r.id !== routineId
          ? r
          : { ...r, steps: [...r.steps, { ...step, id: `step-${Date.now()}` }] }
      ),
    }));
    showToast(`Added "${step.familiarPhrase}" to routine`);
  };

  const deleteStep = (routineId: Routine['id'], stepId: string) => {
    setState((prev) => ({
      ...prev,
      routines: prev.routines.map((r) =>
        r.id !== routineId
          ? r
          : { ...r, steps: r.steps.filter((s) => s.id !== stepId) }
      ),
    }));
  };

  const updateDepartureChange = (patch: Partial<AppState['myDayPlan']['departureChange']>) => {
    setState((prev) => ({
      ...prev,
      myDayPlan: {
        ...prev.myDayPlan,
        departureChange: { ...prev.myDayPlan.departureChange, ...patch },
      },
    }));
  };

  const updateCommunicationProfile = (
    patch: Partial<AppState['childProfile']['communicationProfile']>
  ) => {
    setState((prev) => ({
      ...prev,
      childProfile: {
        ...prev.childProfile,
        communicationProfile: {
          ...prev.childProfile.communicationProfile,
          ...patch,
        },
      },
    }));
  };

  const implementSuggestion = (insightId: string, actionType: SuggestedActionType) => {
    setState((prev) => {
      const targetInsight = prev.insights.find((i) => i.id === insightId);
      const nextApplied = !Boolean(targetInsight?.suggestedAction?.applied);
      let updatedRoutines = prev.routines;

      if (actionType === 'enable_bag_checklist') {
        updatedRoutines = prev.routines.map((r) =>
          r.id !== 'morning'
            ? r
            : {
                ...r,
                steps: r.steps.map((s) =>
                  s.id === 'm-bag' ? { ...s, checklistEnabled: nextApplied } : s
                ),
              }
        );
      } else if (actionType === 'swap_breakfast_brush') {
        updatedRoutines = prev.routines.map((r) => {
          if (r.id !== 'morning') return r;
          const bIdx = r.steps.findIndex((s) => s.id === 'm-breakfast');
          const tIdx = r.steps.findIndex((s) => s.id === 'm-teeth');
          if (bIdx === -1 || tIdx === -1) return r;
          const copy = [...r.steps];
          const temp = copy[bIdx];
          copy[bIdx] = copy[tIdx];
          copy[tIdx] = temp;
          return { ...r, steps: copy };
        });
      } else if (actionType === 'add_headphones_step') {
        updatedRoutines = prev.routines.map((r) => {
          if (r.id !== 'morning') return r;
          const exists = r.steps.some((s) => s.id === 'm-headphones');
          if (nextApplied && !exists) {
            return {
              ...r,
              steps: [
                ...r.steps,
                {
                  id: 'm-headphones',
                  title: 'Pack quiet headphones',
                  familiarPhrase: 'Quiet ears in bag',
                  detail: 'Tuck your soft headphones in the front pocket just in case.',
                  artworkKey: 'headphones',
                  showMeHowTip: 'Fold them gently so they fit right next to your folder.',
                  checklistEnabled: false,
                  checklist: [],
                  status: 'pending',
                },
              ],
            };
          }
          if (!nextApplied && exists) {
            return { ...r, steps: r.steps.filter((s) => s.id !== 'm-headphones') };
          }
          return r;
        });
      }

      const updatedInsights = prev.insights.map((ins) =>
        ins.id === insightId && ins.suggestedAction
          ? {
              ...ins,
              suggestedAction: { ...ins.suggestedAction, applied: nextApplied },
            }
          : ins
      );

      return {
        ...prev,
        routines: updatedRoutines,
        insights: updatedInsights,
      };
    });
    showToast('Pushed update to Alex’s Child app!');
  };

  const saveCorrection = (insightId: string, correction: string) => {
    setState((prev) => ({
      ...prev,
      insights: prev.insights.map((i) =>
        i.id === insightId ? { ...i, parentCorrection: correction || undefined } : i
      ),
    }));
  };

  const addQuestionToVisitPrep = (question: string) => {
    setState((prev) => {
      if (prev.visitPrep.mainQuestions.includes(question)) return prev;
      return {
        ...prev,
        visitPrep: {
          ...prev.visitPrep,
          mainQuestions: [...prev.visitPrep.mainQuestions, question],
        },
      };
    });
    showToast('Added question to 1-Page Visit Brief');
  };

  return {
    state,
    toast,
    selectScenario,
    toggleOffline,
    resetDemo,
    completeStep,
    deferStep,
    restoreStep,
    resetRoutine,
    toggleChecklistItem,
    logFeeling,
    sendHelpRequest,
    incrementMilestone,
    replyToHelp,
    sendDirectEncouragement,
    simulateCaregiverReply,
    simulateChildHelpPing,
    saveCaptureDraft,
    acknowledgeHandoff,
    toggleVisitPrepEntry,
    shareEntry,
    updateVisitPrep,
    addFollowUp,
    cycleFollowUpStatus,
    updateStep,
    moveStep,
    addStep,
    deleteStep,
    updateDepartureChange,
    updateCommunicationProfile,
    implementSuggestion,
    saveCorrection,
    addQuestionToVisitPrep,
  };
}
