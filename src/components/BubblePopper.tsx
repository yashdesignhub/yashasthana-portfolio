import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

const MAX_ACTIVE_BUBBLES = 28;
const BURST_DURATION_MS = 300;
const DROP_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export interface BubbleItem {
  id: number;
  xPercent: number;
  yPercent: number;
  sizePx: number;
  dxPx: number;
  dyPx: number;
  durationMs: number;
  delayMs: number;
  isBursting: boolean;
}

function createBubble(
  id: number,
  index: number,
  total: number,
  screenHeight: number
): BubbleItem {
  const spread = 14 + (index / Math.max(1, total - 1)) * 72;
  const jitterX = (Math.random() - 0.5) * 10;
  const yPercent = 24 + Math.random() * 50;
  const sizePx = 72 + Math.round(Math.random() * 42);
  const maxFloatUp = Math.min(180, Math.round(screenHeight * 0.25));

  return {
    id,
    xPercent: Math.max(12, Math.min(86, spread + jitterX)),
    yPercent,
    sizePx,
    dxPx: Math.round((Math.random() - 0.5) * 180),
    dyPx: -Math.round(70 + Math.random() * maxFloatUp),
    durationMs: 5000 + Math.round(Math.random() * 200),
    delayMs: index * 40,
    isBursting: false,
  };
}

export function useBubbles() {
  const [bubbles, setBubbles] = useState<BubbleItem[]>([]);
  const nextIdRef = useRef(1);
  const burstTimersRef = useRef<number[]>([]);

  const spawnBubbles = useCallback((screenHeight = 720) => {
    const count = 8;
    const batch: BubbleItem[] = [];
    for (let i = 0; i < count; i += 1) {
      batch.push(createBubble(nextIdRef.current++, i, count, screenHeight));
    }
    setBubbles((prev) => {
      const combined = [...prev, ...batch];
      return combined.length > MAX_ACTIVE_BUBBLES
        ? combined.slice(combined.length - MAX_ACTIVE_BUBBLES)
        : combined;
    });
  }, []);

  const removeBubble = useCallback((id: number) => {
    setBubbles((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const burstBubble = useCallback(
    (id: number) => {
      setBubbles((prev) =>
        prev.map((item) =>
          item.id === id && !item.isBursting
            ? { ...item, isBursting: true }
            : item
        )
      );
      const timerId = window.setTimeout(() => {
        removeBubble(id);
      }, BURST_DURATION_MS);
      burstTimersRef.current.push(timerId);
    },
    [removeBubble]
  );

  useEffect(() => {
    return () => {
      for (const timerId of burstTimersRef.current) {
        window.clearTimeout(timerId);
      }
    };
  }, []);

  return {
    bubbles,
    spawnBubbles,
    burstBubble,
    removeBubble,
  };
}

interface BubbleLayerProps {
  bubbles: BubbleItem[];
  onBurst: (id: number) => void;
  onExpire: (id: number) => void;
}

export function BubbleLayer({ bubbles, onBurst, onExpire }: BubbleLayerProps) {
  if (bubbles.length === 0) return null;

  return (
    <div className="xp-bubbles-layer">
      {bubbles.map((bubble) => {
        const moverStyle = {
          left: `${bubble.xPercent}%`,
          top: `${bubble.yPercent}%`,
          width: `${bubble.sizePx}px`,
          height: `${bubble.sizePx}px`,
          '--bubble-dx': `${bubble.dxPx}px`,
          '--bubble-dy': `${bubble.dyPx}px`,
          animationDuration: `${bubble.durationMs}ms`,
          animationDelay: `${bubble.delayMs}ms`,
          animationPlayState: bubble.isBursting ? 'paused' : 'running',
        } as CSSProperties;

        return (
          <div
            key={bubble.id}
            className="xp-bubble-mover"
            style={moverStyle}
            onAnimationEnd={() => {
              if (!bubble.isBursting) {
                onExpire(bubble.id);
              }
            }}
          >
            <button
              type="button"
              className={`xp-bubble ${bubble.isBursting ? 'is-bursting' : ''}`}
              aria-label="Pop bubble"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onBurst(bubble.id);
              }}
            >
              <span className="xp-bubble__sphere" />
              {bubble.isBursting && (
                <span className="xp-bubble__burst" aria-hidden="true">
                  <span className="xp-bubble__ring" />
                  {DROP_ANGLES.map((angle) => (
                    <span
                      key={angle}
                      className="xp-bubble__drop"
                      style={{ '--drop-angle': `${angle}deg` } as CSSProperties}
                    />
                  ))}
                </span>
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}
