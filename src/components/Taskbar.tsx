import { useEffect, useState } from 'react';
import { DESKTOP_APPS } from '../data/portfolioData';
import type { OpenWindowState, WindowId } from '../types/desktop';

function formatTrayTime(date: Date): string {
  const hours24 = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${minutes}${period}`;
}

interface TaskbarProps {
  openWindows: OpenWindowState[];
  activeWindowId: WindowId | null;
  isStartOpen: boolean;
  onToggleStart: () => void;
  onSelectTaskTab: (id: WindowId) => void;
  onLaunchFromStart: (id: WindowId) => void;
}

export function Taskbar({
  openWindows,
  activeWindowId,
  isStartOpen,
  onToggleStart,
  onSelectTaskTab,
  onLaunchFromStart,
}: TaskbarProps) {
  const [timeText, setTimeText] = useState(() => formatTrayTime(new Date()));

  useEffect(() => {
    const update = () => setTimeText(formatTrayTime(new Date()));
    update();
    const intervalId = window.setInterval(update, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <div className="xp-taskbar">
      {isStartOpen && (
        <div
          className="xp-start-menu"
          onClick={(e) => e.stopPropagation()}
          role="menu"
        >
          <div className="xp-start-menu__header">
            <span className="xp-start-menu__avatar">YA</span>
            <span className="xp-start-menu__user">Yash Asthana</span>
          </div>
          <div className="xp-start-menu__body">
            {DESKTOP_APPS.map((app) => (
              <button
                key={app.id}
                type="button"
                className="xp-start-menu__item"
                onClick={() => onLaunchFromStart(app.id)}
              >
                <span className="xp-start-menu__item-icon">
                  {app.iconImage ? (
                    <img src={app.iconImage} alt="" width={16} height={16} />
                  ) : (
                    app.iconEmoji
                  )}
                </span>
                <span>{app.desktopLabel.join(' ')}</span>
              </button>
            ))}
          </div>
          <div className="xp-start-menu__footer">
            <span>Windows XP Portfolio Edition</span>
          </div>
        </div>
      )}

      <div className="xp-start-wrap">
        <button
          type="button"
          className={`xp-start-btn ${isStartOpen ? 'is-pressed' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleStart();
          }}
        >
          <span className="xp-flag" aria-hidden="true">
            <span className="xp-flag__sq xp-flag__sq--red" />
            <span className="xp-flag__sq xp-flag__sq--green" />
            <span className="xp-flag__sq xp-flag__sq--blue" />
            <span className="xp-flag__sq xp-flag__sq--yellow" />
          </span>
          <span className="xp-start-btn__text">start</span>
        </button>
      </div>

      <div className="xp-taskbar__tasks">
        {openWindows.map((win) => {
          const app = DESKTOP_APPS.find((item) => item.id === win.id);
          if (!app) return null;
          const isFocused = !win.isMinimized && activeWindowId === win.id;
          return (
            <button
              key={win.id}
              type="button"
              className={`xp-task-tab ${isFocused ? 'is-focused' : ''}`}
              onClick={() => onSelectTaskTab(win.id)}
            >
              {app.taskbarLabel}
            </button>
          );
        })}
      </div>

      <div className="xp-tray" aria-label="System Tray">
        <span className="xp-tray__icon" aria-hidden="true">
          📶
        </span>
        <span className="xp-tray__icon" aria-hidden="true">
          🔊
        </span>
        <span className="xp-tray__clock">{timeText}</span>
      </div>
    </div>
  );
}
