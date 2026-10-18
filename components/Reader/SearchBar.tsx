import React from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { THEME_COLORS, ThemeType } from "./types";

interface SearchBarProps {
  visible: boolean;
  query: string;
  resultIndex: number;
  resultCount: number;
  colors: typeof THEME_COLORS[ThemeType];
  onChangeQuery: (value: string) => void;
  onSubmit: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onClose: () => void;
}

export const SearchBar = React.memo(({ visible, query, resultIndex, resultCount, colors, onChangeQuery, onSubmit, onPrevious, onNext, onClose }: SearchBarProps) => {
  if (!visible) return null;
  return (
    <View style={{ backgroundColor: colors.headerBg, borderColor: colors.headerBorder }} className="flex-row items-center border-b px-3 py-2">
      <Feather name="search" size={18} color={colors.textMuted} />
      <TextInput
        autoFocus value={query} onChangeText={onChangeQuery} onSubmitEditing={onSubmit}
        placeholder="Buscar en el documento" placeholderTextColor={colors.textMuted}
        style={{ color: colors.text }} className="mx-3 flex-1 py-2 text-sm" returnKeyType="search"
      />
      <Text style={{ color: colors.textMuted }} className="mr-2 text-xs">
        {resultCount ? `${resultIndex + 1}/${resultCount}` : query ? "0" : ""}
      </Text>
      <TouchableOpacity disabled={!resultCount} onPress={onPrevious} className="p-2"><Feather name="chevron-up" size={19} color={resultCount ? colors.iconColor : colors.textMuted} /></TouchableOpacity>
      <TouchableOpacity disabled={!resultCount} onPress={onNext} className="p-2"><Feather name="chevron-down" size={19} color={resultCount ? colors.iconColor : colors.textMuted} /></TouchableOpacity>
      <TouchableOpacity onPress={onClose} className="p-2"><Feather name="x" size={19} color={colors.iconColor} /></TouchableOpacity>
    </View>
  );
});
