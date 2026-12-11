export type ScenarioId = 'morning' | 'changed_departure' | 'after_school' | 'bedtime_story';

export type ArtworkKey =
  | 'clothes'
  | 'breakfast'
  | 'teeth'
  | 'backpack'
  | 'shoes'
  | 'headphones'
  | 'snack'
  | 'grandma_car'
  | 'pajamas'
  | 'storybook'
  | 'school'
  | 'grocery';

export interface ChecklistItem {
  id: string;
  label: string;
  emoji: string;
  checked: boolean;
}

export interface RoutineStep {
  id: string;
  title: string;
  /** The exact familiar action phrase the child recognizes (e.g., "Get your shoes" / "Grab your dino bag") */
  familiarPhrase: string;
  detail: string;
  artworkKey: ArtworkKey;
  customPhotoUrl?: string;
  showMeHowTip: string;
  checklistEnabled: boolean;
  checklist: ChecklistItem[];
  status: 'pending' | 'done' | 'later';
}

export interface Routine {
  id: 'morning' | 'after_school' | 'bedtime';
  title: string;
  periodLabel: string;
  emoji: string;
  accent: 'lavender' | 'mint' | 'butter';
  steps: RoutineStep[];
}

export interface DepartureChange {
  active: boolean;
  badge: string;
  title: string;
  detail: string;
  who: string;
  artworkKey: ArtworkKey;
}

export interface MyDayPlan {
  morningSummary: string;
  afterSchoolSummary: string;
  eveningSummary: string;
  nextUpTitle: string;
  nextUpDetail: string;
  nextUpEmoji: string;
  departureChange: DepartureChange;
}

export interface FamilyMilestone {
  title: string;
  subtitle: string;
  emoji: string;
  currentCount: number;
  targetCount: number;
  recentWins: string[];
}

export interface FeelingEntry {
  id: string;
  emoji: string;
  label: string;
  timestamp: string;
}

export interface HelpReply {
  from: string;
  text: string;
  timestamp: string;
}

export interface HelpRequest {
  id: string;
  emoji: string;
  text: string;
  contextStepTitle?: string;
  timestamp: string;
  status: 'queued_offline' | 'sent' | 'replied';
  reply?: HelpReply;
}

export interface JournalAttachment {
  id: string;
  name: string;
  kind: 'note' | 'report' | 'photo';
}

export interface JournalEntry {
  id: string;
  isoDate: string;
  dateLabel: string;
  observer: string;
  /** Exact verbatim raw note so original words are never lost */
  rawNote: string;
  whatNoticed: string;
  childCommunicated?: string;
  parentWondered?: string;
  questionForProvider?: string;
  tags: string[];
  linkedRoutineId?: Routine['id'];
  linkedStepId?: string;
  attachments: JournalAttachment[];
  sharedWith: string[];
  includeInVisitPrep: boolean;
}

export interface PartnerHandoff {
  id: string;
  timestamp: string;
  from: string;
  to: string;
  summary: string;
  actionItems: string[];
  acknowledged: boolean;
}

export interface CareFollowUp {
  id: string;
  title: string;
  contact: string;
  dueDate: string;
  nextStep: string;
  docsNeeded: string[];
  notes: string;
  status: 'open' | 'waiting' | 'done';
}

export interface InsightEvidence {
  date: string;
  observer: string;
  detail: string;
}

export type SuggestedActionType =
  | 'enable_bag_checklist'
  | 'swap_breakfast_brush'
  | 'add_headphones_step';

export interface InsightItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'routine' | 'sensory' | 'communication';
  observationSummary: string;
  evidence: InsightEvidence[];
  certaintyNote: string;
  uncertaintyNote: string;
  parentCorrection?: string;
  suggestedAction?: {
    type: SuggestedActionType;
    label: string;
    previewDescription: string;
    applied: boolean;
  };
}

export interface ConcernBundle {
  id: string;
  concern: string;
  emoji: string;
  summary: string;
  linkedTag: string;
  reviewedGuideTitle: string;
  reviewedGuidePoints: string[];
  honestBoundaryNote: string;
  appointmentQuestion: string;
  nextAction: string;
}

export interface VisitPrepState {
  providerName: string;
  visitDate: string;
  mainQuestions: string[];
  practicalVisitTip: string;
  extraNotes: string;
}

export interface CommunicationProfile {
  understandsVia: string[];
  expressesChoiceVia: string[];
  familiarPhrases: string[];
  adultHelpContext: string;
}

export interface ChildProfile {
  name: string;
  age: number;
  caregiverName: string;
  partnerName: string;
  communicationProfile: CommunicationProfile;
}

export interface AppState {
  version: number;
  activeScenario: ScenarioId;
  childProfile: ChildProfile;
  routines: Routine[];
  myDayPlan: MyDayPlan;
  familyMilestone: FamilyMilestone;
  feelingsLog: FeelingEntry[];
  helpRequests: HelpRequest[];
  journalEntries: JournalEntry[];
  partnerHandoffs: PartnerHandoff[];
  followUps: CareFollowUp[];
  insights: InsightItem[];
  concernBundles: ConcernBundle[];
  visitPrep: VisitPrepState;
  isOffline: boolean;
  onboardingSeen: boolean;
}

export interface CaptureDraftResult {
  rawNote: string;
  observer: string;
  journalDraft: {
    enabled: boolean;
    whatNoticed: string;
    childCommunicated: string;
    parentWondered: string;
    questionForProvider: string;
    tags: string[];
  };
  scheduleUpdateDraft?: {
    enabled: boolean;
    title: string;
    detail: string;
    who: string;
  };
  partnerHandoffDraft?: {
    enabled: boolean;
    to: string;
    summary: string;
    actionItems: string[];
  };
  visitQuestionDraft?: {
    enabled: boolean;
    question: string;
  };
}
