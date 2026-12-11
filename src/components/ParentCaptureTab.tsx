import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  HeartHandshake,
  Mic,
  Send,
  Sparkles,
  Square,
  Users,
  Wand2,
  WifiOff,
  X,
} from 'lucide-react';
import type { AppState, CaptureDraftResult } from '../types';
import { QUICK_CAREGIVER_REPLIES } from '../data/seedData';
import { parseQuickCapture, VOICE_DEMO_SAMPLES } from '../utils/smartCaptureParser';
import { startVoiceDictation, type SpeechRecognitionHandle } from '../utils/speech';

interface ParentCaptureTabProps {
  state: AppState;
  onReplyToHelp: (helpId: string, replyText: string) => void;
  onSaveCaptureDraft: (draft: CaptureDraftResult) => void;
  onAcknowledgeHandoff: (handoffId: string) => void;
  onOpenHelpNow: () => void;
}

export const ParentCaptureTab: React.FC<ParentCaptureTabProps> = ({
  state,
  onReplyToHelp,
  onSaveCaptureDraft,
  onAcknowledgeHandoff,
  onOpenHelpNow,
}) => {
  const [observer, setObserver] = useState(`${state.childProfile.caregiverName} (Mom)`);
  const [rawNote, setRawNote] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recHandle, setRecHandle] = useState<SpeechRecognitionHandle | null>(null);
  const [draft, setDraft] = useState<CaptureDraftResult | null>(null);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  // Help request custom reply inputs
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const pendingHelp = state.helpRequests.filter((h) => h.status !== 'replied');
  const latestFeeling = state.feelingsLog[0];

  const handleToggleMic = () => {
    if (isRecording) {
      recHandle?.stop();
      setIsRecording(false);
      setRecHandle(null);
      return;
    }

    setIsRecording(true);
    const handle = startVoiceDictation({
      onTranscript: (text) => setRawNote(text),
      onEnd: () => {
        setIsRecording(false);
        setRecHandle(null);
      },
      onError: () => {
        setIsRecording(false);
        setRecHandle(null);
        // Graceful fallback demo dictation so partners testing without mic still experience it
        setRawNote(VOICE_DEMO_SAMPLES[0].transcript);
      },
    });
    if (handle) {
      setRecHandle(handle);
    } else {
      window.setTimeout(() => {
        setRawNote(VOICE_DEMO_SAMPLES[0].transcript);
        setIsRecording(false);
      }, 950);
    }
  };

  const handleOrganize = () => {
    if (!rawNote.trim()) return;
    const parsed = parseQuickCapture(rawNote, observer, state.childProfile.partnerName);
    setDraft(parsed);
  };

  const handleApproveDraft = () => {
    if (!draft) return;
    onSaveCaptureDraft(draft);
    setDraft(null);
    setRawNote('');
    setSavedToast('Saved! Original note, handoff & updates organized.');
    window.setTimeout(() => setSavedToast(null), 4000);
  };

  const copyHandoff = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-4 animate-fade">
      {/* Header + Help Now Button */}
      <div className="flex items-start justify-between gap-2 pt-1">
        <div>
          <h1 className="text-[24px] font-extrabold tracking-tight leading-tight">
            Hi, {state.childProfile.caregiverName}
          </h1>
          <p className="text-xs font-medium text-[#586580]">
            Tell Cove once — find or share when it matters
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenHelpNow}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs font-extrabold text-rose-700 shadow-xs active:scale-95 transition"
        >
          <HeartHandshake className="w-3.5 h-3.5" />
          Help Now
        </button>
      </div>

      {/* Live Child Pulse Strip */}
      <div className="rounded-[20px] bg-white border border-slate-200/80 p-3 flex items-center justify-between gap-2 shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#EBE6FA] flex items-center justify-center text-lg shrink-0">
            {latestFeeling?.emoji || '☀️'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-[#1A2645] truncate">
              {state.childProfile.name}’s morning:{' '}
              {state.routines[0].steps.filter((s) => s.status === 'done').length}/
              {state.routines[0].steps.length} done
            </p>
            <p className="text-[11px] text-slate-500 truncate">
              {latestFeeling
                ? `Checked in: ${latestFeeling.label} (${latestFeeling.timestamp})`
                : 'No feeling check-in yet today'}
            </p>
          </div>
        </div>
        {pendingHelp.length > 0 ? (
          <span className="shrink-0 rounded-full bg-rose-100 text-rose-800 px-2.5 py-1 text-[10px] font-extrabold animate-speaking">
            {pendingHelp.length} help ping{pendingHelp.length > 1 ? 's' : ''}
          </span>
        ) : (
          <span className="shrink-0 rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-1 text-[10px] font-bold">
            Calm
          </span>
        )}
      </div>

      {/* Live Incoming Child Help Requests */}
      {pendingHelp.length > 0 && (
        <div className="space-y-2.5">
          {pendingHelp.map((req) => (
            <div
              key={req.id}
              className="rounded-[24px] bg-[#FFE8DC] border border-orange-300/80 p-4 shadow-sm space-y-2.5 animate-sheet"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{req.emoji}</span>
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-orange-900">
                      {state.childProfile.name} shared just now
                    </p>
                    <p className="text-sm font-extrabold text-[#1A2645] leading-snug">
                      “{req.text}”
                    </p>
                  </div>
                </div>
                {req.status === 'queued_offline' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-950 shrink-0">
                    <WifiOff className="w-3 h-3" />
                    Offline
                  </span>
                )}
              </div>

              {req.status === 'queued_offline' ? (
                <p className="text-[11px] text-amber-900 bg-white/70 rounded-xl px-3 py-2">
                  Saved on {state.childProfile.name}’s device while offline. Turn Offline Mode off
                  to sync &amp; reply!
                </p>
              ) : (
                <>
                  {/* Quick Caregiver Replies */}
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_CAREGIVER_REPLIES.slice(0, 3).map((quick) => (
                      <button
                        key={quick}
                        type="button"
                        onClick={() => onReplyToHelp(req.id, quick)}
                        className="rounded-full bg-white hover:bg-indigo-50 border border-orange-200 px-2.5 py-1 text-[11px] font-bold text-[#1A2645] text-left leading-tight active:scale-95 transition"
                      >
                        {quick}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={replyTexts[req.id] || ''}
                      onChange={(e) =>
                        setReplyTexts((prev) => ({ ...prev, [req.id]: e.target.value }))
                      }
                      placeholder={`Reply to ${state.childProfile.name}…`}
                      className="flex-1 rounded-xl bg-white border border-orange-200 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const txt = (replyTexts[req.id] || '').trim();
                        if (!txt) return;
                        onReplyToHelp(req.id, txt);
                        setReplyTexts((prev) => ({ ...prev, [req.id]: '' }));
                      }}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Send
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {savedToast && (
        <div className="rounded-2xl bg-emerald-600 text-white px-4 py-3 text-xs font-bold flex items-center gap-2 shadow-sm animate-fade">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedToast}</span>
        </div>
      )}

      {/* ================= QUICK CAPTURE ("What did you notice?") ================= */}
      <div className="rounded-[26px] bg-white border border-slate-200/80 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700">
              Speak or type once
            </span>
            <h2 className="text-base font-extrabold text-[#1A2645]">What did you notice?</h2>
          </div>
          <select
            value={observer}
            onChange={(e) => setObserver(e.target.value)}
            aria-label="Observer"
            className="rounded-xl bg-[#FAF7F2] border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-[#1A2645]"
          >
            <option value={`${state.childProfile.caregiverName} (Mom)`}>
              {state.childProfile.caregiverName} (Mom)
            </option>
            <option value={`${state.childProfile.partnerName} (Dad)`}>
              {state.childProfile.partnerName} (Dad)
            </option>
            <option value="Grandma Rose">Grandma Rose</option>
            <option value="Ms. Claire (Teacher)">Ms. Claire (Teacher)</option>
          </select>
        </div>

        <p className="text-[11px] text-slate-500 leading-snug">
          No behavior labels required. Share what happened, what {state.childProfile.name}{' '}
          communicated, or a pickup change — Cove drafts items for you to review.
        </p>

        <textarea
          rows={3}
          value={rawNote}
          onChange={(e) => setRawNote(e.target.value)}
          placeholder="Example: Alex pressed his stomach before lunch and sweated a lot. Remind David to pack headphones tonight and ask Dr. Patel next week…"
          className="w-full rounded-2xl bg-[#FAF7F2] border border-slate-200 p-3 text-xs text-[#1A2645] leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
        />

        {/* One-tap voice sample pills for easy partner testing */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Try a sample update:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {VOICE_DEMO_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  setObserver(sample.observer);
                  setRawNote(sample.transcript);
                  setDraft(null);
                }}
                className="rounded-full bg-[#EBE6FA]/80 hover:bg-[#EBE6FA] px-2.5 py-1 text-[11px] font-bold text-indigo-900 transition active:scale-95"
              >
                ✨ {sample.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2 pt-0.5">
          <button
            type="button"
            onClick={handleToggleMic}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition active:scale-95 ${
              isRecording
                ? 'bg-rose-500 text-white border-rose-500 animate-speaking'
                : 'bg-[#FAF7F2] text-[#1A2645] border-slate-200'
            }`}
          >
            {isRecording ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            {isRecording ? 'Stop' : 'Speak'}
          </button>

          <button
            type="button"
            disabled={!rawNote.trim()}
            onClick={handleOrganize}
            className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition"
          >
            <Wand2 className="w-3.5 h-3.5" />
            Draft &amp; Organize
          </button>
        </div>

        {/* ================= REVIEWABLE STRUCTURED DRAFTS ================= */}
        {draft && (
          <div className="mt-3 rounded-2xl bg-[#FAF7F2] border-2 border-indigo-200 p-3.5 space-y-3 animate-sheet">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-indigo-800">
                <Sparkles className="w-3.5 h-3.5" />
                Review drafts before saving
              </span>
              <button
                type="button"
                onClick={() => setDraft(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Draft 1: Structured Observation (keeps raw verbatim note!) */}
            <div className="rounded-xl bg-white p-3 border border-slate-200/80 space-y-2">
              <label className="flex items-center justify-between text-xs font-extrabold text-[#1A2645]">
                <span>📝 Journal observation (verbatim saved)</span>
                <input
                  type="checkbox"
                  checked={draft.journalDraft.enabled}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      journalDraft: { ...draft.journalDraft, enabled: e.target.checked },
                    })
                  }
                  className="accent-indigo-600 w-4 h-4"
                />
              </label>

              {draft.journalDraft.enabled && (
                <div className="space-y-1.5 text-[11px]">
                  <div>
                    <span className="font-bold text-slate-500">What was noticed:</span>
                    <input
                      type="text"
                      value={draft.journalDraft.whatNoticed}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          journalDraft: { ...draft.journalDraft, whatNoticed: e.target.value },
                        })
                      }
                      className="mt-0.5 w-full rounded-lg bg-[#FAF7F2] border border-slate-200 px-2.5 py-1.5 text-[11px]"
                    />
                  </div>
                  <div>
                    <span className="font-bold text-slate-500">
                      What {state.childProfile.name} communicated:
                    </span>
                    <input
                      type="text"
                      value={draft.journalDraft.childCommunicated}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          journalDraft: {
                            ...draft.journalDraft,
                            childCommunicated: e.target.value,
                          },
                        })
                      }
                      placeholder="Optional — leave blank if unclear"
                      className="mt-0.5 w-full rounded-lg bg-[#FAF7F2] border border-slate-200 px-2.5 py-1.5 text-[11px]"
                    />
                  </div>
                  <div>
                    <span className="font-bold text-slate-500">What I wondered:</span>
                    <input
                      type="text"
                      value={draft.journalDraft.parentWondered}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          journalDraft: { ...draft.journalDraft, parentWondered: e.target.value },
                        })
                      }
                      placeholder="Optional"
                      className="mt-0.5 w-full rounded-lg bg-[#FAF7F2] border border-slate-200 px-2.5 py-1.5 text-[11px]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Draft 2: Schedule Update (updates Child My Day live!) */}
            {draft.scheduleUpdateDraft && (
              <div className="rounded-xl bg-[#FFF7E2] p-3 border border-amber-200 space-y-1">
                <label className="flex items-center justify-between text-xs font-extrabold text-amber-950">
                  <span>🚙 Update {state.childProfile.name}’s My Day plan</span>
                  <input
                    type="checkbox"
                    checked={draft.scheduleUpdateDraft.enabled}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        scheduleUpdateDraft: {
                          ...draft.scheduleUpdateDraft!,
                          enabled: e.target.checked,
                        },
                      })
                    }
                    className="accent-indigo-600 w-4 h-4"
                  />
                </label>
                <p className="text-[11px] text-amber-900">
                  <strong>{draft.scheduleUpdateDraft.title}:</strong>{' '}
                  {draft.scheduleUpdateDraft.detail}
                </p>
              </div>
            )}

            {/* Draft 3: Partner Handoff */}
            {draft.partnerHandoffDraft && (
              <div className="rounded-xl bg-[#E0F5EB] p-3 border border-emerald-200 space-y-1">
                <label className="flex items-center justify-between text-xs font-extrabold text-emerald-950">
                  <span>🤝 Partner handoff for {draft.partnerHandoffDraft.to}</span>
                  <input
                    type="checkbox"
                    checked={draft.partnerHandoffDraft.enabled}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        partnerHandoffDraft: {
                          ...draft.partnerHandoffDraft!,
                          enabled: e.target.checked,
                        },
                      })
                    }
                    className="accent-indigo-600 w-4 h-4"
                  />
                </label>
                <p className="text-[11px] text-emerald-900">
                  {draft.partnerHandoffDraft.summary}
                </p>
              </div>
            )}

            {/* Draft 4: Visit Question */}
            {draft.visitQuestionDraft && (
              <div className="rounded-xl bg-[#EBE6FA] p-3 border border-indigo-200 space-y-1">
                <label className="flex items-center justify-between text-xs font-extrabold text-indigo-950">
                  <span>🩺 Add to “Prepare for a Visit”</span>
                  <input
                    type="checkbox"
                    checked={draft.visitQuestionDraft.enabled}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        visitQuestionDraft: {
                          ...draft.visitQuestionDraft!,
                          enabled: e.target.checked,
                        },
                      })
                    }
                    className="accent-indigo-600 w-4 h-4"
                  />
                </label>
                <p className="text-[11px] text-indigo-900">
                  {draft.visitQuestionDraft.question}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={handleApproveDraft}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Check className="w-4 h-4" />
              Save approved items
            </button>
          </div>
        )}
      </div>

      {/* ================= PARTNER HANDOFF ================= */}
      <div className="rounded-[24px] bg-[#E0F5EB] border border-emerald-200/80 p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-800" />
            <h3 className="text-sm font-extrabold text-[#1A2645]">Co-parent handoff</h3>
          </div>
          <span className="text-[10px] font-bold text-emerald-800 bg-white/80 px-2 py-0.5 rounded-full">
            Today
          </span>
        </div>

        {state.partnerHandoffs.slice(0, 2).map((ho) => (
          <div key={ho.id} className="rounded-2xl bg-white/90 p-3 space-y-2 border border-emerald-100">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-extrabold text-emerald-900">
                {ho.from} → {ho.to}
              </span>
              <span className="text-slate-400">{ho.timestamp}</span>
            </div>
            <p className="text-xs text-[#2B3757] leading-snug">{ho.summary}</p>
            {ho.actionItems.length > 0 && (
              <ul className="space-y-1">
                {ho.actionItems.map((item, i) => (
                  <li key={i} className="text-[11px] text-slate-700 flex items-start gap-1.5">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onAcknowledgeHandoff(ho.id)}
                className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold transition ${
                  ho.acknowledged
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-indigo-600 text-white'
                }`}
              >
                {ho.acknowledged ? '✓ Picked up' : 'Mark picked up'}
              </button>
              <button
                type="button"
                onClick={() =>
                  copyHandoff(
                    ho.id,
                    `Cove Handoff (${ho.from} -> ${ho.to}): ${ho.summary}\n${ho.actionItems
                      .map((a) => `- ${a}`)
                      .join('\n')}`
                  )
                }
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold flex items-center gap-1"
              >
                <Copy className="w-3 h-3" />
                {copiedId === ho.id ? 'Copied' : 'Share'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
