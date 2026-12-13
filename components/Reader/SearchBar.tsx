import React from "react";
import { ActivityIndicator, View, Text, TextInput, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { THEME_COLORS, ThemeType } from "./types";

interface SearchBarProps {
  status: "idle" | "busy" | "done";
  visible: boolean;
  query: string;
  resultIndex: number;
  resultCount: number;
  colors: (typeof THEME_COLORS)[ThemeType];
  onChangeQuery: (value: string) => void;
  onSubmit: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onClose: () => void;
}

export const SearchBar = React.memo(
  ({
    status,
    visible,
    query,
    resultIndex,
    resultCount,
    colors,
    onChangeQuery,
    onSubmit,
    onPrevious,
    onNext,
    onClose,
  }: SearchBarProps) => {
    if (!visible) return null;
    return (
      <View
        style={{ backgroundColor: colors.headerBg, borderColor: colors.headerBorder }}
        className="flex-row items-center border-b px-3 py-2"
      >
        <Feather name="search" size={18} color={colors.textMuted} />
        <TextInput
          autoFocus
          value={query}
          onChangeText={onChangeQuery}
          onSubmitEditing={onSubmit}
          accessibilityLabel="Buscar en el documento"
          placeholder="Buscar texto"
          placeholderTextColor={colors.textMuted}
          style={{ color: colors.text }}
          className="mx-3 flex-1 py-2 text-sm"
          returnKeyType="search"
        />
        {status === "busy" ? (
          <ActivityIndicator color={colors.iconColor} />
        ) : (
          <Text accessibilityLiveRegion="polite" style={{ color: colors.textMuted }} className="mr-2 text-xs">
            {resultCount
              ? `${resultIndex + 1}/${resultCount}`
              : status === "done"
                ? "Sin resultados"
                : query && query.trim().length < 2
                  ? "Mín. 2 letras"
                  : ""}
          </Text>
        )}
        <TouchableOpacity
          disabled={!resultCount}
          accessibilityLabel="Resultado anterior"
          onPress={onPrevious}
          className="p-2"
        >
          <Feather name="chevron-up" size={19} color={resultCount ? colors.iconColor : colors.textMuted} />
        </TouchableOpacity>
        <TouchableOpacity
          disabled={!resultCount}
          accessibilityLabel="Resultado siguiente"
          onPress={onNext}
          className="p-2"
        >
          <Feather name="chevron-down" size={19} color={resultCount ? colors.iconColor : colors.textMuted} />
        </TouchableOpacity>
        <TouchableOpacity accessibilityLabel="Cerrar búsqueda" onPress={onClose} className="p-2">
          <Feather name="x" size={19} color={colors.iconColor} />
        </TouchableOpacity>
      </View>
    );
  },
);
