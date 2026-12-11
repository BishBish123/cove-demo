import type { CaptureDraftResult } from '../types';

export interface VoiceDemoSample {
  id: string;
  label: string;
  observer: string;
  transcript: string;
}

export const VOICE_DEMO_SAMPLES: VoiceDemoSample[] = [
  {
    id: 'stomach-visit',
    label: 'School call + doctor question',
    observer: 'Maya (Mom)',
    transcript:
      'School called at 11:20 because Alex was sweating heavily and pressing his fingers into his stomach before lunch. He tapped "I need a break" and pointed at his belly. I wonder if he was actually hurting or had reflux. Need to ask Dr. Patel next Thursday and remind David to pack the quiet headphones tonight.',
  },
  {
    id: 'pickup-change',
    label: 'Pickup change + partner handoff',
    observer: 'David (Dad)',
    transcript:
      'Grandma Rose is picking Alex up after school today at 3:15 because my meeting ran late. Alex loved saying "Get your shoes" this morning and got through the whole morning routine smoothly. Remind Maya to grab the green lunchbox from his backpack tonight.',
  },
  {
    id: 'bag-friction',
    label: 'Morning bag step + speech win',
    observer: 'Maya (Mom)',
    transcript:
      'Alex got stuck on packing his bag again and tapped Help me because he could not spot his water bottle. Once we showed him the checklist he smiled and said "water in bag" out loud! Want to share that speech progress with Ms. Claire.',
  },
];

/**
 * Deterministic client-side organizer: turns one messy parent voice/text update
 * into structured, reviewable drafts while ALWAYS preserving the verbatim original note.
 */
export function parseQuickCapture(
  rawText: string,
  observer: string,
  partnerName: string
): CaptureDraftResult {
  const clean = rawText.trim();
  const lower = clean.toLowerCase();

  // Extract tags cleanly
  const tags: string[] = [];
  if (/stomach|belly|sweat|pain|hurt|reflux|sleep|eat|lunch/.test(lower)) tags.push('physical-comfort');
  if (/bag|backpack|morning|shoes|brush|teeth|breakfast|dressed/.test(lower)) tags.push('morning-routine');
  if (/noisy|loud|ears|headphones|quiet|sensory|break/.test(lower)) tags.push('sensory');
  if (/speech|said|word|phrase|talk|communicat|tapped|pointed/.test(lower)) tags.push('communication');
  if (/grandma|pickup|pick up|pick him|school|drop off|after school/.test(lower)) tags.push('schedule');
  if (/doctor|dr\.|patel|therapist|appointment|visit|ask/.test(lower)) tags.push('visit-prep');
  if (tags.length === 0) tags.push('daily-note');

  // Extract what child communicated (if mentioned)
  let childCommunicated = '';
  const quoteMatch = clean.match(/(?:tapped|said|shared|pointed(?:\s+at)?)\s+([^.!?]+)/i);
  if (quoteMatch) {
    childCommunicated = quoteMatch[0].trim();
  } else if (/too noisy|need a break|help me|want my parent/.test(lower)) {
    childCommunicated = 'Used Help screen to signal a need';
  }

  // Extract what parent wondered
  let parentWondered = '';
  const wonderMatch = clean.match(/(?:i wonder|wondering|maybe|could be|not sure if)[^.!?]*/i);
  if (wonderMatch) {
    parentWondered = wonderMatch[0].trim();
  }

  // Extract provider / appointment question (handling abbreviations like "Dr." or "Ms.")
  let questionForProvider = '';
  const safeClean = clean.replace(/\b(Dr|Mr|Mrs|Ms|St)\./g, '$1__DOT__');
  const askMatch = safeClean.match(/(?:need to ask|ask|question for|check with)\s+[^.!?]+/i);
  if (askMatch) {
    let rawAsk = askMatch[0]
      .replace(/__DOT__/g, '.')
      .trim()
      .replace(/^need to /i, '')
      .replace(/\s+and\s+remind\s+.+$/i, '');
    if (/stomach|sweat|hurt|reflux/.test(lower) && !/stomach|sweat|pain|reflux/.test(rawAsk.toLowerCase())) {
      rawAsk = `${rawAsk} about the stomach pressing and sweating episodes`;
    }
    questionForProvider = rawAsk.charAt(0).toUpperCase() + rawAsk.slice(1);
    if (!questionForProvider.endsWith('?')) questionForProvider += '?';
  } else if (/stomach|sweat|hurt/.test(lower)) {
    questionForProvider =
      'Could the sweating and stomach pressing be physical pain or GI discomfort rather than behavior?';
  }

  // Detect schedule / pickup change
  let scheduleUpdateDraft: CaptureDraftResult['scheduleUpdateDraft'];
  if (/grandma|nana|aunt|uncle|dad|mom|pick(?:ing)?\s+(?:alex|him|her|them)?\s*up|after school/i.test(clean)) {
    const whoMatch = clean.match(/(Grandma(?:\s+Rose)?|Nana(?:\s+Rose)?|Dad|David|Mom|Maya|Aunt\s+\w+)/i);
    const who = whoMatch ? whoMatch[1] : 'Grandma Rose';
    const timeMatch = clean.match(/at\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?/i);
    const timeStr = timeMatch ? ` ${timeMatch[0]}` : ' today';
    scheduleUpdateDraft = {
      enabled: true,
      title: `${who} is picking you up`,
      detail: `${who} is picking you up after school${timeStr}.`,
      who,
    };
  }

  // Detect partner handoff / reminder
  let partnerHandoffDraft: CaptureDraftResult['partnerHandoffDraft'];
  const remindMatch = clean.match(/(?:remind|tell|let)\s+(\w+)\s+(?:to\s+)?([^.!?]+)/i);
  if (remindMatch || /tonight|tomorrow|handoff|headphone|lunchbox/i.test(clean)) {
    const targetPerson = remindMatch ? remindMatch[1] : partnerName;
    const actionItem = remindMatch
      ? `${remindMatch[2].trim().charAt(0).toUpperCase()}${remindMatch[2].trim().slice(1)}`
      : clean.length > 90
      ? clean.slice(0, 88) + '…'
      : clean;
    partnerHandoffDraft = {
      enabled: true,
      to: targetPerson,
      summary: `Handoff from ${observer.split(' ')[0]}: ${actionItem}`,
      actionItems: [actionItem],
    };
  }

  // Build clean concise "whatNoticed"
  const firstSentence = clean.split(/(?<=[.!?])\s+/)[0] || clean;

  return {
    rawNote: clean,
    observer,
    journalDraft: {
      enabled: true,
      whatNoticed: firstSentence,
      childCommunicated,
      parentWondered,
      questionForProvider,
      tags,
    },
    scheduleUpdateDraft,
    partnerHandoffDraft,
    visitQuestionDraft: questionForProvider
      ? {
          enabled: true,
          question: questionForProvider,
        }
      : undefined,
  };
}
