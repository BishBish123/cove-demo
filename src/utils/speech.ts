// Browser-native Web Speech API helper with graceful fallback

let activeTimer: number | null = null;

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors in restricted environments
    }
  }
  if (activeTimer !== null) {
    window.clearTimeout(activeTimer);
    activeTimer = null;
  }
}

export function speakAloud(
  text: string,
  callbacks?: { onStart?: () => void; onEnd?: () => void }
) {
  stopSpeaking();
  const clean = text.trim();
  if (!clean) return;

  callbacks?.onStart?.();

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.rate = 0.92;
      utterance.pitch = 1.02;

      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => /Samantha|Karen|Daniel|Google US English/i.test(v.name)) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (preferred) {
        utterance.voice = preferred;
      }

      let ended = false;
      const finish = () => {
        if (ended) return;
        ended = true;
        if (activeTimer !== null) {
          window.clearTimeout(activeTimer);
          activeTimer = null;
        }
        callbacks?.onEnd?.();
      };

      utterance.onend = finish;
      utterance.onerror = finish;
      window.speechSynthesis.speak(utterance);

      // Safety fallback in case browser doesn't fire onend (common on some mobile/offline engines)
      const estimatedMs = Math.max(1800, Math.min(9000, clean.length * 75));
      activeTimer = window.setTimeout(finish, estimatedMs);
      return;
    } catch {
      // Fall through to timed visual feedback
    }
  }

  activeTimer = window.setTimeout(() => {
    activeTimer = null;
    callbacks?.onEnd?.();
  }, Math.max(1400, Math.min(4500, clean.length * 60)));
}

export interface SpeechRecognitionHandle {
  stop: () => void;
}

export function isVoiceDictationSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startVoiceDictation(callbacks: {
  onTranscript: (text: string) => void;
  onEnd: () => void;
  onError: (reason: string) => void;
}): SpeechRecognitionHandle | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, new () => {
    lang: string;
    interimResults: boolean;
    continuous: boolean;
    onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
    onerror: ((ev: { error: string }) => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
  }>;

  const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Rec) {
    callbacks.onError('unsupported');
    return null;
  }

  try {
    const recognition = new Rec();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      let full = '';
      for (let i = 0; i < event.results.length; i++) {
        full += event.results[i][0].transcript;
      }
      callbacks.onTranscript(full.trim());
    };

    recognition.onerror = (ev) => {
      callbacks.onError(ev.error || 'mic_error');
    };

    recognition.onend = () => {
      callbacks.onEnd();
    };

    recognition.start();
    return {
      stop: () => {
        try {
          recognition.stop();
        } catch {
          // ignore
        }
      },
    };
  } catch {
    callbacks.onError('start_failed');
    return null;
  }
}
