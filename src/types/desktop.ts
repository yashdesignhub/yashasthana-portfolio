import type { ReactNode } from 'react';

export type WindowId =
  | 'my-work'
  | 'my-tools'
  | 'about-me'
  | 'resume'
  | 'contact'
  | 'recycle-bin'
  | 'internet-explorer'
  | 'read-me';

export interface DesktopAppConfig {
  id: WindowId;
  desktopLabel: string[];
  taskbarLabel: string;
  windowTitle: string;
  iconEmoji?: string;
  iconImage?: string;
  width: number;
  bodyHeight?: number;
  defaultPosition: { x: number; y: number };
  menuItems?: string[];
  statusText: string;
}

export interface OpenWindowState {
  id: WindowId;
  isMinimized: boolean;
  isMaximized: boolean;
  position: { x: number; y: number };
  zIndex: number;
}

export interface WindowContentProps {
  onStatusChange?: (status: string) => void;
  extraAction?: ReactNode;
}

export interface WindowMenuActionItem {
  id: string;
  label: string;
  shortcut?: string;
  checked?: boolean;
  disabled?: boolean;
  dividerBefore?: boolean;
  action: () => void;
}

export type WindowMenuEntry =
  | {
      label: string;
      kind: 'action';
      action: () => void;
    }
  | {
      label: string;
      kind: 'dropdown';
      items: WindowMenuActionItem[];
    };
