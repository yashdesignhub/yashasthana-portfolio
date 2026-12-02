import { useCallback, useEffect, useRef, useState } from 'react';
import billGatesPeek from './assets/bill-gates-peek.png';
import crtScanlines from './assets/crt-scanlines.png';
import xpHillForeground from './assets/xp-hill-foreground.png';
import xpWallpaper from './assets/xp-wallpaper.jpg';
import { BubbleLayer, useBubbles } from './components/BubblePopper';
import { DesktopIcon } from './components/DesktopIcon';
import { MorphingHeroText } from './components/MorphingHeroText';
import { Taskbar } from './components/Taskbar';
import { XpBootScreen } from './components/XpBootScreen';
import { XpWindow } from './components/XpWindow';
import { AboutMeContent } from './components/windows/AboutMeContent';
import { ContactContent } from './components/windows/ContactContent';
import { InternetExplorerContent } from './components/windows/InternetExplorerContent';
import { MyToolsContent } from './components/windows/MyToolsContent';
import { MyWorkContent } from './components/windows/MyWorkContent';
import { RecycleBinContent } from './components/windows/RecycleBinContent';
import { ResumeContent } from './components/windows/ResumeContent';
import { DESKTOP_APPS } from './data/portfolioData';
import type { DesktopAppConfig, OpenWindowState, WindowId } from './types/desktop';

function getInitialScreenSize(): { width: number; height: number } {
  if (typeof window === 'undefined') return { width: 1024, height: 700 };
  return {
    width: Math.max(280, window.innerWidth - 96),
    height: Math.max(320, window.innerHeight - 110),
  };
}

function getResponsivePosition(
  app: DesktopAppConfig,
  screenSize: { width: number; height: number }
): { x: number; y: number } {
  const workHeight = Math.max(200, screenSize.height - 41);
  if (screenSize.width <= 640) {
    return { x: 8, y: 12 };
  }
  const effectiveWidth = Math.min(app.width, screenSize.width - 16);
  const extraX = Math.max(0, Math.round((screenSize.width - 840) * 0.35));
  const extraY = Math.max(0, Math.round((screenSize.height - 620) * 0.25));
  const x = Math.max(
    12,
    Math.min(app.defaultPosition.x + extraX, screenSize.width - effectiveWidth - 12)
  );
  const y = Math.max(
    12,
    Math.min(app.defaultPosition.y + extraY, Math.max(12, workHeight - 180))
  );
  return { x, y };
}

export default function App() {
  const screenRef = useRef<HTMLDivElement | null>(null);
  const [screenSize, setScreenSize] = useState(getInitialScreenSize);
  const [selectedIcon, setSelectedIcon] = useState<WindowId | null>(null);
  const [openWindows, setOpenWindows] = useState<OpenWindowState[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<WindowId | null>(null);
  const [topZIndex, setTopZIndex] = useState<number>(10);
  const [isStartOpen, setIsStartOpen] = useState<boolean>(false);
  const [recycleMessage, setRecycleMessage] = useState<string | null>(null);
  const [isHeroHovered, setIsHeroHovered] = useState<boolean>(false);
  const [bootState, setBootState] = useState<'booting' | 'fading' | 'done'>(
    'booting'
  );
  const { bubbles, spawnBubbles, burstBubble, removeBubble } = useBubbles();

  const handleBootFadeStart = useCallback(() => {
    setBootState('fading');
  }, []);

  const handleBootComplete = useCallback(() => {
    setBootState('done');
  }, []);

  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setScreenSize({
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        });
      }
    };

    updateSize();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateSize);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const openOrFocusWindow = (id: WindowId) => {
    setIsStartOpen(false);
    const app = DESKTOP_APPS.find((item) => item.id === id);
    if (!app) return;

    const nextZ = topZIndex + 1;
    setTopZIndex(nextZ);
    setActiveWindowId(id);

    setOpenWindows((prev) => {
      const existing = prev.find((w) => w.id === id);
      if (existing) {
        return prev.map((w) =>
          w.id === id ? { ...w, isMinimized: false, zIndex: nextZ } : w
        );
      }
      return [
        ...prev,
        {
          id,
          isMinimized: false,
          isMaximized: false,
          position: getResponsivePosition(app, screenSize),
          zIndex: nextZ,
        },
      ];
    });
  };

  const focusWindow = (id: WindowId) => {
    setIsStartOpen(false);
    const nextZ = topZIndex + 1;
    setTopZIndex(nextZ);
    setActiveWindowId(id);
    setOpenWindows((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, isMinimized: false, zIndex: nextZ } : w
      )
    );
  };

  const minimizeWindow = (id: WindowId) => {
    setOpenWindows((prev) => {
      const updated = prev.map((w) =>
        w.id === id ? { ...w, isMinimized: true } : w
      );
      if (activeWindowId === id) {
        const remaining = updated
          .filter((w) => !w.isMinimized)
          .sort((a, b) => b.zIndex - a.zIndex);
        setActiveWindowId(remaining[0]?.id ?? null);
      }
      return updated;
    });
  };

  const toggleMaximizeWindow = (id: WindowId) => {
    const nextZ = topZIndex + 1;
    setTopZIndex(nextZ);
    setActiveWindowId(id);
    setOpenWindows((prev) =>
      prev.map((w) =>
        w.id === id
          ? { ...w, isMaximized: !w.isMaximized, isMinimized: false, zIndex: nextZ }
          : w
      )
    );
  };

  const closeWindow = (id: WindowId) => {
    if (id === 'recycle-bin') {
      setRecycleMessage(null);
    }
    setOpenWindows((prev) => {
      const updated = prev.filter((w) => w.id !== id);
      if (activeWindowId === id) {
        const remaining = updated
          .filter((w) => !w.isMinimized)
          .sort((a, b) => b.zIndex - a.zIndex);
        setActiveWindowId(remaining[0]?.id ?? null);
      }
      return updated;
    });
  };

  const moveWindow = (id: WindowId, position: { x: number; y: number }) => {
    setOpenWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, position } : w))
    );
  };

  const handleTaskTabClick = (id: WindowId) => {
    setIsStartOpen(false);
    const target = openWindows.find((w) => w.id === id);
    if (!target) return;

    if (target.isMinimized || activeWindowId !== id) {
      focusWindow(id);
    } else {
      minimizeWindow(id);
    }
  };

  const handleMenuAction = (id: WindowId, item: string) => {
    if (id === 'recycle-bin' && item === 'Empty Recycle Bin') {
      setRecycleMessage('Already squeaky clean!');
    }
  };

  const renderWindowContent = (id: WindowId) => {
    switch (id) {
      case 'my-work':
        return <MyWorkContent />;
      case 'my-tools':
        return <MyToolsContent />;
      case 'about-me':
        return <AboutMeContent />;
      case 'resume':
        return <ResumeContent />;
      case 'contact':
        return <ContactContent />;
      case 'recycle-bin':
        return <RecycleBinContent emptiedMessage={recycleMessage} />;
      case 'internet-explorer':
        return <InternetExplorerContent />;
    }
  };

  return (
    <main
      className="crt-viewport"
      onClick={() => {
        setSelectedIcon(null);
        setIsStartOpen(false);
      }}
    >
      <div className="crt-frame">
        <div className="crt-bezel-well">
          <div className="crt-screen" ref={screenRef}>
            <img
              src={xpWallpaper}
              alt=""
              className="xp-wallpaper-layer xp-wallpaper-layer--bg"
              draggable={false}
            />
            <img
              src={billGatesPeek}
              alt=""
              className={`xp-wallpaper-layer xp-wallpaper-layer--gates ${
                isHeroHovered && bubbles.length === 0 ? 'is-peeking' : ''
              }`}
              draggable={false}
            />
            <img
              src={xpHillForeground}
              alt=""
              className="xp-wallpaper-layer xp-wallpaper-layer--hill"
              draggable={false}
            />

            <div
              className="xp-hero"
              onMouseEnter={() => setIsHeroHovered(true)}
              onMouseLeave={() => setIsHeroHovered(false)}
            >
              <MorphingHeroText active={bootState !== 'booting'} />
            </div>

            <button
              type="button"
              className="xp-desktop-icon xp-desktop-icon--top-right"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedIcon(null);
                spawnBubbles(screenSize.height);
              }}
            >
              <span className="xp-desktop-icon__glyph">
                <span className="xp-bubble-icon" aria-hidden="true" />
              </span>
              <span className="xp-desktop-icon__label">
                <span className="xp-desktop-icon__label-line">Bubbles</span>
              </span>
            </button>

            <nav className="xp-desktop-icons" aria-label="Desktop Shortcuts">
              {DESKTOP_APPS.map((app) => (
                <DesktopIcon
                  key={app.id}
                  app={app}
                  isSelected={selectedIcon === app.id}
                  onSelect={() => setSelectedIcon(app.id)}
                  onOpen={() => openOrFocusWindow(app.id)}
                />
              ))}
            </nav>

            <BubbleLayer
              bubbles={bubbles}
              onBurst={burstBubble}
              onExpire={removeBubble}
            />

            {openWindows.map((win) => {
              if (win.isMinimized) return null;
              const config = DESKTOP_APPS.find((item) => item.id === win.id);
              if (!config) return null;

              return (
                <XpWindow
                  key={win.id}
                  config={config}
                  state={win}
                  viewport={screenSize}
                  isActive={activeWindowId === win.id}
                  onFocus={() => focusWindow(win.id)}
                  onMinimize={() => minimizeWindow(win.id)}
                  onToggleMaximize={() => toggleMaximizeWindow(win.id)}
                  onClose={() => closeWindow(win.id)}
                  onMove={(pos) => moveWindow(win.id, pos)}
                  onMenuItemClick={(item) => handleMenuAction(win.id, item)}
                >
                  {renderWindowContent(win.id)}
                </XpWindow>
              );
            })}

            <Taskbar
              openWindows={openWindows}
              activeWindowId={activeWindowId}
              isStartOpen={isStartOpen}
              onToggleStart={() => setIsStartOpen((prev) => !prev)}
              onSelectTaskTab={handleTaskTabClick}
              onLaunchFromStart={openOrFocusWindow}
            />

            {bootState !== 'done' && (
              <XpBootScreen
                isFading={bootState === 'fading'}
                onFadeStart={handleBootFadeStart}
                onComplete={handleBootComplete}
              />
            )}

            <div className="crt-overlay" aria-hidden="true">
              <img
                src={crtScanlines}
                alt=""
                className="crt-overlay__scanlines"
                draggable={false}
              />
              <img
                src={crtScanlines}
                alt=""
                className="crt-overlay__grain"
                draggable={false}
              />
            </div>
          </div>
        </div>

        <div className="crt-chin" aria-hidden="true">
          <div className="crt-chin__plate" />
          <div className="crt-chin__controls">
            <span className="crt-chin__led" />
            <svg
              className="crt-chin__power-icon"
              width="10"
              height="10"
              viewBox="0 0 12 12"
              fill="none"
            >
              <path
                d="M6 1.5V5.5"
                stroke="#5c5a4e"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <path
                d="M3.4 3.1C2.3 3.9 1.7 5.1 1.7 6.5C1.7 8.8 3.6 10.6 6 10.6C8.4 10.6 10.3 8.8 10.3 6.5C10.3 5.1 9.7 3.9 8.6 3.1"
                stroke="#5c5a4e"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
            <span className="crt-chin__power-btn" />
          </div>
        </div>
      </div>
    </main>
  );
}
