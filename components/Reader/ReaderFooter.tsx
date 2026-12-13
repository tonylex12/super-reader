import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { THEME_COLORS, ThemeType } from "./types";

interface ReaderFooterProps {
  currentPage: number;
  totalPages: number;
  colors: (typeof THEME_COLORS)[ThemeType];
  insets: { bottom: number };
  onPrevPage: () => void;
  onNextPage: () => void;
  onOpenPageJump: () => void;
}

export const ReaderFooter = React.memo(
  ({
    currentPage,
    totalPages,
    colors,
    insets,
    onPrevPage,
    onNextPage,
    onOpenPageJump,
  }: ReaderFooterProps) => (
    <View style={{ backgroundColor: colors.headerBg, paddingBottom: Math.max(insets.bottom, 8) }}>
      <View style={{ backgroundColor: colors.border }} className="h-1">
        <View
          style={{
            width: `${totalPages ? (100 * currentPage) / totalPages : 0}%`,
            backgroundColor: colors.accent,
          }}
          className="h-full"
        />
      </View>
      <View className="mt-2 flex-row items-center justify-between px-4">
        <TouchableOpacity
          accessibilityLabel="Página anterior"
          onPress={onPrevPage}
          disabled={currentPage <= 1}
          style={{ opacity: currentPage <= 1 ? 0.3 : 1 }}
          className="h-11 w-11 items-center justify-center"
        >
          <Feather name="chevron-left" size={24} color={colors.iconColor} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onOpenPageJump}
          accessibilityHint="Ir a una página o consultar marcadores"
          style={{ backgroundColor: colors.buttonBg }}
          className="min-h-11 shrink flex-row items-center justify-center gap-2 rounded-full px-4"
        >
          <Feather name="bookmark" size={15} color={colors.iconColor} />
          <Text style={{ color: colors.text }} className="shrink text-sm font-semibold">
            Pág. {currentPage} de {totalPages}
          </Text>
          <Feather name="chevron-up" size={16} color={colors.iconColor} />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityLabel="Página siguiente"
          onPress={onNextPage}
          disabled={currentPage >= totalPages}
          style={{ opacity: currentPage >= totalPages ? 0.3 : 1 }}
          className="h-11 w-11 items-center justify-center"
        >
          <Feather name="chevron-right" size={24} color={colors.iconColor} />
        </TouchableOpacity>
      </View>
    </View>
  ),
);
