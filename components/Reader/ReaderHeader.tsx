import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { THEME_COLORS, ThemeType } from "./types";
import { PomodoroTimer } from "./PomodoroTimer";

interface ReaderHeaderProps {
  pdfName: string;
  viewMode: "original" | "text";
  colors: (typeof THEME_COLORS)[ThemeType];
  insets: { top: number };
  onBack: () => void;
  onToggleViewMode: () => void;
  onOpenSettings: () => void;
  onOpenSearch: () => void;
  onOpenNote: () => void;
  onToggleBookmark: () => void;
  isBookmarked: boolean;
  currentPage: number;
  onSaveNote: (text: string, page: number) => void;
  theme: ThemeType;
}

export const ReaderHeader = React.memo(
  ({
    pdfName,
    viewMode,
    colors,
    insets,
    onBack,
    onToggleViewMode,
    onOpenSettings,
    onOpenSearch,
    onOpenNote,
    onToggleBookmark,
    isBookmarked,
    currentPage,
    onSaveNote,
    theme,
  }: ReaderHeaderProps) => (
    <View
      style={{ backgroundColor: colors.headerBg, borderColor: colors.headerBorder, paddingTop: insets.top }}
      className="border-b px-3 pb-2"
    >
      <View className="flex-row items-center">
        <TouchableOpacity
          accessibilityLabel="Volver a la biblioteca"
          onPress={onBack}
          className="h-11 w-11 items-center justify-center"
        >
          <Feather name="arrow-left" size={21} color={colors.iconColor} />
        </TouchableOpacity>
        <Text
          numberOfLines={1}
          style={{ color: colors.text }}
          className="mr-2 flex-1 text-base font-semibold"
        >
          {pdfName.replace(/\.pdf$/i, "")}
        </Text>
        <TouchableOpacity
          accessibilityLabel="Escribir nota"
          onPress={onOpenNote}
          className="h-11 w-11 items-center justify-center"
        >
          <Feather name="edit-3" size={20} color={colors.iconColor} />
        </TouchableOpacity>
        <PomodoroTimer
          colors={colors}
          currentPage={currentPage}
          onSaveNote={onSaveNote}
          pdfName={pdfName}
          theme={theme}
        />
      </View>
      <View className="mt-1 flex-row items-center justify-between gap-2">
        <TouchableOpacity
          onPress={onToggleViewMode}
          accessibilityLabel={viewMode === "text" ? "Ver PDF original" : "Activar lectura de texto"}
          style={{ backgroundColor: viewMode === "text" ? colors.accent : colors.buttonBg }}
          className="min-h-11 flex-1 flex-row items-center justify-center gap-2 rounded-xl"
        >
          <Feather
            name={viewMode === "text" ? "file" : "type"}
            size={18}
            color={viewMode === "text" ? colors.accentText : colors.iconColor}
          />
          <Text
            style={{ color: viewMode === "text" ? colors.accentText : colors.text }}
            className="font-semibold"
          >
            {viewMode === "text" ? "Ver PDF" : "Leer texto"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityLabel="Buscar texto"
          onPress={onOpenSearch}
          style={{ backgroundColor: colors.buttonBg }}
          className="h-11 w-11 items-center justify-center rounded-xl"
        >
          <Feather name="search" size={20} color={colors.iconColor} />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityLabel={isBookmarked ? "Quitar marcador" : "Añadir marcador"}
          accessibilityState={{ selected: isBookmarked }}
          onPress={onToggleBookmark}
          style={{ backgroundColor: isBookmarked ? "#FFD493" : colors.buttonBg }}
          className="h-11 w-11 items-center justify-center rounded-xl"
        >
          <Feather name="bookmark" size={20} color={isBookmarked ? "#634019" : colors.iconColor} />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityLabel="Ajustes de lectura"
          onPress={onOpenSettings}
          style={{ backgroundColor: colors.buttonBg }}
          className="h-11 w-11 items-center justify-center rounded-xl"
        >
          <Feather name="sliders" size={20} color={colors.iconColor} />
        </TouchableOpacity>
      </View>
    </View>
  ),
);
