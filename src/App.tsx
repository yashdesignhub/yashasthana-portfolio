import { useCallback, useEffect, useRef, useState } from 'react';
import billGatesPeek from './assets/bill-gates-peek.png';
import crtScanlines from './assets/crt-scanlines.png';
import xpHillForeground from './assets/xp-hill-foreground.png';
import xpWallpaper from './assets/xp-wallpaper.jpg';
import { BubbleLayer, useBubbles } from './components/BubblePopper';
import { ClippyAssistant } from './components/ClippyAssistant';
import { DesktopIcon } from './components/DesktopIcon';
import { MorphingHeroText } from './components/MorphingHeroText';
import { Taskbar } from './components/Taskbar';
import { XpBalloonToast } from './components/XpBalloonToast';
import type { XpToastMessage } from './components/XpBalloonToast';
import { XpBootScreen } from './components/XpBootScreen';
import { XpWindow } from './components/XpWindow';
import { useClippyController } from './hooks/useClippyController';
import { AboutMeContent } from './components/windows/AboutMeContent';
import { ContactContent } from './components/windows/ContactContent';
import { InternetExplorerContent } from './components/windows/InternetExplorerContent';
import { MyToolsContent } from './components/windows/MyToolsContent';
import { MyWorkContent } from './components/windows/MyWorkContent';
import { NotepadContent } from './components/windows/NotepadContent';
import { RecycleBinContent } from './components/windows/RecycleBinContent';
import { ResumeContent } from './components/windows/ResumeContent';
import { DESKTOP_APPS } from './data/portfolioData';
import { buildWindowMenus } from './data/windowMenus';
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

type DesktopIconId = WindowId | 'bubbles';

function getIconHeight(labelLines: string[]): number {
  return 66 + Math.max(0, labelLines.length - 1) * 15;
}

function getDefaultIconPosition(
  id: DesktopIconId,
  index: number,
  screenSize: { width: number; height: number }
): { x: number; y: number } {
  const isCompact =
    typeof window !== 'undefined'
      ? window.innerWidth <= 640
      : screenSize.width <= 640;

  if (isCompact) {
    const iconW = 72;
    const rowH = 82;
    const gapX = 6;
    const gapY = 8;
    const padLeft = 12;
    const padTop = 14;
    if (id === 'bubbles') {
      return { x: Math.max(12, screenSize.width - 12 - iconW), y: padTop };
    }
    const availWidth = Math.max(iconW, screenSize.width - 24 - 82);
    const perRow = Math.max(1, Math.floor((availWidth + gapX) / (iconW + gapX)));
    const row = Math.floor(index / perRow);
    const col = index % perRow;
    return {
      x: padLeft + col * (iconW + gapX),
      y: padTop + row * (rowH + gapY),
    };
  }

  const isShort =
    typeof window !== 'undefined'
      ? window.innerHeight <= 540
      : screenSize.height <= 540;
  const iconW = 80;
  const gapX = 12;
  const gapY = isShort ? 4 : 8;
  const padLeft = isShort ? 14 : 24;
  const padTop = isShort ? 12 : 24;

  if (id === 'bubbles') {
    return { x: Math.max(12, screenSize.width - 24 - iconW), y: 24 };
  }

  const workHeight = Math.max(140, screenSize.height - 41);
  let col = 0;
  let y = padTop;
  for (let i = 0; i < index; i += 1) {
    const h = getIconHeight(DESKTOP_APPS[i].desktopLabel);
    const nextY = y + h + gapY;
    const currentH = getIconHeight(DESKTOP_APPS[i + 1].desktopLabel);
    if (nextY + currentH > workHeight - 12) {
      col += 1;
      y = padTop;
    } else {
      y = nextY;
    }
  }
  return {
    x: padLeft + col * (iconW + gapX),
    y,
  };
}

function clampIconPosition(
  pos: { x: number; y: number },
  screenSize: { width: number; height: number }
): { x: number; y: number } {
  const isCompact =
    typeof window !== 'undefined'
      ? window.innerWidth <= 640
      : screenSize.width <= 640;
  const iconW = isCompact ? 72 : 80;
  const iconH = 66;
  const workHeight = Math.max(120, screenSize.height - 41);
  return {
    x: Math.max(4, Math.min(pos.x, Math.max(4, screenSize.width - iconW - 4))),
    y: Math.max(4, Math.min(pos.y, Math.max(4, workHeight - iconH - 4))),
  };
}

const ICON_SNAP_MESSAGES = [
  {
    title: 'Nice Try.',
    body: 'This icon has strong boundaries. Putting it right back.',
  },
  {
    title: 'Desktop Police',
    body: 'Whoa there, interior designer. That icon pays rent right there.',
  },
  {
    title: 'Access Denied (Emotionally)',
    body: 'Yash spent 4 hours aligning these pixels. Please leave them alone.',
  },
  {
    title: 'Windows XP Notice',
    body: 'Moving icons will not unlock secret level 2. Probably.',
  },
  {
    title: 'System Tray Alert',
    body: 'This is a portfolio, not IKEA. No rearranging allowed.',
  },
  {
    title: 'Gravity Restored',
    body: "Good effort, though. That's the spirit.",
  },
];

export default function App() {
  const screenRef = useRef<HTMLDivElement | null>(null);
  const [screenSize, setScreenSize] = useState(getInitialScreenSize);
  const [selectedIcon, setSelectedIcon] = useState<DesktopIconId | null>(null);
  const [iconPositions, setIconPositions] = useState<
    Partial<Record<DesktopIconId, { x: number; y: number }>>
  >({});
  const [trayToast, setTrayToast] = useState<XpToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastIdRef = useRef(1);
  const lastMessageIdxRef = useRef(-1);
  const [openWindows, setOpenWindows] = useState<OpenWindowState[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<WindowId | null>(null);
  const [topZIndex, setTopZIndex] = useState<number>(10);
  const [isStartOpen, setIsStartOpen] = useState<boolean>(false);
  const [recycleMessage, setRecycleMessage] = useState<string | null>(null);
  const [isHeroHovered, setIsHeroHovered] = useState<boolean>(false);
  const [showScanlines, setShowScanlines] = useState<boolean>(true);
  const [showStatusBar, setShowStatusBar] = useState<boolean>(true);
  const [notepadWordWrap, setNotepadWordWrap] = useState<boolean>(true);
  const [notepadMonospace, setNotepadMonospace] = useState<boolean>(false);
  const [bootState, setBootState] = useState<'booting' | 'fading' | 'done'>(
    'booting'
  );
  const { bubbles, spawnBubbles, burstBubble, removeBubble } = useBubbles();
  const {
    mood: clippyMood,
    speechText: clippySpeech,
    isDismissed: isClippyDismissed,
    triggerEvent: triggerClippyEvent,
    dismissBubble: dismissClippyBubble,
    dismissClippy,
  } = useClippyController(bootState === 'done', trayToast !== null);
  const prevVisibleWindowsRef = useRef(0);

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

  // Interaction 3: Bill Gates reveal (debounced briefly so fleeting cursor passes don't misfire)
  useEffect(() => {
    if (!isHeroHovered || bubbles.length > 0 || bootState !== 'done') return;
    const timer = window.setTimeout(() => {
      triggerClippyEvent('bill-gates');
    }, 320);
    return () => window.clearTimeout(timer);
  }, [bootState, bubbles.length, isHeroHovered, triggerClippyEvent]);

  // Interaction 5: Multiple open windows simultaneously (>= 3 visible)
  useEffect(() => {
    const visibleCount = openWindows.filter((w) => !w.isMinimized).length;
    const prevCount = prevVisibleWindowsRef.current;
    prevVisibleWindowsRef.current = visibleCount;
    if (visibleCount >= 3 && prevCount < 3) {
      triggerClippyEvent('multi-windows');
    }
  }, [openWindows, triggerClippyEvent]);

  const dismissTrayToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setTrayToast(null);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const moveIcon = useCallback(
    (id: DesktopIconId, pos: { x: number; y: number }) => {
      setIconPositions((prev) => ({ ...prev, [id]: pos }));
    },
    []
  );

  const showTrayToast = useCallback((title: string, body: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setTrayToast({
      id: toastIdRef.current++,
      title,
      body,
    });
    toastTimerRef.current = window.setTimeout(() => {
      setTrayToast(null);
      toastTimerRef.current = null;
    }, 3800);
  }, []);

  const snapBackIcon = useCallback(
    (id: DesktopIconId) => {
      setIconPositions((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });

      let nextIdx = Math.floor(Math.random() * ICON_SNAP_MESSAGES.length);
      if (nextIdx === lastMessageIdxRef.current) {
        nextIdx = (nextIdx + 1) % ICON_SNAP_MESSAGES.length;
      }
      lastMessageIdxRef.current = nextIdx;
      const chosen = ICON_SNAP_MESSAGES[nextIdx];
      showTrayToast(chosen.title, chosen.body);
    },
    [showTrayToast]
  );

  const openOrFocusWindow = (id: WindowId) => {
    setIsStartOpen(false);
    const app = DESKTOP_APPS.find((item) => item.id === id);
    if (!app) return;

    const nextZ = topZIndex + 1;
    setTopZIndex(nextZ);
    setActiveWindowId(id);

    const willReachMulti =
      openWindows.filter((w) => !w.isMinimized || w.id === id).length >= 3 &&
      openWindows.filter((w) => !w.isMinimized).length < 3;

    if (!willReachMulti) {
      if (id === 'read-me') {
        triggerClippyEvent('read-me');
      } else if (id === 'my-work') {
        triggerClippyEvent('my-work');
      }
    }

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
      case 'read-me':
        return (
          <NotepadContent
            wordWrap={notepadWordWrap}
            monospace={notepadMonospace}
          />
        );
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

            <nav className="xp-desktop-icons" aria-label="Desktop Shortcuts">
              {DESKTOP_APPS.map((app, index) => {
                const rawPos =
                  iconPositions[app.id] ??
                  getDefaultIconPosition(app.id, index, screenSize);
                const pos = clampIconPosition(rawPos, screenSize);
                return (
                  <DesktopIcon
                    key={app.id}
                    labelLines={app.desktopLabel}
                    icon={
                      app.iconImage ? (
                        <img
                          src={app.iconImage}
                          alt={app.desktopLabel.join(' ')}
                          className="xp-desktop-icon__img"
                          draggable={false}
                        />
                      ) : (
                        <span className="xp-desktop-icon__emoji">
                          {app.iconEmoji}
                        </span>
                      )
                    }
                    position={pos}
                    bounds={screenSize}
                    isSelected={selectedIcon === app.id}
                    onSelect={() => setSelectedIcon(app.id)}
                    onOpen={() => openOrFocusWindow(app.id)}
                    onMove={(nextPos) => moveIcon(app.id, nextPos)}
                    onSnapBack={() => snapBackIcon(app.id)}
                  />
                );
              })}

              <DesktopIcon
                labelLines={['Bubbles']}
                icon={<span className="xp-bubble-icon" aria-hidden="true" />}
                position={clampIconPosition(
                  iconPositions.bubbles ??
                    getDefaultIconPosition('bubbles', 0, screenSize),
                  screenSize
                )}
                bounds={screenSize}
                isSelected={selectedIcon === 'bubbles'}
                onSelect={() => setSelectedIcon('bubbles')}
                onOpen={() => {
                  spawnBubbles(screenSize.height);
                  triggerClippyEvent('bubbles');
                }}
                onMove={(nextPos) => moveIcon('bubbles', nextPos)}
                onSnapBack={() => snapBackIcon('bubbles')}
              />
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
                  showStatusBar={showStatusBar}
                  menus={buildWindowMenus(win.id, {
                    isMaximized: win.isMaximized,
                    showScanlines,
                    showStatusBar,
                    notepadWordWrap,
                    notepadMonospace,
                    onMinimize: () => minimizeWindow(win.id),
                    onToggleMaximize: () => toggleMaximizeWindow(win.id),
                    onClose: () => closeWindow(win.id),
                    onOpenWindow: openOrFocusWindow,
                    onToggleScanlines: () => setShowScanlines((prev) => !prev),
                    onToggleStatusBar: () => setShowStatusBar((prev) => !prev),
                    onToggleNotepadWordWrap: () =>
                      setNotepadWordWrap((prev) => !prev),
                    onToggleNotepadMonospace: () =>
                      setNotepadMonospace((prev) => !prev),
                    onEmptyRecycleBin: () =>
                      setRecycleMessage('Already squeaky clean!'),
                    onLaunchBubbles: () => {
                      spawnBubbles(screenSize.height);
                      triggerClippyEvent('bubbles');
                    },
                    onNotify: showTrayToast,
                  })}
                  onFocus={() => focusWindow(win.id)}
                  onMinimize={() => minimizeWindow(win.id)}
                  onToggleMaximize={() => toggleMaximizeWindow(win.id)}
                  onClose={() => closeWindow(win.id)}
                  onMove={(pos) => moveWindow(win.id, pos)}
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

            <XpBalloonToast toast={trayToast} onClose={dismissTrayToast} />

            <ClippyAssistant
              mood={clippyMood}
              speechText={clippySpeech}
              isDismissed={isClippyDismissed}
              onDismissBubble={dismissClippyBubble}
              onDismissClippy={dismissClippy}
            />

            {bootState !== 'done' && (
              <XpBootScreen
                isFading={bootState === 'fading'}
                onFadeStart={handleBootFadeStart}
                onComplete={handleBootComplete}
              />
            )}

            {showScanlines && (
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
            )}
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
