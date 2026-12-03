import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CLIPPY_CONTEXTUAL_DIALOGUE,
  CLIPPY_INTRO_ENTRY,
  CLIPPY_STAGE_DIALOGUE,
} from '../data/clippyDialogue';
import type {
  ClippyDialogueEntry,
  ClippyMoodState,
  ClippyStage,
  ClippyTriggerId,
} from '../data/clippyDialogue';

const SESSION_STORAGE_KEY = 'yash-portfolio-clippy-session-v1';
const INITIAL_APPEARANCE_MS = 10_000;
const SPEECH_DURATION_MS = 6_000;
const MIN_BUBBLE_INTERVAL_MS = 20_000;
const MAX_UNSOLICITED_PER_SESSION = 3;
const INACTIVITY_SLEEP_MS = 30_000;
const SILENT_PEEK_COOLDOWN_MS = 8_000;
const AMBIENT_CHECK_MS = 28_000;

interface ClippySessionState {
  unsolicitedCount: number;
  hasIntroduced: boolean;
  dismissed: boolean;
  discoveredTriggers: ClippyTriggerId[];
  usedDialogueIds: string[];
  lastBubbleAt: number;
}

const DEFAULT_SESSION_STATE: ClippySessionState = {
  unsolicitedCount: 0,
  hasIntroduced: false,
  dismissed: false,
  discoveredTriggers: [],
  usedDialogueIds: [],
  lastBubbleAt: 0,
};

function readSessionState(): ClippySessionState {
  if (typeof window === 'undefined') return { ...DEFAULT_SESSION_STATE };
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SESSION_STATE };
    const parsed = JSON.parse(raw) as Partial<ClippySessionState>;
    return {
      unsolicitedCount:
        typeof parsed.unsolicitedCount === 'number'
          ? parsed.unsolicitedCount
          : 0,
      hasIntroduced: Boolean(parsed.hasIntroduced),
      dismissed: Boolean(parsed.dismissed),
      discoveredTriggers: Array.isArray(parsed.discoveredTriggers)
        ? parsed.discoveredTriggers
        : [],
      usedDialogueIds: Array.isArray(parsed.usedDialogueIds)
        ? parsed.usedDialogueIds
        : [],
      lastBubbleAt:
        typeof parsed.lastBubbleAt === 'number' ? parsed.lastBubbleAt : 0,
    };
  } catch {
    return { ...DEFAULT_SESSION_STATE };
  }
}

function writeSessionState(state: ClippySessionState): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function getStageForSession(session: ClippySessionState): ClippyStage {
  if (session.discoveredTriggers.length >= 2) return 'accomplice';
  if (session.discoveredTriggers.length >= 1) return 'investigator';
  return 'newcomer';
}

function pickUnusedEntry(
  entries: ClippyDialogueEntry[],
  usedIds: string[]
): ClippyDialogueEntry | null {
  const available = entries.filter((entry) => !usedIds.includes(entry.id));
  if (available.length === 0) return null;
  return available[Math.floor(Math.random() * available.length)];
}

export function useClippyController(
  isDesktopReady: boolean,
  isSuppressed = false
) {
  const initialSession = useRef<ClippySessionState | null>(null);
  if (initialSession.current === null) {
    initialSession.current = readSessionState();
  }

  const sessionRef = useRef<ClippySessionState>(initialSession.current);
  const [mood, setMood] = useState<ClippyMoodState>('hidden');
  const [speechText, setSpeechText] = useState<string | null>(null);
  const [isDismissed, setIsDismissed] = useState<boolean>(
    initialSession.current.dismissed
  );

  const moodRef = useRef<ClippyMoodState>('hidden');
  const speechRef = useRef<string | null>(null);
  const suppressedRef = useRef<boolean>(isSuppressed);
  suppressedRef.current = isSuppressed;
  const desktopReadyAtRef = useRef<number | null>(null);
  const sequenceTimersRef = useRef<number[]>([]);
  const introTimerRef = useRef<number | null>(null);
  const sleepTimerRef = useRef<number | null>(null);
  const ambientTimerRef = useRef<number | null>(null);
  const lastSilentPeekAtRef = useRef<number>(0);
  const lastUserActivityAtRef = useRef<number>(Date.now());

  const setMoodSynced = useCallback((next: ClippyMoodState) => {
    moodRef.current = next;
    setMood(next);
  }, []);

  const setSpeechSynced = useCallback((next: string | null) => {
    speechRef.current = next;
    setSpeechText(next);
  }, []);

  const clearSequenceTimers = useCallback(() => {
    for (const id of sequenceTimersRef.current) {
      window.clearTimeout(id);
    }
    sequenceTimersRef.current = [];
  }, []);

  const scheduleStep = useCallback((delayMs: number, fn: () => void) => {
    const id = window.setTimeout(fn, delayMs);
    sequenceTimersRef.current.push(id);
  }, []);

  const persistSession = useCallback((updater: (prev: ClippySessionState) => ClippySessionState) => {
    const next = updater(sessionRef.current);
    sessionRef.current = next;
    writeSessionState(next);
    return next;
  }, []);

  const runSpeechAppearance = useCallback(
    (
      entry: ClippyDialogueEntry,
      options?: { lookFirst?: boolean; isUnsolicited?: boolean }
    ) => {
      if (sessionRef.current.dismissed || suppressedRef.current) return;
      clearSequenceTimers();

      const now = Date.now();
      persistSession((prev) => ({
        ...prev,
        lastBubbleAt: now,
        usedDialogueIds: prev.usedDialogueIds.includes(entry.id)
          ? prev.usedDialogueIds
          : [...prev.usedDialogueIds, entry.id],
        unsolicitedCount: options?.isUnsolicited
          ? prev.unsolicitedCount + 1
          : prev.unsolicitedCount,
        hasIntroduced:
          entry.id === CLIPPY_INTRO_ENTRY.id ? true : prev.hasIntroduced,
      }));

      setSpeechSynced(null);
      setMoodSynced('peeking');

      const speechStartMs = options?.lookFirst ? 1900 : 650;
      if (options?.lookFirst) {
        scheduleStep(750, () => setMoodSynced('looking'));
      }

      scheduleStep(speechStartMs, () => {
        setMoodSynced(entry.reactionState);
        setSpeechSynced(entry.text);
      });

      scheduleStep(speechStartMs + SPEECH_DURATION_MS, () => {
        setSpeechSynced(null);
        setMoodSynced('looking');
      });

      scheduleStep(speechStartMs + SPEECH_DURATION_MS + 900, () => {
        setMoodSynced('hiding');
      });

      scheduleStep(speechStartMs + SPEECH_DURATION_MS + 1550, () => {
        setMoodSynced('hidden');
      });
    },
    [clearSequenceTimers, persistSession, scheduleStep, setMoodSynced, setSpeechSynced]
  );

  const runSilentPeek = useCallback(
    (reaction: ClippyMoodState = 'looking') => {
      const now = Date.now();
      if (
        sessionRef.current.dismissed ||
        suppressedRef.current ||
        moodRef.current !== 'hidden' ||
        speechRef.current !== null ||
        now - lastSilentPeekAtRef.current < SILENT_PEEK_COOLDOWN_MS
      ) {
        return;
      }

      lastSilentPeekAtRef.current = now;
      clearSequenceTimers();
      setMoodSynced('peeking');
      scheduleStep(650, () => setMoodSynced(reaction));
      scheduleStep(2300, () => setMoodSynced('hiding'));
      scheduleStep(2950, () => setMoodSynced('hidden'));
    },
    [clearSequenceTimers, scheduleStep, setMoodSynced]
  );

  const triggerEvent = useCallback(
    (triggerId: ClippyTriggerId) => {
      const session = sessionRef.current;
      if (!isDesktopReady || session.dismissed) return;

      const updated = persistSession((prev) => ({
        ...prev,
        discoveredTriggers: prev.discoveredTriggers.includes(triggerId)
          ? prev.discoveredTriggers
          : [...prev.discoveredTriggers, triggerId],
      }));

      if (speechRef.current !== null || suppressedRef.current) return;

      const now = Date.now();
      const canSpeak = now - updated.lastBubbleAt >= MIN_BUBBLE_INTERVAL_MS;
      const contextEntries = CLIPPY_CONTEXTUAL_DIALOGUE[triggerId];
      const freshContextEntry = pickUnusedEntry(
        contextEntries,
        updated.usedDialogueIds
      );

      if (canSpeak && freshContextEntry) {
        runSpeechAppearance(freshContextEntry, { lookFirst: false });
        return;
      }

      // If this trigger has no unused contextual line left, allow stage remarks within unsolicited cap
      if (
        canSpeak &&
        !freshContextEntry &&
        updated.unsolicitedCount < MAX_UNSOLICITED_PER_SESSION
      ) {
        const stage = getStageForSession(updated);
        if (stage !== 'newcomer') {
          const stageEntry = pickUnusedEntry(
            CLIPPY_STAGE_DIALOGUE[stage],
            updated.usedDialogueIds
          );
          if (stageEntry) {
            runSpeechAppearance(stageEntry, {
              lookFirst: false,
              isUnsolicited: true,
            });
            return;
          }
        }
      }

      // Otherwise perform a subtle silent reaction (no bubble spam)
      const silentReaction = contextEntries[0]?.reactionState ?? 'excited';
      runSilentPeek(silentReaction);
    },
    [isDesktopReady, persistSession, runSilentPeek, runSpeechAppearance]
  );

  const dismissBubble = useCallback(() => {
    if (speechRef.current === null) return;
    clearSequenceTimers();
    setSpeechSynced(null);
    setMoodSynced('looking');
    scheduleStep(700, () => setMoodSynced('hiding'));
    scheduleStep(1350, () => setMoodSynced('hidden'));
  }, [clearSequenceTimers, scheduleStep, setMoodSynced, setSpeechSynced]);

  const dismissClippy = useCallback(() => {
    clearSequenceTimers();
    if (introTimerRef.current !== null) {
      window.clearTimeout(introTimerRef.current);
      introTimerRef.current = null;
    }
    if (sleepTimerRef.current !== null) {
      window.clearTimeout(sleepTimerRef.current);
      sleepTimerRef.current = null;
    }
    if (ambientTimerRef.current !== null) {
      window.clearInterval(ambientTimerRef.current);
      ambientTimerRef.current = null;
    }
    setSpeechSynced(null);
    persistSession((prev) => ({ ...prev, dismissed: true }));
    setIsDismissed(true);
    setMoodSynced('hiding');
    scheduleStep(550, () => setMoodSynced('hidden'));
  }, [
    clearSequenceTimers,
    persistSession,
    scheduleStep,
    setMoodSynced,
    setSpeechSynced,
  ]);

  // Hide Clippy immediately whenever suppressed (e.g., while icon snap-back toast is active)
  useEffect(() => {
    if (!isSuppressed) return;
    if (moodRef.current !== 'hidden' && moodRef.current !== 'hiding') {
      clearSequenceTimers();
      setSpeechSynced(null);
      setMoodSynced('hiding');
      scheduleStep(450, () => setMoodSynced('hidden'));
    }
  }, [clearSequenceTimers, isSuppressed, scheduleStep, setMoodSynced, setSpeechSynced]);

  // Initial appearance ~10s after desktop becomes visible
  useEffect(() => {
    if (!isDesktopReady || isDismissed || isSuppressed) return;
    if (desktopReadyAtRef.current === null) {
      desktopReadyAtRef.current = Date.now();
    }
    const session = sessionRef.current;
    if (
      session.hasIntroduced ||
      session.unsolicitedCount >= MAX_UNSOLICITED_PER_SESSION
    ) {
      return;
    }

    const elapsed = Date.now() - desktopReadyAtRef.current;
    const delayMs = Math.max(1200, INITIAL_APPEARANCE_MS - elapsed);

    introTimerRef.current = window.setTimeout(() => {
      if (
        sessionRef.current.dismissed ||
        sessionRef.current.hasIntroduced ||
        suppressedRef.current ||
        speechRef.current !== null
      ) {
        return;
      }
      runSpeechAppearance(CLIPPY_INTRO_ENTRY, {
        lookFirst: true,
        isUnsolicited: true,
      });
    }, delayMs);

    return () => {
      if (introTimerRef.current !== null) {
        window.clearTimeout(introTimerRef.current);
        introTimerRef.current = null;
      }
    };
  }, [isDesktopReady, isDismissed, isSuppressed, runSpeechAppearance]);

  // Inactivity sleep behavior (~30s) & wake-up on activity (no speech bubble)
  useEffect(() => {
    if (!isDesktopReady || isDismissed) return;

    let lastActivityTick = 0;

    const resetInactivityTimer = () => {
      if (sleepTimerRef.current !== null) {
        window.clearTimeout(sleepTimerRef.current);
      }

      if (moodRef.current === 'sleeping') {
        clearSequenceTimers();
        setMoodSynced('surprised');
        scheduleStep(800, () => setMoodSynced('hiding'));
        scheduleStep(1400, () => setMoodSynced('hidden'));
      }

      sleepTimerRef.current = window.setTimeout(() => {
        if (
          sessionRef.current.dismissed ||
          suppressedRef.current ||
          speechRef.current !== null ||
          moodRef.current !== 'hidden'
        ) {
          return;
        }
        clearSequenceTimers();
        setMoodSynced('peeking');
        scheduleStep(700, () => setMoodSynced('sleeping'));
      }, INACTIVITY_SLEEP_MS);
    };

    const handleUserActivity = () => {
      const now = Date.now();
      if (now - lastActivityTick < 350) return;
      lastActivityTick = now;
      lastUserActivityAtRef.current = now;
      resetInactivityTimer();
    };

    resetInactivityTimer();
    window.addEventListener('pointerdown', handleUserActivity);
    window.addEventListener('pointermove', handleUserActivity, { passive: true });
    window.addEventListener('keydown', handleUserActivity);

    return () => {
      if (sleepTimerRef.current !== null) {
        window.clearTimeout(sleepTimerRef.current);
        sleepTimerRef.current = null;
      }
      window.removeEventListener('pointerdown', handleUserActivity);
      window.removeEventListener('pointermove', handleUserActivity);
      window.removeEventListener('keydown', handleUserActivity);
    };
  }, [
    clearSequenceTimers,
    isDesktopReady,
    isDismissed,
    scheduleStep,
    setMoodSynced,
  ]);

  // Occasional independent ambient peeks / stage remarks (respecting 3 unsolicited limit)
  useEffect(() => {
    if (!isDesktopReady || isDismissed) return;

    ambientTimerRef.current = window.setInterval(() => {
      const session = sessionRef.current;
      if (
        session.dismissed ||
        suppressedRef.current ||
        !session.hasIntroduced ||
        moodRef.current !== 'hidden' ||
        speechRef.current !== null
      ) {
        return;
      }

      const now = Date.now();
      const recentlyActive = now - lastUserActivityAtRef.current < 22_000;
      if (!recentlyActive) return;

      const stage = getStageForSession(session);
      const canSpeak =
        stage !== 'newcomer' &&
        session.unsolicitedCount < MAX_UNSOLICITED_PER_SESSION &&
        now - session.lastBubbleAt >= MIN_BUBBLE_INTERVAL_MS;

      if (canSpeak) {
        const entry = pickUnusedEntry(
          CLIPPY_STAGE_DIALOGUE[stage],
          session.usedDialogueIds
        );
        if (entry) {
          runSpeechAppearance(entry, { lookFirst: true, isUnsolicited: true });
          return;
        }
      }

      // Infrequent silent peek
      if (Math.random() < 0.45) {
        runSilentPeek('looking');
      }
    }, AMBIENT_CHECK_MS);

    return () => {
      if (ambientTimerRef.current !== null) {
        window.clearInterval(ambientTimerRef.current);
        ambientTimerRef.current = null;
      }
    };
  }, [isDesktopReady, isDismissed, runSilentPeek, runSpeechAppearance]);

  useEffect(() => clearSequenceTimers, [clearSequenceTimers]);

  return {
    mood,
    speechText,
    isDismissed,
    triggerEvent,
    dismissBubble,
    dismissClippy,
  };
}
