import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Camera,
  Check,
  Image as ImageIcon,
  ListChecks,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import type { AppState, ArtworkKey, Routine, RoutineStep } from '../types';
import { StepIllustration } from './StepIllustration';

interface ParentRoutinesTabProps {
  state: AppState;
  onUpdateStep: (
    routineId: Routine['id'],
    stepId: string,
    patch: Partial<RoutineStep>
  ) => void;
  onMoveStep: (routineId: Routine['id'], stepId: string, direction: 'up' | 'down') => void;
  onAddStep: (routineId: Routine['id'], step: Omit<RoutineStep, 'id'>) => void;
  onDeleteStep: (routineId: Routine['id'], stepId: string) => void;
  onUpdateDepartureChange: (patch: Partial<AppState['myDayPlan']['departureChange']>) => void;
  onUpdateCommunicationProfile: (
    patch: Partial<AppState['childProfile']['communicationProfile']>
  ) => void;
  onOpenPrint: (mode: 'visit' | 'schedule') => void;
  onOpenOnboarding: () => void;
}

const ARTWORK_OPTIONS: { key: ArtworkKey; label: string }[] = [
  { key: 'backpack', label: 'Dino bag' },
  { key: 'shoes', label: 'Shoes' },
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'teeth', label: 'Toothbrush' },
  { key: 'clothes', label: 'Clothes' },
  { key: 'headphones', label: 'Headphones' },
  { key: 'snack', label: 'Snack' },
  { key: 'pajamas', label: 'Pajamas' },
  { key: 'storybook', label: 'Book' },
];

export const ParentRoutinesTab: React.FC<ParentRoutinesTabProps> = ({
  state,
  onUpdateStep,
  onMoveStep,
  onAddStep,
  onDeleteStep,
  onUpdateDepartureChange,
  onUpdateCommunicationProfile,
  onOpenPrint,
  onOpenOnboarding,
}) => {
  const [selectedRoutineId, setSelectedRoutineId] = useState<Routine['id']>('morning');
  const [editingStepId, setEditingStepId] = useState<string | null>(null);
  const [addingStep, setAddingStep] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPhrase, setNewPhrase] = useState('');
  const [newDetail, setNewDetail] = useState('');
  const [newArtwork, setNewArtwork] = useState<ArtworkKey>('headphones');
  const [newPhraseChip, setNewPhraseChip] = useState('');

  const activeRoutine =
    state.routines.find((r) => r.id === selectedRoutineId) || state.routines[0];

  const handlePhotoUpload = (
    routineId: Routine['id'],
    stepId: string,
    file: File | undefined
  ) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateStep(routineId, stepId, { customPhotoUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddStep(activeRoutine.id, {
      title: newTitle.trim(),
      familiarPhrase: newPhrase.trim() || newTitle.trim(),
      detail: newDetail.trim() || 'Take it one calm step at a time.',
      artworkKey: newArtwork,
      showMeHowTip: newDetail.trim() || 'Follow the picture together.',
      checklistEnabled: false,
      checklist: [],
      status: 'pending',
    });
    setNewTitle('');
    setNewPhrase('');
    setNewDetail('');
    setAddingStep(false);
  };

  return (
    <div className="space-y-4 animate-fade">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 pt-1">
        <div>
          <h1 className="text-[24px] font-extrabold tracking-tight leading-tight">
            {state.childProfile.name}’s Routines
          </h1>
          <p className="text-xs font-medium text-[#586580]">
            Use familiar phrases &amp; real photos — syncs live to {state.childProfile.name}’s screen
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenPrint('schedule')}
          className="shrink-0 inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-3 py-1.5 text-xs font-bold text-[#1A2645] shadow-xs active:scale-95"
        >
          <Printer className="w-3.5 h-3.5 text-indigo-600" />
          Print
        </button>
      </div>

      {/* Today's Plan Change Toggle (updates Child Today & My Day live!) */}
      <div className="rounded-[22px] bg-[#FFF3D6] border border-amber-300/70 p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-900">
              Plan / Pickup change banner
            </span>
            <p className="text-xs font-extrabold text-[#1A2645]">
              Show “Changed departure” on {state.childProfile.name}’s Today screen
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={state.myDayPlan.departureChange.active}
            onClick={() =>
              onUpdateDepartureChange({
                active: !state.myDayPlan.departureChange.active,
              })
            }
            className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
              state.myDayPlan.departureChange.active ? 'bg-indigo-600' : 'bg-amber-300'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                state.myDayPlan.departureChange.active ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          <input
            type="text"
            value={state.myDayPlan.departureChange.title}
            onChange={(e) => onUpdateDepartureChange({ title: e.target.value })}
            className="rounded-xl bg-white/90 border border-amber-200 px-3 py-1.5 text-xs font-bold text-[#1A2645]"
            placeholder="Headline (e.g., Grandma is picking you up)"
          />
          <input
            type="text"
            value={state.myDayPlan.departureChange.detail}
            onChange={(e) => onUpdateDepartureChange({ detail: e.target.value })}
            className="rounded-xl bg-white/90 border border-amber-200 px-3 py-1.5 text-[11px] text-slate-700"
            placeholder="Friendly detail for child"
          />
        </div>
      </div>

      {/* Routine Selector Tabs */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-200/70 p-1">
        {state.routines.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => {
              setSelectedRoutineId(r.id);
              setEditingStepId(null);
            }}
            className={`py-2 px-1.5 rounded-xl text-[11px] font-extrabold transition truncate ${
              selectedRoutineId === r.id
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            {r.emoji} {r.title}
          </button>
        ))}
      </div>

      {/* Routine Steps List (Familiar Phrase + Real Photo + Checklist) */}
      <div className="space-y-2.5">
        {activeRoutine.steps.map((step, index) => {
          const isEditing = editingStepId === step.id;
          return (
            <div
              key={step.id}
              className="rounded-[22px] bg-white border border-slate-200/80 p-3.5 shadow-xs space-y-2.5"
            >
              <div className="flex items-center gap-3">
                <StepIllustration
                  artworkKey={step.artworkKey}
                  customPhotoUrl={step.customPhotoUrl}
                  size="sm"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-slate-400">#{index + 1}</span>
                    <span className="text-xs font-bold text-slate-500 truncate">{step.title}</span>
                    {step.checklistEnabled && (
                      <span className="rounded-full bg-emerald-100 text-emerald-800 px-1.5 py-0.5 text-[9px] font-extrabold">
                        Checklist
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-extrabold text-[#1A2645] truncate">
                    “{step.familiarPhrase}”
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">{step.detail}</p>
                </div>

                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onMoveStep(activeRoutine.id, step.id, 'up')}
                    className="w-7 h-7 rounded-lg bg-[#FAF7F2] disabled:opacity-30 flex items-center justify-center text-slate-600"
                    aria-label="Move step up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === activeRoutine.steps.length - 1}
                    onClick={() => onMoveStep(activeRoutine.id, step.id, 'down')}
                    className="w-7 h-7 rounded-lg bg-[#FAF7F2] disabled:opacity-30 flex items-center justify-center text-slate-600"
                    aria-label="Move step down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingStepId(isEditing ? null : step.id)}
                  className="flex-1 py-1.5 rounded-lg bg-[#EBE6FA]/80 text-indigo-900 text-[11px] font-extrabold"
                >
                  {isEditing ? 'Done editing' : 'Edit phrase & photo'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateStep(activeRoutine.id, step.id, {
                      checklistEnabled: !step.checklistEnabled,
                      checklist:
                        step.checklist.length > 0
                          ? step.checklist
                          : [
                              { id: `${step.id}-1`, label: 'Step 1 ready', emoji: '✨', checked: false },
                              { id: `${step.id}-2`, label: 'Finished!', emoji: '✅', checked: false },
                            ],
                    })
                  }
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 ${
                    step.checklistEnabled
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <ListChecks className="w-3.5 h-3.5" />
                  {step.checklistEnabled ? 'Checklist ON' : 'Checklist'}
                </button>
              </div>

              {/* Expanded Step Personalizer */}
              {isEditing && (
                <div className="rounded-2xl bg-[#FAF7F2] p-3 space-y-2.5 border border-indigo-100 animate-fade">
                  <div>
                    <label className="text-[10px] font-extrabold uppercase text-indigo-800">
                      Familiar phrase {state.childProfile.name} recognizes
                    </label>
                    <input
                      type="text"
                      value={step.familiarPhrase}
                      onChange={(e) =>
                        onUpdateStep(activeRoutine.id, step.id, {
                          familiarPhrase: e.target.value,
                        })
                      }
                      className="mt-0.5 w-full rounded-xl bg-white border border-indigo-200 px-3 py-2 text-xs font-bold text-[#1A2645]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-500">
                      Spoken instruction
                    </label>
                    <input
                      type="text"
                      value={step.detail}
                      onChange={(e) =>
                        onUpdateStep(activeRoutine.id, step.id, { detail: e.target.value })
                      }
                      className="mt-0.5 w-full rounded-xl bg-white border border-slate-200 px-3 py-1.5 text-xs"
                    />
                  </div>

                  {/* Upload Child's Actual Photo */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-extrabold uppercase text-indigo-800 flex items-center gap-1">
                      <ImageIcon className="w-3 h-3" />
                      Familiar photo (upload {state.childProfile.name}’s actual item!)
                    </label>
                    <div className="flex items-center gap-2">
                      <label className="flex-1 cursor-pointer rounded-xl bg-indigo-600 text-white py-2 px-3 text-[11px] font-bold flex items-center justify-center gap-1.5 shadow-xs">
                        <Camera className="w-3.5 h-3.5" />
                        Upload real photo
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handlePhotoUpload(activeRoutine.id, step.id, e.target.files?.[0])
                          }
                        />
                      </label>
                      {step.customPhotoUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateStep(activeRoutine.id, step.id, { customPhotoUrl: undefined })
                          }
                          className="px-2.5 py-2 rounded-xl bg-white border border-slate-200 text-[11px] font-bold text-slate-600 flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Reset
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Built-in Artwork Picker */}
                  <div className="flex flex-wrap gap-1">
                    {ARTWORK_OPTIONS.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() =>
                          onUpdateStep(activeRoutine.id, step.id, {
                            artworkKey: opt.key,
                            customPhotoUrl: undefined,
                          })
                        }
                        className={`rounded-lg px-2 py-1 text-[10px] font-bold border ${
                          step.artworkKey === opt.key && !step.customPhotoUrl
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {activeRoutine.steps.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteStep(activeRoutine.id, step.id);
                        setEditingStepId(null);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 pt-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      Remove step
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* Add Step Button / Form */}
        {!addingStep ? (
          <button
            type="button"
            onClick={() => setAddingStep(true)}
            className="w-full py-3 rounded-2xl border-2 border-dashed border-indigo-200 text-indigo-700 text-xs font-extrabold flex items-center justify-center gap-1.5 hover:bg-indigo-50/50 transition"
          >
            <Plus className="w-4 h-4" />
            Add step to {activeRoutine.title}
          </button>
        ) : (
          <form
            onSubmit={handleCreateStep}
            className="rounded-2xl bg-white border border-indigo-200 p-3.5 space-y-2 animate-fade"
          >
            <p className="text-xs font-extrabold text-indigo-800">New routine step</p>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Step name (e.g., Grab quiet headphones)"
              className="w-full rounded-xl bg-[#FAF7F2] border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={newPhrase}
              onChange={(e) => setNewPhrase(e.target.value)}
              placeholder="Familiar phrase you actually say (e.g., Quiet ears)"
              className="w-full rounded-xl bg-[#FAF7F2] border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={newDetail}
              onChange={(e) => setNewDetail(e.target.value)}
              placeholder="Short gentle instruction"
              className="w-full rounded-xl bg-[#FAF7F2] border border-slate-200 px-3 py-2 text-xs"
            />
            <div className="flex flex-wrap gap-1">
              {ARTWORK_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setNewArtwork(opt.key)}
                  className={`rounded-lg px-2 py-1 text-[10px] font-bold border ${
                    newArtwork === opt.key
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-[#FAF7F2] text-slate-600 border-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
              >
                Add to routine
              </button>
              <button
                type="button"
                onClick={() => setAddingStep(false)}
                className="px-3 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* ================= COMMUNICATION PROFILE ================= */}
      <div className="rounded-[24px] bg-white border border-slate-200/80 p-4 space-y-3 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-extrabold text-[#1A2645]">
              How {state.childProfile.name} communicates today
            </h3>
          </div>
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="text-[11px] font-bold text-indigo-600 flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3" />
            Setup guide
          </button>
        </div>

        <p className="text-[11px] text-slate-500">
          Updated as {state.childProfile.name} grows — never reduced to a single “verbal yes/no”
          checkbox.
        </p>

        <div className="space-y-2 text-[11px]">
          <div className="rounded-xl bg-[#FAF7F2] p-2.5">
            <span className="font-extrabold text-indigo-900">Understands instructions via:</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {state.childProfile.communicationProfile.understandsVia.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-2 py-0.5 font-semibold"
                >
                  <Check className="w-2.5 h-2.5 text-emerald-600" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#FAF7F2] p-2.5">
            <span className="font-extrabold text-indigo-900">Expresses choices via:</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {state.childProfile.communicationProfile.expressesChoiceVia.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-2 py-0.5 font-semibold"
                >
                  <Check className="w-2.5 h-2.5 text-emerald-600" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#EBE6FA]/70 p-2.5 space-y-1.5">
            <span className="font-extrabold text-indigo-950">
              Shared familiar phrases (Home + Grandma + School):
            </span>
            <div className="flex flex-wrap gap-1">
              {state.childProfile.communicationProfile.familiarPhrases.map((phrase) => (
                <span
                  key={phrase}
                  className="rounded-full bg-white px-2.5 py-0.5 font-bold text-indigo-900"
                >
                  “{phrase}”
                </span>
              ))}
            </div>
            <div className="flex gap-1.5 pt-1">
              <input
                type="text"
                value={newPhraseChip}
                onChange={(e) => setNewPhraseChip(e.target.value)}
                placeholder="Add familiar phrase (e.g., Shoes on)"
                className="flex-1 rounded-lg bg-white border border-indigo-200 px-2.5 py-1.5 text-[11px]"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newPhraseChip.trim()) return;
                  onUpdateCommunicationProfile({
                    familiarPhrases: [
                      ...state.childProfile.communicationProfile.familiarPhrases,
                      newPhraseChip.trim(),
                    ],
                  });
                  setNewPhraseChip('');
                }}
                className="px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-[11px] font-bold"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
