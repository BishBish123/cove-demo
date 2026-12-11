import type { AppState, ScenarioId } from '../types';

export const STORAGE_KEY = 'cove_interactive_prototype_v1';

export const HELP_NEEDS = [
  { id: 'noisy', emoji: '👂', text: 'It’s too noisy', tint: 'lavender' as const },
  { id: 'break', emoji: '🛋️', text: 'I need a break', tint: 'mint' as const },
  { id: 'understand', emoji: '❓', text: 'I don’t understand', tint: 'butter' as const },
  { id: 'task', emoji: '✋', text: 'I need help with a task', tint: 'lavender' as const },
  { id: 'parent', emoji: '💜', text: 'I want my parent', tint: 'peach' as const },
];

export const FEELING_CHOICES = [
  { emoji: '😊', label: 'Good' },
  { emoji: '😌', label: 'Calm' },
  { emoji: '⚡', label: 'Wiggly' },
  { emoji: '😟', label: 'Unsure' },
  { emoji: '😴', label: 'Tired' },
];

export const QUICK_CAREGIVER_REPLIES = [
  'I hear you — I’m coming right now 💜',
  'Take 5 calm minutes in your quiet corner 🛋️',
  'Grab your quiet headphones — you’re doing great 🎧',
  'Let’s do this step together in 1 minute 🤝',
];

export function createInitialState(): AppState {
  return {
    version: 1,
    activeScenario: 'morning',
    childProfile: {
      name: 'Alex',
      age: 7,
      caregiverName: 'Maya',
      partnerName: 'David',
      communicationProfile: {
        understandsVia: [
          'Short familiar action phrases',
          'Real photos of his own items',
          'One step shown at a time',
        ],
        expressesChoiceVia: [
          'Tapping picture cards',
          'Short 2–3 word spoken phrases',
          'Pointing & writing his name',
        ],
        familiarPhrases: ['Get your plate', 'Get your shoes', 'Grab your dino bag', 'Quiet ears'],
        adultHelpContext:
          'Needs an adult beside him during rushed transitions, noisy spaces, or when a step has multiple hidden items.',
      },
    },
    routines: [
      {
        id: 'morning',
        title: 'My morning',
        periodLabel: 'Morning · 7:15 AM',
        emoji: '☀️',
        accent: 'lavender',
        steps: [
          {
            id: 'm-dressed',
            title: 'Get dressed',
            familiarPhrase: 'Put on your cozy clothes',
            detail: 'Choose clothes that feel comfortable.',
            artworkKey: 'clothes',
            showMeHowTip: 'Start with shirt first, then pants and socks. Tag-free blue shirt is on the top shelf.',
            checklistEnabled: false,
            checklist: [
              { id: 'c1', label: 'Shirt', emoji: '👕', checked: false },
              { id: 'c2', label: 'Pants', emoji: '👖', checked: false },
              { id: 'c3', label: 'Socks', emoji: '🧦', checked: false },
            ],
            status: 'done',
          },
          {
            id: 'm-breakfast',
            title: 'Eat breakfast',
            familiarPhrase: 'Get your plate',
            detail: 'Choose something to eat and sit at the table.',
            artworkKey: 'breakfast',
            showMeHowTip: 'Pick cereal or toast, sit at your blue mat, and take a sip of water.',
            checklistEnabled: false,
            checklist: [
              { id: 'b1', label: 'Get your plate', emoji: '🍽️', checked: false },
              { id: 'b2', label: 'Eat breakfast', emoji: '🥣', checked: false },
              { id: 'b3', label: 'Drink water', emoji: '💧', checked: false },
            ],
            status: 'pending',
          },
          {
            id: 'm-teeth',
            title: 'Brush my teeth',
            familiarPhrase: 'Brush front and back',
            detail: 'Put toothpaste on your toothbrush and start brushing.',
            artworkKey: 'teeth',
            showMeHowTip: 'Pea-sized mild mint paste. Brush top teeth, bottom teeth, then spit and rinse.',
            checklistEnabled: false,
            checklist: [
              { id: 't1', label: 'Toothpaste on brush', emoji: '🪥', checked: false },
              { id: 't2', label: 'Brush top & bottom', emoji: '✨', checked: false },
              { id: 't3', label: 'Rinse cup', emoji: '🥤', checked: false },
            ],
            status: 'pending',
          },
          {
            id: 'm-bag',
            title: 'Pack my bag',
            familiarPhrase: 'Grab your dino bag',
            detail: 'Put your water bottle and school things in your bag.',
            artworkKey: 'backpack',
            showMeHowTip: 'Check the side pocket for your blue water bottle and zip the big pocket shut.',
            checklistEnabled: false,
            checklist: [
              { id: 'bag1', label: 'Blue water bottle', emoji: '💧', checked: false },
              { id: 'bag2', label: 'Green lunchbox', emoji: '🥪', checked: false },
              { id: 'bag3', label: 'School folder', emoji: '📁', checked: false },
            ],
            status: 'pending',
          },
          {
            id: 'm-shoes',
            title: 'Put on shoes',
            familiarPhrase: 'Get your shoes',
            detail: 'Slip on your sneakers by the front bench.',
            artworkKey: 'shoes',
            showMeHowTip: 'Sit on the hallway bench, slide heels in, and press both Velcro straps flat.',
            checklistEnabled: false,
            checklist: [
              { id: 's1', label: 'Left sneaker', emoji: '👟', checked: false },
              { id: 's2', label: 'Right sneaker', emoji: '👟', checked: false },
            ],
            status: 'pending',
          },
        ],
      },
      {
        id: 'after_school',
        title: 'After school',
        periodLabel: 'Afternoon · 3:15 PM',
        emoji: '🚙',
        accent: 'mint',
        steps: [
          {
            id: 'a-decompress',
            title: 'Quiet breather',
            familiarPhrase: 'Quiet ears time',
            detail: 'Take 10 minutes with your headphones or pillow corner.',
            artworkKey: 'headphones',
            showMeHowTip: 'No questions right away. Put on your soft headphones and rest until the timer chimes.',
            checklistEnabled: true,
            checklist: [
              { id: 'ad1', label: 'Shoes off by bench', emoji: '👟', checked: false },
              { id: 'ad2', label: 'Headphones on if loud', emoji: '🎧', checked: false },
            ],
            status: 'pending',
          },
          {
            id: 'a-snack',
            title: 'Afternoon snack',
            familiarPhrase: 'Get your plate',
            detail: 'Have apple slices and water at the kitchen counter.',
            artworkKey: 'snack',
            showMeHowTip: 'Open the low fridge drawer for your green snack box.',
            checklistEnabled: false,
            checklist: [
              { id: 'as1', label: 'Wash hands', emoji: '🧼', checked: false },
              { id: 'as2', label: 'Snack & water', emoji: '🍎', checked: false },
            ],
            status: 'pending',
          },
          {
            id: 'a-unpack',
            title: 'Empty school bag',
            familiarPhrase: 'Folder on counter',
            detail: 'Take out your lunchbox and folder so morning is easy.',
            artworkKey: 'backpack',
            showMeHowTip: 'Lunchbox goes near the sink; folder goes in the yellow basket.',
            checklistEnabled: true,
            checklist: [
              { id: 'au1', label: 'Lunchbox to sink', emoji: '🥪', checked: false },
              { id: 'au2', label: 'Folder in basket', emoji: '📁', checked: false },
            ],
            status: 'pending',
          },
        ],
      },
      {
        id: 'bedtime',
        title: 'Bedtime story',
        periodLabel: 'Evening · 7:45 PM',
        emoji: '🌙',
        accent: 'butter',
        steps: [
          {
            id: 'b-pjs',
            title: 'Put on pajamas',
            familiarPhrase: 'Star pajamas on',
            detail: 'Change into your soft starry pajamas.',
            artworkKey: 'pajamas',
            showMeHowTip: 'Your warm pajamas are folded right on the end of your bed.',
            checklistEnabled: false,
            checklist: [],
            status: 'pending',
          },
          {
            id: 'b-teeth',
            title: 'Brush teeth for sleep',
            familiarPhrase: 'Brush front and back',
            detail: 'Quick gentle brush before story time.',
            artworkKey: 'teeth',
            showMeHowTip: 'Use the warm water cup so it feels cozy.',
            checklistEnabled: false,
            checklist: [],
            status: 'pending',
          },
          {
            id: 'b-story',
            title: 'Read bedtime story',
            familiarPhrase: 'Pick one book',
            detail: 'Pick one illustrated story to read together in bed.',
            artworkKey: 'storybook',
            showMeHowTip: 'Choose one book from the top shelf and turn on the warm moon lamp.',
            checklistEnabled: true,
            checklist: [
              { id: 'bs1', label: 'Pick 1 book', emoji: '📖', checked: false },
              { id: 'bs2', label: 'Moon lamp on', emoji: '🌙', checked: false },
            ],
            status: 'pending',
          },
        ],
      },
    ],
    myDayPlan: {
      morningSummary: 'Get ready, then Dad takes you to school.',
      afterSchoolSummary: 'Grandma Rose is picking you up today at 3:15.',
      eveningSummary: 'Dinner together, then starry pajamas & bedtime story.',
      nextUpTitle: 'Next: School',
      nextUpDetail: 'Dad is taking you today.',
      nextUpEmoji: '🏫',
      departureChange: {
        active: false,
        badge: 'Plan change today',
        title: 'Grandma is picking you up',
        detail: 'After school at 3:15, Grandma Rose will meet you in her mint car.',
        who: 'Grandma Rose',
        artworkKey: 'grandma_car',
      },
    },
    familyMilestone: {
      title: 'Something we can do together now',
      subtitle: 'Short grocery trip & choosing Friday fruit together',
      emoji: '🛒',
      currentCount: 3,
      targetCount: 4,
      recentWins: [
        'Got through a 15-minute grocery visit calmly',
        'Wrote his own name on Grandma’s birthday card',
        'Said "Get your shoes" and put both sneakers on',
      ],
    },
    feelingsLog: [
      { id: 'f1', emoji: '😊', label: 'Good', timestamp: 'Today · 7:18 AM' },
    ],
    helpRequests: [
      {
        id: 'hr-seed-1',
        emoji: '✋',
        text: 'I need help with this step: Pack my bag',
        contextStepTitle: 'Pack my bag',
        timestamp: 'Yesterday · 7:48 AM',
        status: 'replied',
        reply: {
          from: 'David (Dad)',
          text: 'Coming right now! Let’s check the kitchen counter for your blue water bottle.',
          timestamp: 'Yesterday · 7:49 AM',
        },
      },
    ],
    journalEntries: [
      {
        id: 'j1',
        isoDate: '2026-12-10',
        dateLabel: 'Yesterday · 7:50 AM',
        observer: 'David (Dad)',
        rawNote:
          'Alex got stuck on Pack my bag for the third morning this week and tapped Help me. He couldn’t spot his water bottle on the counter and looked frustrated until I laid out the 3 items side by side.',
        whatNoticed: 'Paused during "Pack my bag" for the third morning this week when water bottle wasn’t visible.',
        childCommunicated: 'Tapped "I need help with this step: Pack my bag".',
        parentWondered: 'Whether a 3-item picture checklist inside "Show me how" would keep him moving independently.',
        questionForProvider: '',
        tags: ['morning-routine', 'independence'],
        linkedRoutineId: 'morning',
        linkedStepId: 'm-bag',
        attachments: [],
        sharedWith: ['Maya (Mom)'],
        includeInVisitPrep: false,
      },
      {
        id: 'j2',
        isoDate: '2026-12-08',
        dateLabel: 'Dec 8 · 11:35 AM',
        observer: 'Maya (Mom)',
        rawNote:
          'School nurse called to send Alex home — sweating heavily on forehead and pressing his fingers hard into his stomach before lunch. He wasn’t having a meltdown; he quietly sat down and tapped I need a break. This is the second time since November. I want to know if he is hurting physically.',
        whatNoticed: 'Heavy forehead sweating and pressing fingers firmly into his stomach right before lunch (2nd time since Nov).',
        childCommunicated: 'Sat quietly and tapped "I need a break"; pointed toward stomach when I arrived.',
        parentWondered: 'Whether he is experiencing GI discomfort/pain that gets overlooked as "school stress."',
        questionForProvider: 'Could the recurring sweating + pressing his stomach before meals be physical pain or GI discomfort we should evaluate?',
        tags: ['physical-comfort', 'visit-prep', 'school'],
        attachments: [
          { id: 'att-1', name: 'School Nurse Note — Dec 8.pdf', kind: 'report' },
        ],
        sharedWith: ['David (Dad)'],
        includeInVisitPrep: true,
      },
      {
        id: 'j3',
        isoDate: '2026-12-05',
        dateLabel: 'Dec 5 · 4:10 PM',
        observer: 'Maya (Mom)',
        rawNote:
          'Took Alex to the indoor trampoline park. He covered his ears when the birthday group cheered, BUT he kept smiling, bouncing, and signed "more". Covering his ears didn’t mean he wanted to leave — he just wanted quieter sound.',
        whatNoticed: 'Covered ears during loud birthday cheering at trampoline park while continuing to smile and bounce.',
        childCommunicated: 'Kept smiling and indicated "more" — stayed happily once we put on soft headphones.',
        parentWondered: 'Good reminder not to assume ear-covering means "leave immediately."',
        questionForProvider: '',
        tags: ['sensory', 'communication'],
        attachments: [],
        sharedWith: ['David (Dad)', 'Grandma Rose'],
        includeInVisitPrep: false,
      },
      {
        id: 'j4',
        isoDate: '2026-11-26',
        dateLabel: 'Nov 26 · 6:20 PM',
        observer: 'Maya (Mom)',
        rawNote:
          'Huge speech/comprehension win! Used the exact consistent phrase "Get your plate" at dinner and he walked right over without hesitation. School tried "Get your shoes" the next day and it worked there too.',
        whatNoticed: 'Immediate calm follow-through when using consistent familiar action phrases ("Get your plate", "Get your shoes").',
        childCommunicated: 'Followed phrase independently and said "shoes" out loud.',
        parentWondered: 'Let’s share our exact phrase list with Grandma and Ms. Claire so everyone uses the same wording.',
        questionForProvider: 'How can speech therapy build on the consistent 3-word action phrases he already responds to?',
        tags: ['communication', 'visit-prep', 'speech'],
        attachments: [
          { id: 'att-2', name: 'Familiar Phrase List (Home + School).txt', kind: 'note' },
        ],
        sharedWith: ['Ms. Claire (Teacher)', 'Grandma Rose'],
        includeInVisitPrep: true,
      },
      {
        id: 'j5',
        isoDate: '2026-11-19',
        dateLabel: 'Nov 19 · 12:05 PM',
        observer: 'Maya (Mom)',
        rawNote:
          'First time we noticed the stomach pressing + sweating episode at home after snack. Lasted about 20 minutes, settled when lying on his left side with a cool washcloth.',
        whatNoticed: 'First recorded episode of sudden sweating and pressing fingers into stomach after eating; lasted ~20 min.',
        childCommunicated: 'Lay down on couch and pulled my hand to his stomach.',
        parentWondered: 'Keep exact dates so Dr. Patel can see the timeline instead of us trying to recall from memory.',
        questionForProvider: 'Does timing right around meals point toward reflux, constipation, or something else we should check?',
        tags: ['physical-comfort', 'visit-prep'],
        attachments: [],
        sharedWith: ['David (Dad)'],
        includeInVisitPrep: true,
      },
    ],
    partnerHandoffs: [
      {
        id: 'h1',
        timestamp: 'Today · 7:05 AM',
        from: 'Maya',
        to: 'David',
        summary: 'Smooth wake-up! Alex slept well. Grandma Rose is picking up at 3:15 so I already noted it for after school.',
        actionItems: [
          'Check blue water bottle goes into dino bag',
          'Remind Alex before drop-off that Grandma is picking up',
        ],
        acknowledged: false,
      },
    ],
    followUps: [
      {
        id: 'fu1',
        title: 'Dr. Patel — Pediatric follow-up',
        contact: 'Dr. Patel’s Office · (555) 234-8910',
        dueDate: 'Thu, Dec 17 · 10:00 AM',
        nextStep: 'Bring 1-page Visit Summary & ask about stomach/sweating episodes',
        docsNeeded: ['One-page Cove Visit Brief', 'School Nurse Note (Dec 8)'],
        notes: 'Ask for the quiet corner exam room; nurse sitting with Alex lets Maya finish talking.',
        status: 'open',
      },
      {
        id: 'fu2',
        title: 'Speech therapy local waitlist check-in',
        contact: 'Riverbend Pediatric Speech · Intake desk',
        dueDate: 'Mon, Dec 14',
        nextStep: 'Call to confirm updated referral was received and ask current wait estimate',
        docsNeeded: ['Pediatrician referral copy', 'Current familiar phrases list'],
        notes: 'Last call on Nov 28 (spoke with Denise) — told us to check back in 2 weeks.',
        status: 'waiting',
      },
      {
        id: 'fu3',
        title: 'Insurance pre-authorization follow-up',
        contact: 'Member Services · Ref #48291-A',
        dueDate: 'Fri, Dec 18',
        nextStep: 'Confirm receipt of in-home support justification letter',
        docsNeeded: ['Parent justification letter', 'Clinic summary PDF'],
        notes: 'Keep call log & reference numbers right here so we don’t have to dig through the binder.',
        status: 'open',
      },
    ],
    insights: [
      {
        id: 'ins-bag',
        title: '“Pack my bag” needed help 3 mornings this week',
        subtitle: 'Routine friction · Morning',
        category: 'routine',
        observationSummary:
          'Alex tapped "Help me" on Pack my bag on Mon, Wed, and Thu. In two notes, David mentioned the water bottle wasn’t visible on the counter.',
        evidence: [
          { date: 'Thu · 7:48 AM', observer: 'Alex + David', detail: 'Tapped Help me; water bottle was behind toaster.' },
          { date: 'Wed · 7:44 AM', observer: 'Alex', detail: 'Tapped "I need help with a task" on Pack my bag.' },
          { date: 'Mon · 7:51 AM', observer: 'Maya', detail: 'Needed reminder for folder + lunchbox.' },
        ],
        certaintyNote: 'Observed: Help was requested specifically on the Pack my bag step before leaving.',
        uncertaintyNote: 'Uncertain: Whether he felt rushed or simply couldn’t remember all 3 hidden items.',
        suggestedAction: {
          type: 'enable_bag_checklist',
          label: 'Add 3-item picture checklist to “Pack my bag”',
          previewDescription:
            'Turns on an interactive visual checklist (Water bottle, Lunchbox, School folder) right inside Alex’s "Pack my bag" step.',
          applied: false,
        },
      },
      {
        id: 'ins-brush',
        title: 'Does brushing teeth go smoother after breakfast?',
        subtitle: 'Practical step order test · Morning',
        category: 'routine',
        observationSummary:
          'On mornings when Alex ate first and brushed right after, transitions out the door took ~6 fewer minutes with zero "Do later" taps.',
        evidence: [
          { date: 'Dec 9', observer: 'Maya', detail: 'Ate first → brushed right away without resistance.' },
          { date: 'Dec 6', observer: 'David', detail: 'Brushed before breakfast → asked for break mid-morning.' },
        ],
        certaintyNote: 'Observed: Morning order already puts Eat breakfast before Brush my teeth — you can test swapping anytime.',
        uncertaintyNote: 'Uncertain: Only 4 mornings tracked so far; try for a week and decide if it actually feels easier.',
        suggestedAction: {
          type: 'swap_breakfast_brush',
          label: 'Swap Breakfast & Brush teeth order to test',
          previewDescription:
            'Switches the order of "Eat breakfast" and "Brush my teeth" on Alex’s Morning routine so you can test which sequence feels smoother.',
          applied: false,
        },
      },
      {
        id: 'ins-ears',
        title: 'Covering ears at the trampoline park',
        subtitle: 'Sensory cue · Parent context preserved',
        category: 'sensory',
        observationSummary:
          'Alex covered his ears when a group cheered loudly, AND Maya noted he kept smiling and asked for "more" once wearing soft headphones.',
        evidence: [
          { date: 'Dec 5 · 4:10 PM', observer: 'Maya (Mom)', detail: 'Covered ears during cheering, still smiled and bounced happily.' },
        ],
        certaintyNote: 'Observed: Noise support (headphones) helped him stay comfortably.',
        uncertaintyNote: 'Important: Ear-covering here did NOT mean "wants to leave" — tap below if you want to refine this interpretation.',
        parentCorrection: 'Confirmed by Maya: He loved being there — just needed headphones for loud bursts.',
        suggestedAction: {
          type: 'add_headphones_step',
          label: 'Add “Pack quiet headphones” reminder to Morning',
          previewDescription:
            'Adds a quick "Quiet ears" headphones check right into Alex’s morning routine so they’re always handy.',
          applied: false,
        },
      },
    ],
    concernBundles: [
      {
        id: 'cb-stomach',
        concern: 'Stomach pressing & sweating episodes',
        emoji: '🩺',
        summary: 'Connects your dated observations, school nurse note, and appointment question in one place.',
        linkedTag: 'physical-comfort',
        reviewedGuideTitle: 'Preparing clear symptom timelines for pediatric visits',
        reviewedGuidePoints: [
          'Lead with 2–3 dated concrete observations (what you saw, duration, what helped) rather than labels.',
          'Note what happened right before (meals, activity, temperature) and what your child communicated.',
          'Ask directly: “Could this be physical pain or GI discomfort we should check separately from autism/ADHD?”',
        ],
        honestBoundaryNote:
          'Cove organizes your observations so clinicians take them seriously — it never diagnoses or recommends medication/supplement changes.',
        appointmentQuestion:
          'Could Alex’s recurring sweating and pressing his stomach before meals (Nov 19 & Dec 8) be GI discomfort or pain we should evaluate?',
        nextAction: 'Review inside “Prepare for a Visit” before Dec 17 appointment with Dr. Patel.',
      },
      {
        id: 'cb-speech',
        concern: 'Consistent phrases & expressive speech',
        emoji: '💬',
        summary: 'Shared wording across home, Grandma, and school so Alex hears the exact cues he recognizes.',
        linkedTag: 'communication',
        reviewedGuideTitle: 'Using consistent action phrases alongside real photos',
        reviewedGuidePoints: [
          'Keep cue phrases short and identical across caregivers (e.g., always “Get your shoes”, not “Find your footwear”).',
          'Pair each phrase with a photo of the child’s actual belonging rather than generic clipart.',
          'Honor every mode of communication — tapping a card, pointing, writing, or speaking.',
        ],
        honestBoundaryNote:
          'Personalization starts with what your child already recognizes today — no AI guessing required.',
        appointmentQuestion:
          'How can our speech therapist build on the 3-word familiar phrases Alex already responds to (“Get your plate”, “Get your shoes”)?',
        nextAction: 'Share Alex’s Familiar Phrases list with Grandma Rose and Ms. Claire.',
      },
      {
        id: 'cb-morning',
        concern: 'Calmer mornings & leaving the house',
        emoji: '☀️',
        summary: 'Reducing transition friction using one-step visuals and advance notice of pickup changes.',
        linkedTag: 'morning-routine',
        reviewedGuideTitle: 'One-step visual pacing & “For later” flexibility',
        reviewedGuidePoints: [
          'Show one step at a time with a clear “Show me how” checklist only on the tricky step.',
          'Allow “Do later” with Undo so a hard step doesn’t stall the entire morning.',
          'Preview pickup changes (“Grandma is picking you up”) in the morning before leaving.',
        ],
        honestBoundaryNote:
          'Every child’s pace varies day to day; treat suggestions as low-pressure experiments you can keep or undo.',
        appointmentQuestion:
          'Are there occupational therapy strategies we can pair with our visual morning steps?',
        nextAction: 'Try the “Pack my bag” picture checklist for 3 mornings and see if Alex taps Help less.',
      },
    ],
    visitPrep: {
      providerName: 'Dr. Patel (Pediatrician)',
      visitDate: 'Thu, Dec 17 · 10:00 AM',
      mainQuestions: [
        'Could the recurring sweating + pressing his stomach before meals (Nov 19 & Dec 8) be physical pain or GI discomfort?',
        'How can we coordinate speech therapy support around the familiar action phrases Alex already responds to?',
      ],
      practicalVisitTip:
        'Give Alex 2 minutes with his drawing pad before exam; having a nurse stay beside him lets Maya finish our conversation calmly.',
      extraNotes: 'Goal for this 1-page summary: readable in under 60 seconds before walking into the exam room.',
    },
    isOffline: false,
    onboardingSeen: true,
  };
}

export function applyScenarioPreset(state: AppState, scenario: ScenarioId): AppState {
  const next: AppState = JSON.parse(JSON.stringify(state));
  next.activeScenario = scenario;

  if (scenario === 'morning') {
    next.myDayPlan.nextUpTitle = 'Next: School';
    next.myDayPlan.nextUpDetail = 'Dad is taking you today.';
    next.myDayPlan.nextUpEmoji = '🏫';
    next.myDayPlan.departureChange.active = false;
  } else if (scenario === 'changed_departure') {
    next.myDayPlan.nextUpTitle = 'Plan change: After school';
    next.myDayPlan.nextUpDetail = 'Grandma Rose is picking you up today at 3:15.';
    next.myDayPlan.nextUpEmoji = '🚙';
    next.myDayPlan.departureChange = {
      active: true,
      badge: 'Changed departure today',
      title: 'Grandma is picking you up',
      detail: 'After school at 3:15, Grandma Rose will meet you in her mint car instead of Dad.',
      who: 'Grandma Rose',
      artworkKey: 'grandma_car',
    };
  } else if (scenario === 'after_school') {
    next.myDayPlan.nextUpTitle = 'Next: Quiet time & snack';
    next.myDayPlan.nextUpDetail = 'Headphones first, then apple slices with Grandma.';
    next.myDayPlan.nextUpEmoji = '🍎';
    next.myDayPlan.departureChange = {
      active: true,
      badge: 'With Grandma today',
      title: 'Home with Grandma Rose',
      detail: 'Dad is home at 5:30 for dinner.',
      who: 'Grandma Rose',
      artworkKey: 'grandma_car',
    };
  } else if (scenario === 'bedtime_story') {
    next.myDayPlan.nextUpTitle = 'Next: Sleep & dream';
    next.myDayPlan.nextUpDetail = 'Pick one story book and turn on your moon lamp.';
    next.myDayPlan.nextUpEmoji = '🌙';
    next.myDayPlan.departureChange.active = false;
  }

  return next;
}
