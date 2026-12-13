export interface RecentFile {
  uri: string;
  name: string;
  lastOpened: string;
  page: number;
  totalPages: number;
  viewMode?: "original" | "text";
  bookmarks?: number[];
  fontSize?: number;
  scrollDirection?: "vertical" | "horizontal";
}

export const DASHBOARD_THEME_COLORS = {
  light: {
    bg: "#F3F7F6",
    cardBg: "#FFFFFF",
    cardBorder: "#E2E8F0",
    text: "#1E293B",
    textMuted: "#566A70",
    accent: "#106960",
    hero: "#104D49",
    iconColor: "#475569",
    headerBorder: "#E2E8F0",
  },
  dark: {
    bg: "#0A0A0A",
    cardBg: "#171717",
    cardBorder: "#262626",
    text: "#E2E8F0",
    textMuted: "#ACB7B8",
    accent: "#79DCCD",
    hero: "#154F50",
    iconColor: "#A3A3A3",
    headerBorder: "#262626",
  },
  sepia: {
    bg: "#F4ECD8",
    cardBg: "#ECE2C8",
    cardBorder: "#DCD0B4",
    text: "#4A3728",
    textMuted: "#7A6250",
    accent: "#805032",
    hero: "#67422C",
    iconColor: "#4A3728",
    headerBorder: "#DCD0B4",
  },
  forest: {
    bg: "#14241C",
    cardBg: "#0E1B15",
    cardBorder: "#1C362A",
    text: "#E6EFE9",
    textMuted: "#9CB3A6",
    accent: "#9AD7AD",
    hero: "#225840",
    iconColor: "#E6EFE9",
    headerBorder: "#1C362A",
  },
} as const;

export type DashboardThemeType = keyof typeof DASHBOARD_THEME_COLORS;

import { ReadingNote } from "../Notes/types";

export interface DashboardProps {
  recentFiles: RecentFile[];
  notes: ReadingNote[];
  theme: DashboardThemeType;
  onSelectFile: (uri: string, name: string) => void;
  onPickNewFile: () => void;
  onClearHistory: () => void;
  onDeleteFile: (uri: string) => void;
  onToggleTheme: (theme: DashboardThemeType) => void;
  onDeleteNote: (id: string) => void;
  onRestoreComplete: (data: any) => void;
}
