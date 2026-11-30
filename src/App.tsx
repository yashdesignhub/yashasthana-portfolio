import { useEffect, useState } from 'react';
import crtMonitor from './assets/crt-monitor.png';
import crtScanlines from './assets/crt-scanlines.png';
import { DesktopIcon } from './components/DesktopIcon';
import { HeroBalloons, useHeroBalloons } from './components/HeroBalloons';
import { Taskbar } from './components/Taskbar';
import { XpWindow } from './components/XpWindow';
import { AboutMeContent } from './components/windows/AboutMeContent';
import { ContactContent } from './components/windows/ContactContent';
import { InternetExplorerContent } from './components/windows/InternetExplorerContent';
import { MyToolsContent } from './components/windows/MyToolsContent';
import { MyWorkContent } from './components/windows/MyWorkContent';
import { RecycleBinContent } from './components/windows/RecycleBinContent';
import { ResumeContent } from './components/windows/ResumeContent';
import { DESKTOP_APPS } from './data/portfolioData';
import type { OpenWindowState, WindowId } from './types/desktop';

const STAGE_WIDTH = 1024;
const STAGE_HEIGHT = 768;

function getInitialScale(): number {
  if (typeof window === 'undefined') return 1;
  return Math.min(
    window.innerWidth / STAGE_WIDTH,
    window.innerHeight / STAGE_HEIGHT,
    1.15
  );
}

export default function App() {
  const [scale, setScale] = useState<number>(getInitialScale);
  const [selectedIcon, setSelectedIcon] = useState<WindowId | null>(null);
  const [openWindows, setOpenWindows] = useState<OpenWindowState[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<WindowId | null>(null);
  const [topZIndex, setTopZIndex] = useState<number>(10);
  const [isStartOpen, setIsStartOpen] = useState<boolean>(false);
  const [recycleMessage, setRecycleMessage] = useState<string | null>(null);
  const { balloons, handleHeroEnter, handleHeroLeave, removeBalloon } =
    useHeroBalloons();

  useEffect(() => {
    const handleResize = () => {
      setScale(
        Math.min(
          window.innerWidth / STAGE_WIDTH,
          window.innerHeight / STAGE_HEIGHT,
          1.15
        )
      );
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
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
          position: { ...app.defaultPosition },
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
      <div
        className="crt-stage-wrap"
        style={{
          width: STAGE_WIDTH * scale,
          height: STAGE_HEIGHT * scale,
        }}
      >
        <div
          className="crt-stage"
          style={{ transform: `scale(${scale})` }}
        >
          <div className="crt-screen">
            <div
              className="xp-hero"
              onMouseEnter={handleHeroEnter}
              onMouseLeave={handleHeroLeave}
            >
              <h1 className="xp-hero__title">My Portfolio</h1>
              <div className="xp-hero__meta">
                <span>Yash Asthana</span>
                <span>2026</span>
              </div>
            </div>

            <HeroBalloons
              balloons={balloons}
              onBalloonComplete={removeBalloon}
            />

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

            {openWindows.map((win) => {
              if (win.isMinimized) return null;
              const config = DESKTOP_APPS.find((item) => item.id === win.id);
              if (!config) return null;

              return (
                <XpWindow
                  key={win.id}
                  config={config}
                  state={win}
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

          <img
            src={crtMonitor}
            alt="Retro CRT Monitor"
            className="crt-bezel"
            draggable={false}
          />
        </div>
      </div>
    </main>
  );
}
