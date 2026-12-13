import React, { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { DASHBOARD_THEME_COLORS, DashboardProps } from "./types";

const themes = [
  ["light", "Claro", "sun"],
  ["dark", "Oscuro", "moon"],
  ["sepia", "Sepia", "coffee"],
  ["forest", "Bosque", "feather"],
] as const;

export function DashboardHeader({
  theme,
  onToggleTheme,
  onPickNewFile,
  hasFiles,
}: Pick<DashboardProps, "theme" | "onToggleTheme" | "onPickNewFile"> & { hasFiles: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const colors = DASHBOARD_THEME_COLORS[theme];
  return (
    <>
      <View className="flex-row items-center gap-2 py-3">
        <Feather name="book-open" size={24} color={colors.accent} />
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ color: colors.text }}
          className="flex-1 text-xl font-bold tracking-tight"
        >
          SuperReader
        </Text>
        <TouchableOpacity
          accessibilityLabel="Tema de lectura"
          accessibilityState={{ expanded }}
          onPress={() => setExpanded(!expanded)}
          className="h-11 w-11 items-center justify-center rounded-full"
          style={{ backgroundColor: colors.cardBg }}
        >
          <Feather name={themes.find(([id]) => id === theme)?.[2]} size={20} color={colors.text} />
        </TouchableOpacity>
        {hasFiles && (
          <TouchableOpacity
            onPress={onPickNewFile}
            style={{ backgroundColor: colors.hero }}
            className="min-h-11 flex-row items-center gap-1 rounded-full px-3"
          >
            <Feather name="plus" size={17} color="white" />
            <Text className="text-sm font-bold text-white">Abrir PDF</Text>
          </TouchableOpacity>
        )}
      </View>
      {expanded && (
        <View className="mb-3 flex-row gap-1">
          {themes.map(([id, label, icon]) => (
            <TouchableOpacity
              key={id}
              accessibilityState={{ selected: theme === id }}
              onPress={() => {
                onToggleTheme(id);
                setExpanded(false);
              }}
              style={{
                backgroundColor: DASHBOARD_THEME_COLORS[id].bg,
                borderColor: theme === id ? colors.accent : colors.cardBorder,
              }}
              className="flex-1 items-center gap-1 rounded-xl border py-2"
            >
              <Feather name={icon} size={18} color={DASHBOARD_THEME_COLORS[id].text} />
              <Text style={{ color: DASHBOARD_THEME_COLORS[id].text }} className="text-xs font-semibold">
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </>
  );
}
