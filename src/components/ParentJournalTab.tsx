import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  FileText,
  Paperclip,
  PhoneCall,
  Plus,
  Printer,
  Search,
  Share2,
  Stethoscope,
  X,
} from 'lucide-react';
import type { AppState, CareFollowUp, JournalEntry } from '../types';

interface ParentJournalTabProps {
  state: AppState;
  initialTagFilter?: string | null;
  onClearInitialFilter?: () => void;
  onToggleVisitPrepEntry: (entryId: string) => void;
  onShareEntry: (entryId: string, recipient: string) => void;
  onAddFollowUp: (item: Omit<CareFollowUp, 'id'>) => void;
  onCycleFollowUpStatus: (id: string) => void;
  onOpenVisitBuilder: () => void;
  onOpenPrint: (mode: 'visit' | 'schedule') => void;
}

const RETRIEVAL_PROMPTS = [
  { label: 'All notes', query: '' },
  { label: 'First stomach mention?', query: 'stomach' },
  { label: 'Appointment questions', query: 'visit-prep' },
  { label: 'Pack my bag', query: 'bag' },
  { label: 'Familiar phrases', query: 'phrase' },
];

const SHARE_RECIPIENTS = [
  'Dr. Patel (Pediatrician)',
  'Ms. Claire (Teacher)',
  'Grandma Rose',
  'David (Dad)',
];

export const ParentJournalTab: React.FC<ParentJournalTabProps> = ({
  state,
  initialTagFilter,
  onClearInitialFilter,
  onToggleVisitPrepEntry,
  onShareEntry,
  onAddFollowUp,
  onCycleFollowUpStatus,
  onOpenVisitBuilder,
  onOpenPrint,
}) => {
  const [subView, setSubView] = useState<'journal' | 'followups'>('journal');
  const [searchQuery, setSearchQuery] = useState(initialTagFilter || '');
  const [expandedRawIds, setExpandedRawIds] = useState<Record<string, boolean>>({});
  const [sharePickerId, setSharePickerId] = useState<string | null>(null);
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);

  // Add follow-up form
  const [addingFollowUp, setAddingFollowUp] = useState(false);
  const [fuTitle, setFuTitle] = useState('');
  const [fuContact, setFuContact] = useState('');
  const [fuDue, setFuDue] = useState('');
  const [fuNextStep, setFuNextStep] = useState('');

  React.useEffect(() => {
    if (initialTagFilter) {
      setSearchQuery(initialTagFilter);
      setSubView('journal');
      onClearInitialFilter?.();
    }
  }, [initialTagFilter, onClearInitialFilter]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return state.journalEntries;
    return state.journalEntries.filter((entry) => {
      const haystack = [
        entry.dateLabel,
        entry.isoDate,
        entry.observer,
        entry.rawNote,
        entry.whatNoticed,
        entry.childCommunicated || '',
        entry.parentWondered || '',
        entry.questionForProvider || '',
        ...entry.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [state.journalEntries, searchQuery]);

  // Earliest match callout ("When did we first mention this?")
  const earliestMatch = useMemo(() => {
    if (!searchQuery.trim() || filteredEntries.length === 0) return null;
    return [...filteredEntries].sort((a, b) => a.isoDate.localeCompare(b.isoDate))[0];
  }, [filteredEntries, searchQuery]);

  const selectedVisitEntries = useMemo(
    () => state.journalEntries.filter((e) => e.includeInVisitPrep),
    [state.journalEntries]
  );

  const handleShareSingleEntry = (entry: JournalEntry, recipient: string) => {
    onShareEntry(entry.id, recipient);
    const snippet = `Update about ${state.childProfile.name} (${entry.dateLabel}, noted by ${entry.observer}):\n${entry.whatNoticed}${
      entry.childCommunicated ? `\nWhat ${state.childProfile.name} communicated: ${entry.childCommunicated}` : ''
    }${entry.questionForProvider ? `\nQuestion: ${entry.questionForProvider}` : ''}\nOriginal note: "${entry.rawNote}"`;
    navigator.clipboard?.writeText(snippet).catch(() => {});
    setSharePickerId(null);
    setCopiedNotice(`Short update ready & copied for ${recipient} (no account needed!)`);
    window.setTimeout(() => setCopiedNotice(null), 3500);
  };

  const handleCreateFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fuTitle.trim()) return;
    onAddFollowUp({
      title: fuTitle.trim(),
      contact: fuContact.trim() || 'Care contact',
      dueDate: fuDue.trim() || 'Next week',
      nextStep: fuNextStep.trim() || 'Follow up and log outcome',
      docsNeeded: [],
      notes: '',
      status: 'open',
    });
    setFuTitle('');
    setFuContact('');
    setFuDue('');
    setFuNextStep('');
    setAddingFollowUp(false);
  };

  return (
    <div className="space-y-4 animate-fade">
      {/* Header + Sub-toggle (Journal vs Care Follow-ups) */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h1 className="text-[24px] font-extrabold tracking-tight leading-tight">
            Journal &amp; Visits
          </h1>
          <p className="text-xs font-medium text-[#586580]">
            Find any past detail without digging through a binder
          </p>
        </div>
      </div>

      {/* Sub-navigation Pill */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-200/70 p-1">
        <button
          type="button"
          onClick={() => setSubView('journal')}
          className={`py-2 rounded-xl text-xs font-extrabold transition ${
            subView === 'journal' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
          }`}
        >
          Records &amp; Search ({state.journalEntries.length})
        </button>
        <button
          type="button"
          onClick={() => setSubView('followups')}
          className={`py-2 rounded-xl text-xs font-extrabold transition ${
            subView === 'followups' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
          }`}
        >
          Calls &amp; Follow-ups ({state.followUps.filter((f) => f.status !== 'done').length})
        </button>
      </div>

      {copiedNotice && (
        <div className="rounded-2xl bg-emerald-600 text-white px-3.5 py-2.5 text-xs font-bold shadow-sm animate-fade">
          ✓ {copiedNotice}
        </div>
      )}

      {/* ================= PROMINENT "PREPARE FOR A VISIT" ACTION ================= */}
      <div className="rounded-[24px] bg-gradient-to-br from-indigo-600 to-indigo-700 text-white p-4 shadow-md shadow-indigo-600/20">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold">
              <Stethoscope className="w-3 h-3" />
              Readable in 60 seconds
            </span>
            <h2 className="text-base font-extrabold mt-1.5">Prepare for a Visit</h2>
            <p className="text-xs text-indigo-100 mt-0.5 leading-snug">
              {state.visitPrep.providerName} · {selectedVisitEntries.length} dated examples &amp;{' '}
              {state.visitPrep.mainQuestions.length} questions ready
            </p>
          </div>
          <ClipboardList className="w-7 h-7 text-indigo-200 shrink-0" />
        </div>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={onOpenVisitBuilder}
            className="flex-1 py-2.5 rounded-xl bg-white text-indigo-700 text-xs font-extrabold shadow-xs active:scale-95 transition"
          >
            Open 1-Page Visit Brief
          </button>
          <button
            type="button"
            onClick={() => onOpenPrint('visit')}
            className="px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1.5"
            title="Print clean one-page summary"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
        </div>
      </div>

      {subView === 'journal' ? (
        <>
          {/* Instant Retrieval Search Bar */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any symptom, phrase, person, or question…"
                className="w-full rounded-2xl bg-white border border-slate-200 pl-10 pr-9 py-2.5 text-xs text-[#1A2645] shadow-xs focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick retrieval chips */}
            <div className="flex flex-wrap gap-1.5">
              {RETRIEVAL_PROMPTS.map((p) => {
                const active = searchQuery.toLowerCase() === p.query.toLowerCase();
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setSearchQuery(p.query)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:border-indigo-300'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Earliest mention highlight card when searching */}
          {earliestMatch && (
            <div className="rounded-2xl bg-[#FFF3D6] border border-amber-300/80 px-3.5 py-2.5 text-xs text-amber-950">
              <span className="font-extrabold">First mentioned:</span> {earliestMatch.dateLabel}{' '}
              by <strong>{earliestMatch.observer}</strong> ({filteredEntries.length} matching{' '}
              {filteredEntries.length === 1 ? 'record' : 'records'})
            </div>
          )}

          {/* Chronological Journal Entries */}
          <div className="space-y-3">
            {filteredEntries.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center text-xs text-slate-500">
                No entries match “{searchQuery}”. Try searching “stomach”, “bag”, or “phrase”.
              </div>
            ) : (
              filteredEntries.map((entry) => {
                const rawOpen = !!expandedRawIds[entry.id];
                return (
                  <div
                    key={entry.id}
                    className="rounded-[22px] bg-white border border-slate-200/80 p-4 shadow-xs space-y-2.5"
                  >
                    {/* Date & Observer Attribution */}
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-extrabold text-indigo-700">{entry.dateLabel}</span>
                      <span className="rounded-full bg-[#FAF7F2] border border-slate-200 px-2.5 py-0.5 font-bold text-slate-700">
                        {entry.observer}
                      </span>
                    </div>

                    {/* Structured Observation Fields */}
                    <p className="text-[13px] font-bold text-[#1A2645] leading-snug">
                      {entry.whatNoticed}
                    </p>

                    {entry.childCommunicated && (
                      <div className="rounded-xl bg-[#EBE6FA]/75 px-3 py-2 text-[11px] text-[#1A2645]">
                        <span className="font-extrabold text-indigo-900">
                          What {state.childProfile.name} communicated:{' '}
                        </span>
                        {entry.childCommunicated}
                      </div>
                    )}

                    {entry.parentWondered && (
                      <p className="text-[11px] text-slate-600">
                        <strong className="text-slate-800">Wondered:</strong> {entry.parentWondered}
                      </p>
                    )}

                    {entry.questionForProvider && (
                      <div className="rounded-xl bg-[#E0F5EB]/80 px-3 py-2 text-[11px] text-emerald-950">
                        <span className="font-extrabold">Question to ask: </span>
                        {entry.questionForProvider}
                      </div>
                    )}

                    {/* Attachments */}
                    {entry.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {entry.attachments.map((att) => (
                          <span
                            key={att.id}
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-700"
                          >
                            <Paperclip className="w-3 h-3" />
                            {att.name}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Expandable Verbatim Original Note */}
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedRawIds((prev) => ({ ...prev, [entry.id]: !rawOpen }))
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-indigo-700"
                      >
                        <FileText className="w-3 h-3" />
                        {rawOpen ? 'Hide original note' : 'Show original note'}
                        {rawOpen ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        )}
                      </button>
                      {rawOpen && (
                        <blockquote className="mt-1.5 rounded-xl bg-[#FAF7F2] border-l-3 border-indigo-400 px-3 py-2 text-[11px] italic text-slate-700 leading-relaxed">
                          “{entry.rawNote}”
                        </blockquote>
                      )}
                    </div>

                    {/* Shared badges */}
                    {entry.sharedWith.length > 0 && (
                      <p className="text-[10px] text-slate-400">
                        Shared with: {entry.sharedWith.join(', ')}
                      </p>
                    )}

                    {/* Entry Action Footer */}
                    <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => onToggleVisitPrepEntry(entry.id)}
                        className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold transition ${
                          entry.includeInVisitPrep
                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {entry.includeInVisitPrep ? '✓ In Visit Brief' : '+ Add to Visit Brief'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSharePickerId(sharePickerId === entry.id ? null : entry.id)
                        }
                        className="px-3 py-1.5 rounded-lg bg-[#FAF7F2] border border-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1"
                      >
                        <Share2 className="w-3 h-3" />
                        Share once
                      </button>
                    </div>

                    {/* One-tap Care Team Share Picker (no provider login needed!) */}
                    {sharePickerId === entry.id && (
                      <div className="rounded-xl bg-[#FAF7F2] border border-indigo-200 p-2.5 space-y-1.5 animate-fade">
                        <p className="text-[10px] font-extrabold text-indigo-800">
                          Generate short update + original note for:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {SHARE_RECIPIENTS.map((person) => (
                            <button
                              key={person}
                              type="button"
                              onClick={() => handleShareSingleEntry(entry, person)}
                              className="rounded-full bg-white border border-slate-200 hover:border-indigo-400 px-2.5 py-1 text-[10px] font-bold text-[#1A2645]"
                            >
                              {person}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : (
        /* ================= CALLS & CARE FOLLOW-UP ORGANIZER ================= */
        <div className="space-y-3 animate-fade">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-600">
              Calls, referrals &amp; follow-up dates in one place
            </p>
            <button
              type="button"
              onClick={() => setAddingFollowUp((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full bg-indigo-600 text-white px-3 py-1 text-[11px] font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>

          {addingFollowUp && (
            <form
              onSubmit={handleCreateFollowUp}
              className="rounded-2xl bg-white border border-indigo-200 p-3.5 space-y-2 animate-fade"
            >
              <input
                type="text"
                required
                value={fuTitle}
                onChange={(e) => setFuTitle(e.target.value)}
                placeholder="What is this follow-up for? (e.g., Speech intake call)"
                className="w-full rounded-xl bg-[#FAF7F2] border border-slate-200 px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={fuContact}
                  onChange={(e) => setFuContact(e.target.value)}
                  placeholder="Who to contact / ref #"
                  className="rounded-xl bg-[#FAF7F2] border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={fuDue}
                  onChange={(e) => setFuDue(e.target.value)}
                  placeholder="Follow-up date"
                  className="rounded-xl bg-[#FAF7F2] border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <input
                type="text"
                value={fuNextStep}
                onChange={(e) => setFuNextStep(e.target.value)}
                placeholder="Next step to remember"
                className="w-full rounded-xl bg-[#FAF7F2] border border-slate-200 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
              >
                Save follow-up
              </button>
            </form>
          )}

          {state.followUps.map((fu) => (
            <div
              key={fu.id}
              className="rounded-[22px] bg-white border border-slate-200/80 p-4 space-y-2 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-[#1A2645]">{fu.title}</h3>
                  <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                    <PhoneCall className="w-3 h-3" />
                    {fu.contact}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onCycleFollowUpStatus(fu.id)}
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase ${
                    fu.status === 'done'
                      ? 'bg-emerald-100 text-emerald-800'
                      : fu.status === 'waiting'
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-indigo-100 text-indigo-800'
                  }`}
                >
                  {fu.status}
                </button>
              </div>
              <p className="text-xs text-[#2B3757]">
                <strong>Next step:</strong> {fu.nextStep}
              </p>
              <p className="text-[11px] text-indigo-700 font-bold flex items-center gap-1">
                <CalendarClock className="w-3.5 h-3.5" />
                {fu.dueDate}
              </p>
              {fu.docsNeeded.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {fu.docsNeeded.map((d) => (
                    <span
                      key={d}
                      className="rounded-lg bg-[#FAF7F2] border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                    >
                      📄 {d}
                    </span>
                  ))}
                </div>
              )}
              {fu.notes && (
                <p className="text-[11px] text-slate-500 bg-[#FAF7F2] rounded-xl px-2.5 py-2">
                  {fu.notes}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
