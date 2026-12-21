import { useEffect, useState } from 'react';

interface XpBootScreenProps {
  isFading: boolean;
  onFadeStart: () => void;
  onComplete: () => void;
}

const BOOT_HOLD_MS = 3550;
const BOOT_FADE_MS = 450;

const BOOT_MESSAGES = [
  'Preparing a portfolio that could have been a PDF...',
  'Initializing questionable design decisions...',
  'Welcome back to 2001. The design is intentional.',
  "Please wait while we locate Yash's creative instincts.",
];

export function XpBootScreen({
  isFading,
  onFadeStart,
  onComplete,
}: XpBootScreenProps) {
  const [loadingMessage] = useState(
    () => BOOT_MESSAGES[Math.floor(Math.random() * BOOT_MESSAGES.length)]
  );

  useEffect(() => {
    const fadeTimer = window.setTimeout(onFadeStart, BOOT_HOLD_MS);
    const doneTimer = window.setTimeout(onComplete, BOOT_HOLD_MS + BOOT_FADE_MS);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete, onFadeStart]);

  return (
    <div
      className={`xp-boot ${isFading ? 'is-fading' : ''}`}
      role="status"
      aria-label="Starting Yash Asthana Portfolio"
    >
      <div className="xp-boot__center">
        <div className="xp-boot__brand">
          <svg
            className="xp-boot__flag"
            viewBox="0 0 68 58"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="xp-flag-red" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ff7347" />
                <stop offset="100%" stopColor="#e53e14" />
              </linearGradient>
              <linearGradient id="xp-flag-green" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#a2e022" />
                <stop offset="100%" stopColor="#65a800" />
              </linearGradient>
              <linearGradient id="xp-flag-blue" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#4cc4ff" />
                <stop offset="100%" stopColor="#0082d6" />
              </linearGradient>
              <linearGradient id="xp-flag-yellow" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffd84d" />
                <stop offset="100%" stopColor="#f59e00" />
              </linearGradient>
            </defs>
            <path
              d="M9 8.5C17 3.5 26 4 33.5 7.5L29.5 27.5C22 24 13 23.5 5 28.5L9 8.5Z"
              fill="url(#xp-flag-red)"
            />
            <path
              d="M37.5 9C45 12.5 54 13 62 8L58 28C50 33 41 32.5 33.5 29L37.5 9Z"
              fill="url(#xp-flag-green)"
            />
            <path
              d="M4.2 32.5C12.2 27.5 21.2 28 28.7 31.5L24.7 51.5C17.2 48 8.2 47.5 0.2 52.5L4.2 32.5Z"
              fill="url(#xp-flag-blue)"
            />
            <path
              d="M32.7 33C40.2 36.5 49.2 37 57.2 32L53.2 52C45.2 57 36.2 56.5 28.7 53L32.7 33Z"
              fill="url(#xp-flag-yellow)"
            />
          </svg>

          <div className="xp-boot__wordmark">
            <span className="xp-boot__microsoft">
              Microsoft<sup className="xp-boot__reg">®</sup>
            </span>
            <div className="xp-boot__windows-row">
              <span className="xp-boot__windows">Windows</span>
              <span className="xp-boot__xp">XP</span>
            </div>
          </div>
        </div>

        <div className="xp-boot__progress" aria-hidden="true">
          <div className="xp-boot__track">
            <div className="xp-boot__blocks">
              <span className="xp-boot__block xp-boot__block--1" />
              <span className="xp-boot__block xp-boot__block--2" />
              <span className="xp-boot__block xp-boot__block--3" />
            </div>
          </div>
        </div>

        <p className="xp-boot__message">{loadingMessage}</p>
      </div>

      <div className="xp-boot__footer" aria-hidden="true">
        <span>Copyright © 2026 Yash Asthana</span>{' '}
        <span className="xp-boot__footer-brand">Portfolio Edition</span>
      </div>
    </div>
  );
}
