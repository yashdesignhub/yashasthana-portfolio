import { useRef } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import type { DesktopAppConfig, OpenWindowState } from '../types/desktop';

const TASKBAR_HEIGHT = 41;

interface XpWindowProps {
  config: DesktopAppConfig;
  state: OpenWindowState;
  viewport: { width: number; height: number };
  isActive: boolean;
  statusOverride?: string;
  onFocus: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
  onMove: (position: { x: number; y: number }) => void;
  onMenuItemClick?: (item: string) => void;
  children: ReactNode;
}

export function XpWindow({
  config,
  state,
  viewport,
  isActive,
  statusOverride,
  onFocus,
  onMinimize,
  onToggleMaximize,
  onClose,
  onMove,
  onMenuItemClick,
  children,
}: XpWindowProps) {
  const dragOrigin = useRef<{
    pointerX: number;
    pointerY: number;
    winX: number;
    winY: number;
  } | null>(null);

  const workHeight = Math.max(220, viewport.height - TASKBAR_HEIGHT);
  const isMobile = viewport.width <= 640;
  const effectiveWidth = isMobile
    ? Math.max(240, viewport.width - 16)
    : Math.min(config.width, Math.max(260, viewport.width - 16));
  const clampedX = isMobile
    ? 8
    : Math.max(0, Math.min(state.position.x, Math.max(0, viewport.width - effectiveWidth)));
  const clampedY = Math.max(
    0,
    Math.min(state.position.y, Math.max(0, workHeight - 60))
  );

  const handleTitlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    onFocus();
    if (state.isMaximized || isMobile) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    dragOrigin.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      winX: clampedX,
      winY: clampedY,
    };
  };

  const handleTitlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragOrigin.current) return;
    const dx = e.clientX - dragOrigin.current.pointerX;
    const dy = e.clientY - dragOrigin.current.pointerY;

    const nextX = Math.max(
      0,
      Math.min(viewport.width - effectiveWidth, dragOrigin.current.winX + dx)
    );
    const nextY = Math.max(
      0,
      Math.min(workHeight - 60, dragOrigin.current.winY + dy)
    );

    onMove({ x: Math.round(nextX), y: Math.round(nextY) });
  };

  const handleTitlePointerUp = () => {
    dragOrigin.current = null;
  };

  const windowStyle = state.isMaximized
    ? {
        left: 0,
        top: 0,
        width: viewport.width,
        height: workHeight,
        zIndex: state.zIndex,
      }
    : {
        left: clampedX,
        top: clampedY,
        width: effectiveWidth,
        maxHeight: Math.max(180, workHeight - clampedY - 8),
        zIndex: state.zIndex,
      };

  const bodyStyle = state.isMaximized
    ? { flex: 1, minHeight: 0 }
    : config.bodyHeight
      ? { height: config.bodyHeight, flex: '0 1 auto', minHeight: 0 }
      : { flex: '1 1 auto', minHeight: 0 };

  return (
    <section
      className={`xp-window ${isActive ? 'is-active' : 'is-inactive'} ${
        state.isMaximized ? 'is-maximized' : ''
      }`}
      style={windowStyle}
      onMouseDown={onFocus}
      aria-label={config.windowTitle}
    >
      <div
        className="xp-window__titlebar"
        onPointerDown={handleTitlePointerDown}
        onPointerMove={handleTitlePointerMove}
        onPointerUp={handleTitlePointerUp}
        onPointerCancel={handleTitlePointerUp}
        onDoubleClick={onToggleMaximize}
      >
        <span className="xp-window__title-icon">
          {config.iconImage ? (
            <img src={config.iconImage} alt="" width={14} height={14} />
          ) : (
            config.iconEmoji
          )}
        </span>
        <span className="xp-window__title-text">{config.windowTitle}</span>
        <div className="xp-window__controls">
          <button
            type="button"
            className="xp-win-btn xp-win-btn--min"
            aria-label={`Minimize ${config.windowTitle}`}
            onClick={(e) => {
              e.stopPropagation();
              onMinimize();
            }}
          >
            _
          </button>
          <button
            type="button"
            className="xp-win-btn xp-win-btn--max"
            aria-label={
              state.isMaximized
                ? `Restore ${config.windowTitle}`
                : `Maximize ${config.windowTitle}`
            }
            onClick={(e) => {
              e.stopPropagation();
              onToggleMaximize();
            }}
          >
            □
          </button>
          <button
            type="button"
            className="xp-win-btn xp-win-btn--close"
            aria-label={`Close ${config.windowTitle}`}
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
          >
            ✕
          </button>
        </div>
      </div>

      {config.menuItems && config.menuItems.length > 0 && (
        <div className="xp-window__menubar" role="menubar">
          {config.menuItems.map((item) => (
            <button
              key={item}
              type="button"
              className="xp-window__menuitem"
              onClick={() => onMenuItemClick?.(item)}
            >
              {item}
            </button>
          ))}
        </div>
      )}

      <div className="xp-window__body" style={bodyStyle}>
        {children}
      </div>

      <div className="xp-window__statusbar">
        <span>{statusOverride ?? config.statusText}</span>
      </div>
    </section>
  );
}
