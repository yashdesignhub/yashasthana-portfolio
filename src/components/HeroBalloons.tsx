import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

const BALLOON_COLORS = [
  '#ff595e',
  '#ffca3a',
  '#8ac926',
  '#4cc9f0',
  '#c77dff',
  '#ff9f1c',
  '#ff6bcb',
];

const MAX_ACTIVE_BALLOONS = 24;

export interface BalloonInstance {
  id: number;
  leftPercent: number;
  size: number;
  durationMs: number;
  delayMs: number;
  swayPx: number;
  tiltDeg: number;
  color: string;
}

function createBalloon(
  id: number,
  leftPercent: number,
  delayMs: number
): BalloonInstance {
  const color = BALLOON_COLORS[id % BALLOON_COLORS.length];
  return {
    id,
    leftPercent,
    size: 0.85 + Math.random() * 0.35,
    durationMs: 2900 + Math.round(Math.random() * 1100),
    delayMs,
    swayPx: (Math.random() > 0.5 ? 1 : -1) * (14 + Math.round(Math.random() * 18)),
    tiltDeg: (Math.random() > 0.5 ? 1 : -1) * (4 + Math.round(Math.random() * 5)),
    color,
  };
}

export function useHeroBalloons() {
  const [balloons, setBalloons] = useState<BalloonInstance[]>([]);
  const nextIdRef = useRef(1);
  const hoverIntervalRef = useRef<number | null>(null);
  const hoverTimeoutRef = useRef<number | null>(null);

  const appendBalloons = useCallback((items: BalloonInstance[]) => {
    setBalloons((prev) => {
      const combined = [...prev, ...items];
      return combined.length > MAX_ACTIVE_BALLOONS
        ? combined.slice(combined.length - MAX_ACTIVE_BALLOONS)
        : combined;
    });
  }, []);

  const spawnBurst = useCallback(() => {
    const count = 9;
    const burst: BalloonInstance[] = [];
    for (let i = 0; i < count; i += 1) {
      const slot = 18 + (i / (count - 1)) * 64;
      const jitter = (Math.random() - 0.5) * 7;
      const id = nextIdRef.current++;
      burst.push(createBalloon(id, slot + jitter, i * 45));
    }
    appendBalloons(burst);
  }, [appendBalloons]);

  const stopHoverStream = useCallback(() => {
    if (hoverIntervalRef.current !== null) {
      window.clearInterval(hoverIntervalRef.current);
      hoverIntervalRef.current = null;
    }
    if (hoverTimeoutRef.current !== null) {
      window.clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
  }, []);

  const handleHeroEnter = useCallback(() => {
    stopHoverStream();
    spawnBurst();

    hoverIntervalRef.current = window.setInterval(() => {
      const id = nextIdRef.current++;
      const left = 20 + Math.random() * 60;
      appendBalloons([createBalloon(id, left, 0)]);
    }, 300);

    hoverTimeoutRef.current = window.setTimeout(() => {
      stopHoverStream();
    }, 1000);
  }, [appendBalloons, spawnBurst, stopHoverStream]);

  const removeBalloon = useCallback((id: number) => {
    setBalloons((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => stopHoverStream, [stopHoverStream]);

  return {
    balloons,
    handleHeroEnter,
    handleHeroLeave: stopHoverStream,
    removeBalloon,
  };
}

interface HeroBalloonsProps {
  balloons: BalloonInstance[];
  onBalloonComplete: (id: number) => void;
}

export function HeroBalloons({
  balloons,
  onBalloonComplete,
}: HeroBalloonsProps) {
  if (balloons.length === 0) return null;

  return (
    <div className="xp-balloons" aria-hidden="true">
      {balloons.map((balloon) => {
        const style = {
          left: `${balloon.leftPercent}%`,
          '--balloon-scale': balloon.size,
          '--sway': `${balloon.swayPx}px`,
          '--tilt': `${balloon.tiltDeg}deg`,
          animationDuration: `${balloon.durationMs}ms`,
          animationDelay: `${balloon.delayMs}ms`,
        } as CSSProperties;

        return (
          <div
            key={balloon.id}
            className="xp-balloon"
            style={style}
            onAnimationEnd={() => onBalloonComplete(balloon.id)}
          >
            <svg
              className="xp-balloon__svg"
              width="38"
              height="74"
              viewBox="0 0 38 74"
              fill="none"
            >
              <path
                d="M19 46 C15 54, 23 61, 18 73"
                stroke="rgba(255, 255, 255, 0.72)"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <polygon
                points="19,40 15.5,45.5 22.5,45.5"
                fill={balloon.color}
              />
              <path
                d="M19 2 C9 2, 2 10.5, 2 20.5 C2 31.5, 11 40.5, 19 41 C27 40.5, 36 31.5, 36 20.5 C36 10.5, 29 2, 19 2 Z"
                fill={balloon.color}
              />
              <ellipse
                cx="12.5"
                cy="14"
                rx="4.2"
                ry="7.5"
                transform="rotate(-22 12.5 14)"
                fill="rgba(255, 255, 255, 0.42)"
              />
              <circle cx="10" cy="22.5" r="1.6" fill="rgba(255, 255, 255, 0.35)" />
            </svg>
          </div>
        );
      })}
    </div>
  );
}
