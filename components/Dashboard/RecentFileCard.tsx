import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { DASHBOARD_THEME_COLORS, DashboardThemeType, RecentFile } from "./types";

interface RecentFileCardProps {
  file: RecentFile;
  colors: (typeof DASHBOARD_THEME_COLORS)[DashboardThemeType];
  onOpen: () => void;
  onDelete: () => void;
}

export const RecentFileCard = React.memo(({ file, colors, onOpen, onDelete }: RecentFileCardProps) => {
  const progress = file.totalPages > 0 ? (file.page / file.totalPages) * 100 : 0;

  return (
    <TouchableOpacity
      onPress={onOpen}
      activeOpacity={0.7}
      style={{ backgroundColor: colors.cardBg, borderColor: colors.cardBorder }}
      className="mb-3 flex-row items-center rounded-2xl border py-4 pl-3"
    >
      <View style={{ backgroundColor: colors.bg }} className="mr-3 rounded-xl p-3">
        <Feather name="file-text" size={24} color={colors.accent} />
      </View>
      <View className="flex-1">
        <Text numberOfLines={2} style={{ color: colors.text }} className="font-semibold text-base">
          {file.name.replace(/\.pdf$/i, "")}
        </Text>
        <Text style={{ color: colors.textMuted }} className="mt-1 text-xs">
          Pág. {file.page} de {file.totalPages} · {Math.floor(progress)}%
        </Text>
        {/* Barra de progreso de lectura */}
        <View
          style={{ backgroundColor: colors.cardBorder }}
          className="mt-3 h-1 w-full rounded-full overflow-hidden"
        >
          <View
            style={{ width: `${progress}%`, backgroundColor: colors.accent }}
            className="h-full rounded-full"
          />
        </View>
      </View>
      {file.bookmarks?.length ? (
        <View className="ml-2 flex-row items-center rounded-full bg-amber-500/10 px-2 py-1">
          <Feather name="bookmark" size={12} color="#F59E0B" />
          <Text className="ml-1 text-[10px] font-bold text-amber-500">{file.bookmarks.length}</Text>
        </View>
      ) : null}
      <TouchableOpacity
        onPress={(event) => {
          event.stopPropagation();
          onDelete();
        }}
        accessibilityLabel={`Eliminar ${file.name}`}
        className="h-11 w-11 items-center justify-center"
      >
        <Feather name="trash-2" size={18} color={colors.textMuted} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
});
