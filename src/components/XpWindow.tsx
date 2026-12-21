import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from 'react';
import type {
  DesktopAppConfig,
  OpenWindowState,
  WindowMenuEntry,
} from '../types/desktop';

const TASKBAR_HEIGHT = 41;

interface XpWindowProps {
  config: DesktopAppConfig;
  state: OpenWindowState;
  viewport: { width: number; height: number };
  isActive: boolean;
  statusOverride?: string;
  showStatusBar?: boolean;
  menus?: WindowMenuEntry[];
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
  showStatusBar = true,
  menus,
  onFocus,
  onMinimize,
  onToggleMaximize,
  onClose,
  onMove,
  onMenuItemClick,
  children,
}: XpWindowProps) {
  const [openMenuLabel, setOpenMenuLabel] = useState<string | null>(null);
  const [dropdownShift, setDropdownShift] = useState<{
    label: string;
    x: number;
  } | null>(null);
  const menubarRef = useRef<HTMLDivElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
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

  const resolvedMenus: WindowMenuEntry[] =
    menus ??
    (config.menuItems ?? []).map((label) => ({
      label,
      kind: 'action',
      action: () => onMenuItemClick?.(label),
    }));

  useEffect(() => {
    if (!isActive) {
      setOpenMenuLabel(null);
    }
  }, [isActive]);

  useEffect(() => {
    if (openMenuLabel === null) return;

    const handlePointerDown = (e: globalThis.PointerEvent) => {
      if (
        menubarRef.current &&
        !menubarRef.current.contains(e.target as Node)
      ) {
        setOpenMenuLabel(null);
      }
    };

    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenuLabel(null);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenuLabel]);

  useLayoutEffect(() => {
    if (!openMenuLabel || !dropdownRef.current || !menubarRef.current) {
      setDropdownShift(null);
      return;
    }
    const barRect = menubarRef.current.getBoundingClientRect();
    const dropRect = dropdownRef.current.getBoundingClientRect();
    let shift = 0;
    if (dropRect.right > barRect.right - 2) {
      shift = barRect.right - 2 - dropRect.right;
    }
    if (dropRect.left + shift < barRect.left + 2) {
      shift = barRect.left + 2 - dropRect.left;
    }
    setDropdownShift({ label: openMenuLabel, x: Math.round(shift) });
  }, [openMenuLabel, viewport.width]);

  const handleMenuBarKeyDown = (
    e: ReactKeyboardEvent<HTMLDivElement>,
    currentIndex: number
  ) => {
    const dropdownMenus = resolvedMenus.filter((m) => m.kind === 'dropdown');
    if (dropdownMenus.length === 0) return;

    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const delta = e.key === 'ArrowRight' ? 1 : -1;
      const nextIdx =
        (currentIndex + delta + resolvedMenus.length) % resolvedMenus.length;
      const nextEntry = resolvedMenus[nextIdx];
      if (nextEntry.kind === 'dropdown') {
        setOpenMenuLabel(nextEntry.label);
      } else {
        setOpenMenuLabel(null);
      }
      const buttons = menubarRef.current?.querySelectorAll<HTMLButtonElement>(
        '.xp-window__menuitem'
      );
      buttons?.[nextIdx]?.focus();
      e.preventDefault();
    }
  };

  const handleTitlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setOpenMenuLabel(null);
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

      {resolvedMenus.length > 0 && (
        <div
          ref={menubarRef}
          className="xp-window__menubar"
          role="menubar"
          onClick={(e) => e.stopPropagation()}
        >
          {resolvedMenus.map((entry, idx) => {
            const isOpen =
              entry.kind === 'dropdown' && openMenuLabel === entry.label;
            const shiftX =
              dropdownShift?.label === entry.label ? dropdownShift.x : 0;

            return (
              <div
                key={entry.label}
                className="xp-window__menu-group"
                onKeyDown={(e) => handleMenuBarKeyDown(e, idx)}
              >
                <button
                  type="button"
                  role="menuitem"
                  aria-haspopup={entry.kind === 'dropdown' ? 'menu' : undefined}
                  aria-expanded={entry.kind === 'dropdown' ? isOpen : undefined}
                  className={`xp-window__menuitem ${isOpen ? 'is-open' : ''}`}
                  onMouseEnter={() => {
                    if (openMenuLabel !== null) {
                      setOpenMenuLabel(
                        entry.kind === 'dropdown' ? entry.label : null
                      );
                    }
                  }}
                  onClick={() => {
                    onFocus();
                    if (entry.kind === 'action') {
                      setOpenMenuLabel(null);
                      entry.action();
                      return;
                    }
                    setOpenMenuLabel((prev) =>
                      prev === entry.label ? null : entry.label
                    );
                  }}
                >
                  {entry.label}
                </button>

                {isOpen && entry.kind === 'dropdown' && (
                  <div
                    ref={dropdownRef}
                    className="xp-window__dropdown"
                    style={
                      shiftX !== 0 ? { left: `${shiftX}px` } : undefined
                    }
                    role="menu"
                    aria-label={`${entry.label} menu`}
                  >
                    {entry.items.map((item) => (
                      <div key={item.id}>
                        {item.dividerBefore && (
                          <div className="xp-window__dropdown-divider" />
                        )}
                        <button
                          type="button"
                          role={
                            item.checked !== undefined
                              ? 'menuitemcheckbox'
                              : 'menuitem'
                          }
                          aria-checked={item.checked}
                          disabled={item.disabled}
                          className={`xp-window__dropdown-item ${
                            item.disabled ? 'is-disabled' : ''
                          }`}
                          onClick={() => {
                            if (item.disabled) return;
                            setOpenMenuLabel(null);
                            item.action();
                          }}
                        >
                          <span className="xp-window__dropdown-check">
                            {item.checked ? '✓' : ''}
                          </span>
                          <span className="xp-window__dropdown-label">
                            {item.label}
                          </span>
                          {item.shortcut && (
                            <span className="xp-window__dropdown-shortcut">
                              {item.shortcut}
                            </span>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="xp-window__body" style={bodyStyle}>
        {children}
      </div>

      {showStatusBar && (
        <div className="xp-window__statusbar">
          <span>{statusOverride ?? config.statusText}</span>
        </div>
      )}
    </section>
  );
}
