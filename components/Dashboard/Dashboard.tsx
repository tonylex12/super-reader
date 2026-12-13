import React, { useMemo, useState } from "react";
import { FlatList, View, Text, TouchableOpacity, TextInput } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DashboardProps, DASHBOARD_THEME_COLORS } from "./types";
import { DashboardHeader, ReadingBanner, RecentFileCard, NotesList } from "./index";

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export default function Dashboard({
  recentFiles,
  notes,
  theme,
  onSelectFile,
  onPickNewFile,
  onClearHistory,
  onDeleteFile,
  onToggleTheme,
  onDeleteNote,
  onRestoreComplete,
}: DashboardProps) {
  const insets = useSafeAreaInsets();
  const colors = DASHBOARD_THEME_COLORS[theme];
  const [activeTab, setActiveTab] = useState<"history" | "notes">("history");
  const [query, setQuery] = useState("");
  const [markedOnly, setMarkedOnly] = useState(false);
  const needle = normalize(query.trim());
  const visibleFiles = useMemo(
    () =>
      recentFiles.filter(
        (file) =>
          (!markedOnly || file.bookmarks?.length) && (!needle || normalize(file.name).includes(needle)),
      ),
    [recentFiles, needle, markedOnly],
  );
  const latest = recentFiles[0];
  const contentStyle = { paddingTop: 18, paddingBottom: insets.bottom + 24 };
  const reset = () => {
    setQuery("");
    setMarkedOnly(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <View className="w-full max-w-2xl flex-1 self-center px-4">
        <DashboardHeader
          theme={theme}
          onToggleTheme={onToggleTheme}
          hasFiles={!!latest || activeTab === "notes"}
          onPickNewFile={onPickNewFile}
        />
        <View style={{ backgroundColor: colors.cardBorder }} className="flex-row rounded-2xl p-1">
          {(["history", "notes"] as const).map((tab) => {
            const active = activeTab === tab;
            const tint = active ? colors.accent : colors.textMuted;
            return (
              <TouchableOpacity
                key={tab}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => setActiveTab(tab)}
                style={{ backgroundColor: active ? colors.cardBg : "transparent" }}
                className="min-h-11 flex-1 flex-row items-center justify-center gap-2 rounded-xl"
              >
                <Feather name={tab === "history" ? "book" : "edit-3"} size={16} color={tint} />
                <Text style={{ color: tint }} className="font-semibold">
                  {tab === "history" ? "Biblioteca" : `Notas · ${notes.length}`}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {activeTab === "history" ? (
          <FlatList
            data={visibleFiles}
            keyExtractor={(file) => file.uri}
            contentContainerStyle={contentStyle}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            ListHeaderComponent={
              <>
                {(!latest || (!query && !markedOnly)) && (
                  <ReadingBanner
                    file={latest}
                    colors={colors}
                    onPress={latest ? () => onSelectFile(latest.uri, latest.name) : onPickNewFile}
                  />
                )}
                {!!latest && (
                  <>
                    <View className="mb-3 flex-row items-center gap-2">
                      <View
                        style={{ backgroundColor: colors.cardBg, borderColor: colors.cardBorder }}
                        className="min-h-12 flex-1 flex-row items-center rounded-2xl border pl-3"
                      >
                        <Feather name="search" size={18} color={colors.textMuted} />
                        <TextInput
                          value={query}
                          onChangeText={setQuery}
                          placeholder="Buscar un PDF"
                          accessibilityLabel="Buscar en la biblioteca"
                          placeholderTextColor={colors.textMuted}
                          style={{ color: colors.text }}
                          className="flex-1 px-2 py-3"
                          returnKeyType="search"
                        />
                        {!!query && (
                          <TouchableOpacity
                            accessibilityLabel="Borrar búsqueda"
                            onPress={() => setQuery("")}
                            className="p-3"
                          >
                            <Feather name="x" size={18} color={colors.textMuted} />
                          </TouchableOpacity>
                        )}
                      </View>
                      <TouchableOpacity
                        accessibilityLabel="Solo archivos con marcadores"
                        accessibilityState={{ selected: markedOnly }}
                        onPress={() => setMarkedOnly(!markedOnly)}
                        style={{
                          backgroundColor: markedOnly ? colors.hero : colors.cardBg,
                          borderColor: colors.cardBorder,
                        }}
                        className="h-12 w-12 items-center justify-center rounded-2xl border"
                      >
                        <Feather name="bookmark" size={19} color={markedOnly ? "white" : colors.iconColor} />
                      </TouchableOpacity>
                    </View>
                    <Text style={{ color: colors.text }} className="mb-3 text-lg font-bold">
                      {needle ? "Resultados" : markedOnly ? "Con marcadores" : "Recientes"} ·{" "}
                      {visibleFiles.length}
                    </Text>
                  </>
                )}
              </>
            }
            renderItem={({ item }) => (
              <RecentFileCard
                file={item}
                colors={colors}
                onOpen={() => onSelectFile(item.uri, item.name)}
                onDelete={() => onDeleteFile(item.uri)}
              />
            )}
            ListEmptyComponent={
              latest ? (
                <View className="items-center py-8">
                  <Text style={{ color: colors.text }} className="text-base font-semibold">
                    No hay coincidencias
                  </Text>
                  <TouchableOpacity onPress={reset} className="p-4">
                    <Text style={{ color: colors.accent }} className="font-bold">
                      Ver todos los PDF
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : undefined
            }
            ListFooterComponent={
              latest && !needle && !markedOnly ? (
                <TouchableOpacity onPress={onClearHistory} className="self-center p-4">
                  <Text style={{ color: colors.textMuted }}>Limpiar historial</Text>
                </TouchableOpacity>
              ) : undefined
            }
          />
        ) : (
          <NotesList
            notes={notes}
            theme={theme}
            onDeleteNote={onDeleteNote}
            bottom={insets.bottom}
            onRestoreComplete={(data) => {
              reset();
              onRestoreComplete(data);
            }}
          />
        )}
      </View>
    </View>
  );
}
