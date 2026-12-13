import React from "react";
import { View, Text, ActivityIndicator } from "react-native";

interface LoadingOverlayProps {
  visible: boolean;
  colors: { bg: string; text: string };
}

export const LoadingOverlay = React.memo(({ visible, colors }: LoadingOverlayProps) => {
  if (!visible) return null;
  return (
    <View
      style={{ backgroundColor: colors.bg }}
      className="absolute inset-0 items-center justify-center z-10 px-6"
    >
      <ActivityIndicator size="large" color={colors.text} />
      <Text style={{ color: colors.text }} className="mt-3 text-sm font-semibold">
        Cargando documento...
      </Text>
    </View>
  );
});
