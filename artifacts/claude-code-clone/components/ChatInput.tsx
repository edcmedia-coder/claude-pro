import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface ChatInputProps {
  onSend: (text: string) => void;
  isLoading: boolean;
  onStop?: () => void;
  placeholder?: string;
}

export function ChatInput({
  onSend,
  isLoading,
  onStop,
  placeholder = "Message Claude Code...",
}: ChatInputProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState("");
  const inputRef = useRef<TextInput>(null);
  const scale = useSharedValue(1);

  const canSend = text.trim().length > 0 && !isLoading;

  const handleSend = async () => {
    if (!canSend) return;
    const msg = text.trim();
    setText("");
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSend(msg);
  };

  const handlePressIn = () => {
    if (canSend) scale.value = withSpring(0.92);
  };
  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const btnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const bottomPad =
    Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          paddingBottom: bottomPad + 8,
        },
      ]}
    >
      <View
        style={[
          styles.inputRow,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        <TextInput
          ref={inputRef}
          value={text}
          onChangeText={setText}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          style={[
            styles.input,
            {
              color: colors.foreground,
              fontFamily:
                Platform.OS === "ios" ? "Menlo" : "monospace",
            },
          ]}
          multiline
          maxLength={32000}
          returnKeyType="default"
          onSubmitEditing={Platform.OS === "web" ? handleSend : undefined}
          blurOnSubmit={false}
        />

        <View style={styles.actions}>
          {isLoading ? (
            <Pressable
              onPress={onStop}
              style={[
                styles.sendBtn,
                { backgroundColor: colors.destructive },
              ]}
            >
              <Feather name="square" size={16} color="#fff" />
            </Pressable>
          ) : (
            <Animated.View style={btnStyle}>
              <Pressable
                onPress={handleSend}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                style={[
                  styles.sendBtn,
                  {
                    backgroundColor: canSend
                      ? colors.primary
                      : colors.muted,
                  },
                ]}
              >
                <Feather
                  name="arrow-up"
                  size={18}
                  color={canSend ? colors.primaryForeground : colors.mutedForeground}
                />
              </Pressable>
            </Animated.View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  inputRow: {
    flexDirection: "row",
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "flex-end",
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    maxHeight: 140,
    paddingVertical: 4,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingBottom: 2,
  },
  sendBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
});
