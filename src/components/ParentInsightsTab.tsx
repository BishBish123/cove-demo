import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Eye,
  HelpCircle,
  MessageSquareText,
  Pencil,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Undo2,
  Wand2,
} from 'lucide-react';
import type { AppState, InsightItem, SuggestedActionType } from '../types';

interface ParentInsightsTabProps {
  state: AppState;
  onImplementSuggestion: (insightId: string, actionType: SuggestedActionType) => void;
  onSaveCorrection: (insightId: string, correction: string) => void;
  onAddQuestionToVisitPrep: (question: string) => void;
  onJumpToJournalTag: (tag: string) => void;
}

export const ParentInsightsTab: React.FC<ParentInsightsTabProps> = ({
  state,
  onImplementSuggestion,
  onSaveCorrection,
  onAddQuestionToVisitPrep,
  onJumpToJournalTag,
}) => {
  const [editingCorrectionId, setEditingCorrectionId] = useState<string | null>(null);
  const [correctionDraft, setCorrectionDraft] = useState('');
  const [previewInsightId, setPreviewInsightId] = useState<string | null>(null);
  const [addedQuestionId, setAddedQuestionId] = useState<string | null>(null);

  const openCorrection = (ins: InsightItem) => {
    setEditingCorrectionId(ins.id);
    setCorrectionDraft(ins.parentCorrection || '');
  };

  return (
    <div className="space-y-4 animate-fade">
      {/* Header */}
      <div className="pt-1">
        <h1 className="text-[24px] font-extrabold tracking-tight leading-tight">
          Insights &amp; Guides
        </h1>
        <p className="text-xs font-medium text-[#586580]">
          Honest patterns from what {state.childProfile.name} shared — you decide what to try
        </p>
      </div>

      {/* Honest AI Philosophy Banner */}
      <div className="rounded-2xl bg-[#EBE6FA]/85 border border-indigo-200/70 px-3.5 py-2.5 flex items-start gap-2.5 text-[11px] text-indigo-950">
        <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
        <p className="leading-snug">
          Every pattern shows the <strong>exact observations</strong> behind it and what stays
          uncertain. Correct any interpretation anytime — Cove never guesses a diagnosis.
        </p>
      </div>

      {/* ================= CONNECTED INSIGHTS WITH "IMPLEMENT NOW" ================= */}
      <div className="space-y-3">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 px-1">
          Connected patterns
        </p>

        {state.insights.map((ins) => {
          const isEditingCorr = editingCorrectionId === ins.id;
          const isPreviewing = previewInsightId === ins.id;

          return (
            <div
              key={ins.id}
              className="rounded-[24px] bg-white border border-slate-200/80 p-4 shadow-xs space-y-3"
            >
              <div>
                <span className="inline-block rounded-full bg-[#FAF7F2] border border-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                  {ins.subtitle}
                </span>
                <h2 className="text-[15px] font-extrabold text-[#1A2645] mt-1.5 leading-snug">
                  {ins.title}
                </h2>
                <p className="text-xs text-[#3C4866] mt-1 leading-relaxed">
                  {ins.observationSummary}
                </p>
              </div>

              {/* Underlying Dated Observations */}
              <div className="rounded-xl bg-[#FAF7F2] p-2.5 space-y-1.5">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  Observations behind this
                </p>
                {ins.evidence.map((ev, i) => (
                  <div key={i} className="text-[11px] text-[#2B3757] flex items-start gap-1.5">
                    <span className="font-bold text-indigo-600 shrink-0">{ev.date}:</span>
                    <span>
                      {ev.detail}{' '}
                      <span className="text-slate-400">({ev.observer})</span>
                    </span>
                  </div>
                ))}
              </div>

              {/* Certainty vs Uncertainty */}
              <div className="grid grid-cols-1 gap-1.5 text-[11px]">
                <div className="rounded-xl bg-[#E0F5EB]/70 px-3 py-2 text-emerald-950">
                  <strong>Observed:</strong> {ins.certaintyNote.replace(/^Observed:\s*/i, '')}
                </div>
                <div className="rounded-xl bg-[#FFF7E2] px-3 py-2 text-amber-950 flex items-start gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-700" />
                  <span>{ins.uncertaintyNote}</span>
                </div>
              </div>

              {/* Parent Correction / Context */}
              {ins.parentCorrection && !isEditingCorr && (
                <div className="rounded-xl bg-indigo-50 border border-indigo-200/70 px-3 py-2 text-[11px] text-indigo-950 flex items-start justify-between gap-2">
                  <span>
                    <strong>Your context:</strong> {ins.parentCorrection}
                  </span>
                  <button
                    type="button"
                    onClick={() => openCorrection(ins)}
                    className="text-indigo-600 shrink-0"
                    aria-label="Edit your context"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {isEditingCorr ? (
                <div className="space-y-1.5">
                  <textarea
                    rows={2}
                    value={correctionDraft}
                    onChange={(e) => setCorrectionDraft(e.target.value)}
                    placeholder="Add or correct what this actually meant for Alex…"
                    className="w-full rounded-xl bg-[#FAF7F2] border border-indigo-300 p-2.5 text-xs"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSaveCorrection(ins.id, correctionDraft.trim());
                        setEditingCorrectionId(null);
                      }}
                      className="flex-1 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold"
                    >
                      Save context
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCorrectionId(null)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                !ins.parentCorrection && (
                  <button
                    type="button"
                    onClick={() => openCorrection(ins)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-indigo-700"
                  >
                    <MessageSquareText className="w-3.5 h-3.5" />
                    Correct or add parent context
                  </button>
                )
              )}

              {/* Connected Action: Preview + Implement Now! */}
              {ins.suggestedAction && (
                <div className="rounded-2xl bg-[#EBE6FA]/70 border border-indigo-200 p-3 space-y-2">
                  <div className="flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-extrabold text-[#1A2645]">{ins.suggestedAction.label}</p>
                      {isPreviewing && (
                        <p className="text-[11px] text-indigo-950 mt-1 bg-white/90 rounded-lg p-2">
                          <strong>Preview on {state.childProfile.name}’s screen:</strong>{' '}
                          {ins.suggestedAction.previewDescription}
                        </p>
                      )}
                    </div>
                  </div>

                  {ins.suggestedAction.applied ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between rounded-xl bg-emerald-600 text-white px-3 py-2 text-xs font-bold">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          Synced to {state.childProfile.name}’s Child app
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onImplementSuggestion(ins.id, ins.suggestedAction!.type)
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-white/20 px-2 py-0.5 text-[10px]"
                        >
                          <Undo2 className="w-3 h-3" />
                          Undo
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewInsightId(isPreviewing ? null : ins.id)
                        }
                        className="px-3 py-2 rounded-xl bg-white border border-indigo-200 text-indigo-800 text-xs font-bold flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onImplementSuggestion(ins.id, ins.suggestedAction!.type)
                        }
                        className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition"
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                        Implement now
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ================= CONCERN BUNDLES (Connected Resources) ================= */}
      <div className="space-y-3 pt-1">
        <div className="px-1">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
            Connected guides by concern
          </p>
          <p className="text-[11px] text-slate-500">
            Your notes, a reviewed guide, and your appointment question — assembled together
          </p>
        </div>

        {state.concernBundles.map((bundle) => {
          const matchingCount = state.journalEntries.filter((e) =>
            e.tags.includes(bundle.linkedTag)
          ).length;

          return (
            <div
              key={bundle.id}
              className="rounded-[24px] bg-white border border-slate-200/80 p-4 shadow-xs space-y-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#FAF7F2] border border-slate-200 flex items-center justify-center text-xl shrink-0">
                  {bundle.emoji}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-[#1A2645] leading-snug">
                    {bundle.concern}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">{bundle.summary}</p>
                </div>
              </div>

              {/* Short Reviewed Guide */}
              <div className="rounded-xl bg-[#FAF7F2] p-3 space-y-1.5">
                <p className="text-xs font-extrabold text-indigo-900 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  {bundle.reviewedGuideTitle}
                </p>
                <ul className="space-y-1 text-[11px] text-[#2B3757]">
                  {bundle.reviewedGuidePoints.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-indigo-500 font-bold">•</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-[10px] text-slate-500 italic pt-1 border-t border-slate-200/70">
                  {bundle.honestBoundaryNote}
                </p>
              </div>

              {/* Connected Actions: Jump to notes + Add Question to Visit Brief */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onJumpToJournalTag(bundle.linkedTag)}
                  className="px-3 py-2 rounded-xl bg-slate-100 text-[#1A2645] text-[11px] font-bold"
                >
                  Your notes ({matchingCount})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onAddQuestionToVisitPrep(bundle.appointmentQuestion);
                    setAddedQuestionId(bundle.id);
                    window.setTimeout(() => setAddedQuestionId(null), 2600);
                  }}
                  className={`flex-1 py-2 rounded-xl text-[11px] font-extrabold flex items-center justify-center gap-1 transition ${
                    addedQuestionId === bundle.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#E0F5EB] text-emerald-950 border border-emerald-200'
                  }`}
                >
                  <Stethoscope className="w-3.5 h-3.5" />
                  {addedQuestionId === bundle.id
                    ? '✓ Added to Visit Brief'
                    : '+ Add question to Visit Brief'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
