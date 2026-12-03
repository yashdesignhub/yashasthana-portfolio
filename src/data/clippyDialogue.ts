export type ClippyTriggerId =
  | 'read-me'
  | 'bubbles'
  | 'bill-gates'
  | 'my-work'
  | 'multi-windows';

export type ClippyStage = 'newcomer' | 'investigator' | 'accomplice';

export type ClippyMoodState =
  | 'hidden'
  | 'peeking'
  | 'idle'
  | 'looking'
  | 'looking-up'
  | 'talking'
  | 'excited'
  | 'surprised'
  | 'sleeping'
  | 'hiding';

export interface ClippyDialogueEntry {
  id: string;
  text: string;
  reactionState: ClippyMoodState;
}

export const CLIPPY_INTRO_ENTRY: ClippyDialogueEntry = {
  id: 'intro-welcome',
  text: "It looks like you're exploring a designer's portfolio. Would you like some help?",
  reactionState: 'talking',
};

export const CLIPPY_CONTEXTUAL_DIALOGUE: Record<
  ClippyTriggerId,
  ClippyDialogueEntry[]
> = {
  'read-me': [
    {
      id: 'read-me-1',
      text: 'Oh! You found his personal notes. Interesting...',
      reactionState: 'looking',
    },
    {
      id: 'read-me-2',
      text: "Someone's been exploring personal files. I see.",
      reactionState: 'looking',
    },
  ],
  bubbles: [
    {
      id: 'bubbles-1',
      text: "Well, that's one way to spend your afternoon.",
      reactionState: 'looking-up',
    },
    {
      id: 'bubbles-2',
      text: "I see we're keeping ourselves entertained.",
      reactionState: 'looking-up',
    },
  ],
  'bill-gates': [
    {
      id: 'bill-gates-1',
      text: "I'd be careful around those hills.",
      reactionState: 'surprised',
    },
  ],
  'my-work': [
    {
      id: 'my-work-1',
      text: 'Ah, finally. The actual work!',
      reactionState: 'excited',
    },
  ],
  'multi-windows': [
    {
      id: 'multi-windows-1',
      text: "That's a lot of windows. Very 2001 of you.",
      reactionState: 'looking',
    },
  ],
};

export const CLIPPY_STAGE_DIALOGUE: Record<
  Exclude<ClippyStage, 'newcomer'>,
  ClippyDialogueEntry[]
> = {
  investigator: [
    {
      id: 'stage2-1',
      text: "I see you've been clicking around.",
      reactionState: 'looking',
    },
    {
      id: 'stage2-2',
      text: "Interesting. You're not just here for the projects, are you?",
      reactionState: 'looking',
    },
    {
      id: 'stage2-3',
      text: "Well, you've certainly found your way around.",
      reactionState: 'talking',
    },
  ],
  accomplice: [
    {
      id: 'stage3-1',
      text: "Okay, now you're just showing off.",
      reactionState: 'excited',
    },
    {
      id: 'stage3-2',
      text: "I could tell you where everything is hidden. But where's the fun in that?",
      reactionState: 'talking',
    },
    {
      id: 'stage3-3',
      text: 'Between you and me, this desktop has a few secrets.',
      reactionState: 'looking',
    },
    {
      id: 'stage3-4',
      text: "Me? Hiding something? Never. I'm just a paperclip.",
      reactionState: 'talking',
    },
  ],
};
