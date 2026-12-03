import { useState } from 'react';
import type { ClippyMoodState } from '../data/clippyDialogue';

interface ClippyAssistantProps {
  mood: ClippyMoodState;
  speechText: string | null;
  isDismissed: boolean;
  onDismissBubble: () => void;
  onDismissClippy: () => void;
}

export function ClippyAssistant({
  mood,
  speechText,
  isDismissed,
  onDismissBubble,
  onDismissClippy,
}: ClippyAssistantProps) {
  const [showHideControl, setShowHideControl] = useState(false);

  if (isDismissed && mood === 'hidden') return null;

  const isHidden = mood === 'hidden';

  return (
    <aside
      className={`xp-clippy xp-clippy--${mood} ${
        showHideControl ? 'has-hide-btn' : ''
      }`}
      aria-label="Clippy Desktop Assistant"
      aria-hidden={isHidden}
      onMouseEnter={() => setShowHideControl(true)}
      onMouseLeave={() => setShowHideControl(false)}
      onClick={(e) => {
        e.stopPropagation();
        setShowHideControl((prev) => !prev);
      }}
    >
      {speechText && !isHidden && (
        <div
          className="xp-clippy__bubble"
          role="status"
          aria-live="polite"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="xp-clippy__bubble-close"
            aria-label="Dismiss message"
            onClick={(e) => {
              e.stopPropagation();
              onDismissBubble();
            }}
          >
            ✕
          </button>
          <p className="xp-clippy__bubble-text">{speechText}</p>
        </div>
      )}

      <div className="xp-clippy__character-wrap">
        {!isHidden && mood !== 'hiding' && (
          <button
            type="button"
            className="xp-clippy__dismiss"
            aria-label="Hide Clippy for this session"
            title="Hide Clippy"
            onClick={(e) => {
              e.stopPropagation();
              onDismissClippy();
            }}
          >
            ✕
          </button>
        )}

        <svg
          className="xp-clippy__svg"
          viewBox="0 0 130 124"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="clippy-paper-bg"
              x1="14"
              y1="96"
              x2="112"
              y2="46"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#f5f1b8" />
              <stop offset="48%" stopColor="#fbf8cf" />
              <stop offset="82%" stopColor="#e5e0a8" />
              <stop offset="100%" stopColor="#c5c195" />
            </linearGradient>

            <linearGradient
              id="clippy-wire-outer"
              x1="44"
              y1="14"
              x2="88"
              y2="108"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#f2f6fc" />
              <stop offset="28%" stopColor="#b0bacb" />
              <stop offset="55%" stopColor="#e6ecf5" />
              <stop offset="82%" stopColor="#727f95" />
              <stop offset="100%" stopColor="#c4cddb" />
            </linearGradient>

            <linearGradient
              id="clippy-wire-inner"
              x1="48"
              y1="30"
              x2="78"
              y2="98"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#e2e8f2" />
              <stop offset="45%" stopColor="#8d99ae" />
              <stop offset="75%" stopColor="#dde4ef" />
              <stop offset="100%" stopColor="#6c788e" />
            </linearGradient>

            <radialGradient id="clippy-eye-sphere" cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="58%" stopColor="#f0f3f7" />
              <stop offset="86%" stopColor="#c4ccd8" />
              <stop offset="100%" stopColor="#9aa4b4" />
            </radialGradient>

            <filter
              id="clippy-paper-shadow"
              x="-10%"
              y="-10%"
              width="120%"
              height="130%"
            >
              <feDropShadow
                dx="0"
                dy="2"
                stdDeviation="2.2"
                floodColor="#0c1c3e"
                floodOpacity="0.28"
              />
            </filter>
          </defs>

          {/* Curled yellow ruled notepad sheet underneath */}
          <g className="xp-clippy__paper" filter="url(#clippy-paper-shadow)">
            <path
              d="M14 106 C32 95, 42 74, 48 56 L112 42 C104 66, 94 94, 72 117 C54 113, 34 109, 14 106 Z"
              fill="url(#clippy-paper-bg)"
              stroke="#b7b286"
              strokeWidth="0.9"
            />
            <g stroke="rgba(128, 152, 186, 0.42)" strokeWidth="0.85">
              <path d="M46 62 Q78 55 108 49" />
              <path d="M43 69 Q75 62 104 56" />
              <path d="M40 76 Q72 70 101 64" />
              <path d="M36 83 Q69 78 97 73" />
              <path d="M32 90 Q66 86 92 82" />
              <path d="M27 97 Q62 94 87 91" />
              <path d="M21 103 Q57 102 80 100" />
            </g>
            <path
              d="M44 58 L35 109"
              stroke="rgba(210, 128, 128, 0.35)"
              strokeWidth="0.9"
            />
          </g>

          {/* Soft contact shadow of paperclip on paper */}
          <ellipse
            cx="65"
            cy="107"
            rx="16"
            ry="3.6"
            fill="rgba(75, 72, 46, 0.28)"
          />

          {/* Original Clippy Paperclip Character */}
          <g className="xp-clippy__body">
            {/* Outer dark outline + metallic silver-blue looped wire */}
            <path
              d="M52 46 V82 C52 93, 68 94, 69 82 V50 C70 40, 81 41, 81 52 V89 C81 106, 46 107, 45 88 V30 C45 12, 76 11, 76 29 V66"
              stroke="#333b4a"
              strokeWidth="7.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M52 46 V82 C52 93, 68 94, 69 82 V50 C70 40, 81 41, 81 52 V89 C81 106, 46 107, 45 88 V30 C45 12, 76 11, 76 29 V66"
              stroke="url(#clippy-wire-outer)"
              strokeWidth="5.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Inner subtle metallic wire sheen */}
            <path
              d="M44 86 V30 C44 15, 70 12, 75 24"
              stroke="rgba(255, 255, 255, 0.78)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path
              d="M51 50 V82 C51 90, 62 93, 67 86"
              stroke="url(#clippy-wire-inner)"
              strokeWidth="1.4"
              strokeLinecap="round"
            />

            {/* Protruding 3D Round Expressive Eyes */}
            <g className="xp-clippy__eyes">
              {/* Left Eye */}
              <g className="xp-clippy__eye xp-clippy__eye--left">
                <circle
                  cx="48.5"
                  cy="38.5"
                  r="9.4"
                  fill="url(#clippy-eye-sphere)"
                  stroke="#363d4a"
                  strokeWidth="1.25"
                />
                <g className="xp-clippy__pupils">
                  <circle cx="49.5" cy="39" r="3.4" fill="#181c24" />
                  <circle cx="48.2" cy="37.4" r="1.1" fill="#ffffff" />
                </g>
                <path
                  className="xp-clippy__eyelid"
                  d="M40.5 39 C43.5 42.2, 53.5 42.2, 56.5 39"
                  stroke="#2a303a"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>

              {/* Right Eye */}
              <g className="xp-clippy__eye xp-clippy__eye--right">
                <circle
                  cx="70"
                  cy="41"
                  r="9.2"
                  fill="url(#clippy-eye-sphere)"
                  stroke="#363d4a"
                  strokeWidth="1.25"
                />
                <g className="xp-clippy__pupils">
                  <circle cx="69" cy="41.5" r="3.3" fill="#181c24" />
                  <circle cx="67.7" cy="39.9" r="1.1" fill="#ffffff" />
                </g>
                <path
                  className="xp-clippy__eyelid"
                  d="M62 41.5 C65 44.7, 75 44.7, 78 41.5"
                  stroke="#2a303a"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            </g>

            {/* Classic Arched Black Eyebrows */}
            <path
              className="xp-clippy__brow xp-clippy__brow--left"
              d="M42 25.2 C46.5 22.5, 52.5 23.2, 55.8 26.8"
              stroke="#191d24"
              strokeWidth="2.9"
              strokeLinecap="round"
            />
            <path
              className="xp-clippy__brow xp-clippy__brow--right"
              d="M67.5 27 C72 26.8, 77.5 29.5, 80.2 33.4"
              stroke="#191d24"
              strokeWidth="2.9"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>
    </aside>
  );
}
