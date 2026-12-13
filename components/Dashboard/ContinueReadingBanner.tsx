import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { DASHBOARD_THEME_COLORS, DashboardThemeType, RecentFile } from "./types";

export function ReadingBanner({
  file,
  colors,
  onPress,
}: {
  file?: RecentFile;
  colors: (typeof DASHBOARD_THEME_COLORS)[DashboardThemeType];
  onPress: () => void;
}) {
  const progress = file?.totalPages ? Math.min(100, (100 * file.page) / file.totalPages) : 0;
  return (
    <TouchableOpacity
      accessibilityRole="button"
      onPress={onPress}
      activeOpacity={0.85}
      className="mb-5 overflow-hidden rounded-3xl p-5"
      style={{ backgroundColor: colors.hero }}
    >
      <View pointerEvents="none" className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/5" />
      <View className="flex-row items-center">
        <View className="flex-1 pr-3">
          <Text className="mb-2 text-xs font-bold uppercase tracking-widest text-white/80">
            {file ? "Última lectura" : "Tu biblioteca"}
          </Text>
          <Text numberOfLines={2} className="text-2xl font-bold leading-7 tracking-tight text-white">
            {file ? file.name.replace(/\.pdf$/i, "") : "Empieza con tu primer PDF"}
          </Text>
        </View>
        <View
          accessible={false}
          style={{ transform: [{ rotate: "12deg" }] }}
          className="mr-1 h-24 w-16 rounded-lg bg-white/30"
        >
          <View
            style={{ backgroundColor: "#FFD493" }}
            className="absolute -left-1 -top-1 h-full w-full items-center justify-center rounded-lg"
          >
            <View className="absolute left-1.5 h-full w-px bg-black/20" />
            <Feather name="book-open" size={26} color={colors.hero} />
            <View className="absolute right-3 top-0 h-5 w-2 bg-red-500" />
          </View>
        </View>
      </View>
      {file ? (
        <>
          <View className="mb-2 mt-4 flex-row justify-between">
            <Text className="text-sm text-white">
              Página {file.page} de {file.totalPages}
            </Text>
            <Text className="text-sm font-bold text-white">{Math.floor(progress)}%</Text>
          </View>
          <View className="h-1.5 overflow-hidden rounded-full bg-white/20">
            <View
              style={{ width: `${progress}%`, backgroundColor: "#FFD493" }}
              className="h-full rounded-full"
            />
          </View>
        </>
      ) : (
        <Text className="mt-4 text-base leading-6 text-white/90">
          Lee sin conexión, guarda tus ideas y vuelve a la página donde te quedaste.
        </Text>
      )}
      <View className="mt-5 min-h-11 flex-row items-center gap-2 self-start rounded-full bg-white px-5">
        <Text style={{ color: colors.hero }} className="font-bold">
          {file ? "Seguir leyendo" : "Abrir PDF"}
        </Text>
        <Feather name={file ? "arrow-right" : "plus"} size={18} color={colors.hero} />
      </View>
    </TouchableOpacity>
  );
}
