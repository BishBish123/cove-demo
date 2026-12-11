import React from 'react';
import { Printer, X } from 'lucide-react';
import type { AppState } from '../types';
import { StepIllustration } from './StepIllustration';

interface PrintModalProps {
  mode: 'visit' | 'schedule';
  state: AppState;
  onClose: () => void;
}

export const PrintModal: React.FC<PrintModalProps> = ({ mode, state, onClose }) => {
  const selectedEntries = state.journalEntries.filter((e) => e.includeInVisitPrep);
  const morningRoutine = state.routines[0];

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto print:static print:bg-white print:p-0 print:block">
      <div className="w-full max-w-[760px] rounded-3xl bg-white text-slate-900 shadow-2xl overflow-hidden print:shadow-none print:rounded-none print:max-w-none">
        {/* Top Modal Action Bar (hidden when printing) */}
        <div className="no-print flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-200">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              {mode === 'visit'
                ? 'One-Page Visit Summary (Print / PDF Preview)'
                : `${state.childProfile.name}’s Printable Visual Routine Cards`}
            </h2>
            <p className="text-xs text-slate-500">
              {mode === 'visit'
                ? 'Designed to be read by a clinician in under 60 seconds'
                : 'Tape on the fridge or bathroom mirror — uses your exact familiar phrases'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs font-extrabold shadow-sm"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Canvas */}
        <div className="p-8 space-y-6 max-h-[80vh] overflow-y-auto print:max-h-none print:p-2">
          {mode === 'visit' ? (
            /* ================= ONE-PAGE VISIT BRIEF ================= */
            <div className="space-y-5">
              <div className="flex items-start justify-between border-b-2 border-indigo-600 pb-4">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
                    Cove · One-Page Visit Brief
                  </span>
                  <h1 className="text-2xl font-extrabold text-slate-900 mt-0.5">
                    {state.childProfile.name} (Age {state.childProfile.age})
                  </h1>
                  <p className="text-xs text-slate-600 mt-1">
                    Prepared by {state.childProfile.caregiverName} &amp;{' '}
                    {state.childProfile.partnerName} · Readable in 60 seconds
                  </p>
                </div>
                <div className="text-right text-xs text-slate-600">
                  <p className="font-extrabold text-slate-900">{state.visitPrep.providerName}</p>
                  <p>{state.visitPrep.visitDate}</p>
                </div>
              </div>

              {/* 1. Main Questions */}
              <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200 p-4">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-indigo-900 mb-2">
                  1. Main Questions We Need Answered Today
                </h2>
                <ol className="list-decimal list-inside space-y-1.5 text-sm font-semibold text-slate-900">
                  {state.visitPrep.mainQuestions.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ol>
              </div>

              {/* 2. Practical Visit Tip */}
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-amber-900 mb-1">
                  2. Practical Tip to Make This Visit Work for {state.childProfile.name}
                </h2>
                <p className="text-sm text-slate-800">{state.visitPrep.practicalVisitTip}</p>
              </div>

              {/* 3. Dated Examples */}
              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2.5">
                  3. Dated Observations &amp; What {state.childProfile.name} Communicated
                </h2>
                <div className="space-y-2.5">
                  {selectedEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-xl border border-slate-200 p-3.5 space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-extrabold text-indigo-700">{entry.dateLabel}</span>
                        <span className="font-semibold text-slate-500">
                          Observed by {entry.observer}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-slate-900">{entry.whatNoticed}</p>
                      {entry.childCommunicated && (
                        <p className="text-xs text-slate-700">
                          <strong>What {state.childProfile.name} communicated:</strong>{' '}
                          {entry.childCommunicated}
                        </p>
                      )}
                      {entry.attachments.length > 0 && (
                        <p className="text-[11px] text-slate-500">
                          Attached: {entry.attachments.map((a) => a.name).join(', ')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Communication Snapshot */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="font-extrabold text-slate-900 mb-1">How {state.childProfile.name} understands</p>
                  <p className="text-slate-700">
                    {state.childProfile.communicationProfile.understandsVia.join(' · ')}
                  </p>
                </div>
                <div>
                  <p className="font-extrabold text-slate-900 mb-1">How {state.childProfile.name} expresses choices</p>
                  <p className="text-slate-700">
                    {state.childProfile.communicationProfile.expressesChoiceVia.join(' · ')}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* ================= PRINTABLE VISUAL SCHEDULE CARDS ================= */
            <div className="space-y-5">
              <div className="border-b-2 border-indigo-600 pb-3 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
                    Cove · Printable Visual Routine
                  </span>
                  <h1 className="text-2xl font-extrabold text-slate-900">
                    {state.childProfile.name}’s {morningRoutine.title} {morningRoutine.emoji}
                  </h1>
                </div>
                <div className="text-right text-xs text-slate-600">
                  <p className="font-bold">{state.myDayPlan.nextUpTitle}</p>
                  <p>{state.myDayPlan.nextUpDetail}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {morningRoutine.steps.map((step, i) => (
                  <div
                    key={step.id}
                    className="rounded-2xl border-2 border-indigo-100 bg-[#FAF7F2] p-4 flex flex-col items-center text-center"
                  >
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 mb-2">
                      Step {i + 1} · {step.title}
                    </span>
                    <StepIllustration
                      artworkKey={step.artworkKey}
                      customPhotoUrl={step.customPhotoUrl}
                      size="md"
                    />
                    <p className="text-base font-extrabold text-slate-900 mt-3">
                      “{step.familiarPhrase}”
                    </p>
                    <p className="text-xs text-slate-600 mt-1">{step.detail}</p>
                    {step.checklistEnabled && step.checklist.length > 0 && (
                      <div className="mt-2.5 w-full text-left bg-white rounded-xl p-2 space-y-1 border border-slate-200">
                        {step.checklist.map((item) => (
                          <div key={item.id} className="text-[11px] font-semibold text-slate-700">
                            ☐ {item.emoji} {item.label}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {state.myDayPlan.departureChange.active && (
                <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-4 flex items-center gap-4">
                  <StepIllustration artworkKey="grandma_car" size="sm" />
                  <div>
                    <p className="text-xs font-extrabold uppercase text-amber-900">
                      {state.myDayPlan.departureChange.badge}
                    </p>
                    <p className="text-base font-extrabold text-slate-900">
                      {state.myDayPlan.departureChange.title}
                    </p>
                    <p className="text-xs text-slate-700">
                      {state.myDayPlan.departureChange.detail}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
