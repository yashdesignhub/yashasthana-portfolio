import {
  BEHANCE_URL,
  DESKTOP_APPS,
  LINKEDIN_URL,
  RESUME_PDF_URL,
  WORK_PROJECTS,
} from './portfolioData';
import type {
  WindowId,
  WindowMenuActionItem,
  WindowMenuEntry,
} from '../types/desktop';

export interface WindowMenuContext {
  isMaximized: boolean;
  showScanlines: boolean;
  showStatusBar: boolean;
  notepadWordWrap: boolean;
  notepadMonospace: boolean;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
  onOpenWindow: (id: WindowId) => void;
  onToggleScanlines: () => void;
  onToggleStatusBar: () => void;
  onToggleNotepadWordWrap: () => void;
  onToggleNotepadMonospace: () => void;
  onEmptyRecycleBin: () => void;
  onLaunchBubbles: () => void;
  onNotify: (title: string, body: string) => void;
}

function openExternalUrl(url: string) {
  window.open(url, '_blank', 'noopener,noreferrer');
}

function copyText(
  text: string,
  title: string,
  successBody: string,
  onNotify: (title: string, body: string) => void
) {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard
      .writeText(text)
      .then(() => onNotify(title, successBody))
      .catch(() => onNotify(title, text));
    return;
  }
  onNotify(title, text);
}

/** Builds interactive Windows XP menu entries for a given desktop window. */
export function buildWindowMenus(
  id: WindowId,
  ctx: WindowMenuContext
): WindowMenuEntry[] {
  const app = DESKTOP_APPS.find((item) => item.id === id);
  const menuLabels = app?.menuItems ?? [];
  if (menuLabels.length === 0) return [];

  const fileItems: WindowMenuActionItem[] = [];
  if (id === 'my-work') {
    const featured =
      WORK_PROJECTS.find((project) => project.title.includes('Zomato')) ??
      WORK_PROJECTS[0];
    fileItems.push({
      id: 'open-zomato',
      label: 'Open Zomato Menu-to-Meal...',
      action: () => openExternalUrl(featured.url),
    });
  } else if (id === 'resume') {
    fileItems.push({
      id: 'open-pdf',
      label: 'Open Resume PDF...',
      shortcut: 'Ctrl+O',
      action: () => openExternalUrl(RESUME_PDF_URL),
    });
  } else if (id === 'internet-explorer') {
    fileItems.push({
      id: 'open-linkedin',
      label: 'Open LinkedIn in New Tab...',
      shortcut: 'Ctrl+O',
      action: () => openExternalUrl(LINKEDIN_URL),
    });
  } else if (id === 'read-me') {
    fileItems.push(
      {
        id: 'save-as',
        label: 'Save As...',
        shortcut: 'Ctrl+S',
        action: () =>
          ctx.onNotify(
            'Notepad — Read-Only',
            "Nice try. Yash's personal notes cannot be overwritten."
          ),
      },
      {
        id: 'print',
        label: 'Print...',
        shortcut: 'Ctrl+P',
        disabled: true,
        action: () => {},
      }
    );
  } else if (id === 'recycle-bin') {
    fileItems.push(
      {
        id: 'empty-bin',
        label: 'Empty Recycle Bin',
        action: ctx.onEmptyRecycleBin,
      },
      {
        id: 'restore-bad-decisions',
        label: 'Restore Bad Decisions',
        disabled: true,
        action: () => {},
      }
    );
  } else {
    fileItems.push({
      id: 'open-work',
      label: 'Open My Work',
      action: () => ctx.onOpenWindow('my-work'),
    });
  }

  if (id !== 'my-work' && id !== 'resume' && id !== 'recycle-bin') {
    fileItems.push({
      id: 'open-resume',
      label: 'Open Resume',
      action: () => ctx.onOpenWindow('resume'),
    });
  }

  fileItems.push(
    {
      id: 'minimize',
      label: 'Minimize',
      dividerBefore: true,
      action: ctx.onMinimize,
    },
    {
      id: 'close',
      label: 'Close',
      shortcut: 'Alt+F4',
      action: ctx.onClose,
    }
  );

  const editItems: WindowMenuActionItem[] = [
    {
      id: 'copy-email',
      label: 'Copy Email Address',
      shortcut: 'Ctrl+C',
      action: () =>
        copyText(
          'yashasthana10@gmail.com',
          'Copied to Clipboard',
          'yashasthana10@gmail.com is ready to paste.',
          ctx.onNotify
        ),
    },
    {
      id: 'copy-url',
      label: 'Copy Portfolio Link',
      action: () =>
        copyText(
          window.location.href,
          'Copied to Clipboard',
          'Portfolio link copied.',
          ctx.onNotify
        ),
    },
    ...(id === 'read-me'
      ? [
          {
            id: 'find-secrets',
            label: 'Find Secrets...',
            shortcut: 'Ctrl+F',
            dividerBefore: true,
            action: () =>
              ctx.onNotify(
                'Notepad Search',
                'Hint: hover the green hills or try dragging a desktop icon.'
              ),
          },
        ]
      : [
          {
            id: 'undo',
            label: 'Undo',
            shortcut: 'Ctrl+Z',
            disabled: true,
            dividerBefore: true,
            action: () => {},
          },
        ]),
    {
      id: 'select-all',
      label: 'Select All',
      shortcut: 'Ctrl+A',
      disabled: true,
      action: () => {},
    },
  ];

  const formatItems: WindowMenuActionItem[] = [
    {
      id: 'word-wrap',
      label: 'Word Wrap',
      checked: ctx.notepadWordWrap,
      action: ctx.onToggleNotepadWordWrap,
    },
    {
      id: 'monospace-font',
      label: 'Classic Monospace Font',
      checked: ctx.notepadMonospace,
      action: ctx.onToggleNotepadMonospace,
    },
  ];

  const viewItems: WindowMenuActionItem[] = [
    {
      id: 'toggle-maximize',
      label: ctx.isMaximized ? 'Restore Window' : 'Maximize Window',
      action: ctx.onToggleMaximize,
    },
    {
      id: 'toggle-scanlines',
      label: 'CRT Scanlines',
      checked: ctx.showScanlines,
      action: ctx.onToggleScanlines,
    },
    {
      id: 'toggle-statusbar',
      label: 'Status Bar',
      checked: ctx.showStatusBar,
      action: ctx.onToggleStatusBar,
    },
    {
      id: 'refresh',
      label: 'Refresh',
      shortcut: 'F5',
      dividerBefore: true,
      action: () =>
        ctx.onNotify(
          'Desktop Refreshed',
          'Everything is still gloriously 2001.'
        ),
    },
  ];

  const favoritesItems: WindowMenuActionItem[] = [
    {
      id: 'fav-zomato',
      label: 'Zomato Menu-to-Meal',
      action: () => openExternalUrl('https://zomato-menu-to-meal.vercel.app/'),
    },
    {
      id: 'fav-linkedin',
      label: 'LinkedIn — Yash Asthana',
      action: () => openExternalUrl(LINKEDIN_URL),
    },
    {
      id: 'fav-behance',
      label: 'Behance Portfolio',
      action: () => openExternalUrl(BEHANCE_URL),
    },
    {
      id: 'fav-resume',
      label: 'Resume PDF',
      dividerBefore: true,
      action: () => openExternalUrl(RESUME_PDF_URL),
    },
  ];

  const toolsItems: WindowMenuActionItem[] = [
    {
      id: 'launch-bubbles',
      label: 'Launch Desktop Bubbles',
      action: ctx.onLaunchBubbles,
    },
    {
      id: 'popup-blocker',
      label: 'Pop-up Blocker',
      checked: true,
      dividerBefore: true,
      action: () =>
        ctx.onNotify(
          'Pop-up Blocker',
          'Active. (Clippy and Desktop Police have diplomatic immunity.)'
        ),
    },
  ];

  const helpItems: WindowMenuActionItem[] = [
    {
      id: 'about-yashos',
      label: 'About YashOS...',
      action: () =>
        ctx.onNotify(
          'Windows XP — Yash Asthana Edition',
          'Product Designer · 4+ yrs experience. Try hovering the hills or dragging icons.'
        ),
    },
    {
      id: 'open-contact',
      label: 'Contact Yash...',
      dividerBefore: true,
      action: () => ctx.onOpenWindow('contact'),
    },
  ];

  const dropdownMap: Record<string, WindowMenuActionItem[]> = {
    File: fileItems,
    Edit: editItems,
    Format: formatItems,
    View: viewItems,
    Favorites: favoritesItems,
    Tools: toolsItems,
    Help: helpItems,
  };

  return menuLabels.map((label) => {
    if (label === 'Empty Recycle Bin') {
      return {
        label,
        kind: 'action',
        action: ctx.onEmptyRecycleBin,
      };
    }

    return {
      label,
      kind: 'dropdown',
      items: dropdownMap[label] ?? [
        {
          id: 'close-fallback',
          label: 'Close Window',
          action: ctx.onClose,
        },
      ],
    };
  });
}
