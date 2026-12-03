import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';

const TASKBAR_HEIGHT = 41;
const DRAG_THRESHOLD_PX = 4;

interface DesktopIconProps {
  labelLines: string[];
  icon: ReactNode;
  position: { x: number; y: number };
  bounds: { width: number; height: number };
  isSelected: boolean;
  onSelect: () => void;
  onOpen: () => void;
  onMove: (position: { x: number; y: number }) => void;
  onSnapBack: () => void;
}

export function DesktopIcon({
  labelLines,
  icon,
  position,
  bounds,
  isSelected,
  onSelect,
  onOpen,
  onMove,
  onSnapBack,
}: DesktopIconProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isSnapping, setIsSnapping] = useState(false);
  const snapTimerRef = useRef<number | null>(null);
  const dragOrigin = useRef<{
    pointerX: number;
    pointerY: number;
    startX: number;
    startY: number;
    iconWidth: number;
    iconHeight: number;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);

  const handlePointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();
    suppressClickRef.current = false;
    if (snapTimerRef.current !== null) {
      window.clearTimeout(snapTimerRef.current);
      snapTimerRef.current = null;
    }
    setIsSnapping(false);
    onSelect();

    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOrigin.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startX: position.x,
      startY: position.y,
      iconWidth: rect.width || 80,
      iconHeight: rect.height || 66,
      moved: false,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const origin = dragOrigin.current;
    if (!origin) return;

    const dx = e.clientX - origin.pointerX;
    const dy = e.clientY - origin.pointerY;

    if (!origin.moved && Math.hypot(dx, dy) > DRAG_THRESHOLD_PX) {
      origin.moved = true;
      setIsDragging(true);
    }

    if (!origin.moved) return;

    const workHeight = Math.max(120, bounds.height - TASKBAR_HEIGHT);
    const maxX = Math.max(4, bounds.width - origin.iconWidth - 4);
    const maxY = Math.max(4, workHeight - origin.iconHeight - 4);

    const nextX = Math.max(4, Math.min(maxX, origin.startX + dx));
    const nextY = Math.max(4, Math.min(maxY, origin.startY + dy));

    onMove({ x: Math.round(nextX), y: Math.round(nextY) });
  };

  const handlePointerUp = () => {
    const origin = dragOrigin.current;
    if (!origin) return;
    dragOrigin.current = null;
    setIsDragging(false);

    if (origin.moved) {
      suppressClickRef.current = true;
      setIsSnapping(true);
      onSnapBack();
      snapTimerRef.current = window.setTimeout(() => {
        setIsSnapping(false);
        snapTimerRef.current = null;
      }, 380);
    }
  };

  useEffect(() => {
    return () => {
      if (snapTimerRef.current !== null) {
        window.clearTimeout(snapTimerRef.current);
      }
    };
  }, []);

  return (
    <button
      type="button"
      className={`xp-desktop-icon ${isSelected ? 'is-selected' : ''} ${
        isDragging ? 'is-dragging' : ''
      } ${isSnapping ? 'is-snapping' : ''}`}
      style={{ left: position.x, top: position.y }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClick={(e) => {
        e.stopPropagation();
        if (suppressClickRef.current) {
          suppressClickRef.current = false;
          return;
        }
        onSelect();
        onOpen();
      }}
    >
      <span className="xp-desktop-icon__glyph">{icon}</span>
      <span className="xp-desktop-icon__label">
        {labelLines.map((line) => (
          <span key={line} className="xp-desktop-icon__label-line">
            {line}
          </span>
        ))}
      </span>
    </button>
  );
}
