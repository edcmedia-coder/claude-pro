import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { GEMINI_MODELS, testApiKey } from "@/services/gemini";

function SettingRow({
  icon,
  label,
  description,
  rightElement,
  onPress,
  danger,
}: {
  icon: string;
  label: string;
  description?: string;
  rightElement?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.settingRow,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.settingIcon,
          {
            backgroundColor: danger
              ? colors.destructive + "22"
              : colors.surface,
          },
        ]}
      >
        <Feather
          name={icon as "settings"}
          size={18}
          color={danger ? colors.destructive : colors.primary}
        />
      </View>
      <View style={styles.settingContent}>
        <Text
          style={[
            styles.settingLabel,
            { color: danger ? colors.destructive : colors.foreground },
          ]}
        >
          {label}
        </Text>
        {description && (
          <Text
            style={[styles.settingDesc, { color: colors.mutedForeground }]}
          >
            {description}
          </Text>
        )}
      </View>
      {rightElement || (onPress && (
        <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
      ))}
    </Pressable>
  );
}

function SectionHeader({ title }: { title: string }) {
  const colors = useColors();
  return (
    <Text style={[styles.sectionHeader, { color: colors.mutedForeground }]}>
      {title}
    </Text>
  );
}

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings, conversations } = useApp();
  const [apiKeyInput, setApiKeyInput] = useState(settings.geminiApiKey);
  const [showApiKey, setShowApiKey] = useState(false);
  const [testingKey, setTestingKey] = useState(false);
  const [keyValid, setKeyValid] = useState<boolean | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleSaveApiKey = async () => {
    await updateSettings({ geminiApiKey: apiKeyInput.trim() });
    setKeyValid(null);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Saved", "API key saved successfully");
  };

  const handleTestApiKey = async () => {
    if (!apiKeyInput.trim()) {
      Alert.alert("No API Key", "Please enter an API key first");
      return;
    }
    setTestingKey(true);
    setKeyValid(null);
    try {
      const valid = await testApiKey(apiKeyInput.trim());
      setKeyValid(valid);
      if (valid) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } catch {
      setKeyValid(false);
    } finally {
      setTestingKey(false);
    }
  };

  const handleClearHistory = () => {
    Alert.alert(
      "Clear All History",
      `This will permanently delete all ${conversations.length} conversations.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.removeItem("conversations");
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            Alert.alert("Done", "All conversations deleted. Restart the app to see changes.");
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 8,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>
          Settings
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: bottomPad + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <SectionHeader title="API Configuration" />
        <View
          style={[
            styles.apiKeyCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.apiKeyHeader}>
            <View
              style={[styles.settingIcon, { backgroundColor: colors.surface }]}
            >
              <Feather name="key" size={18} color={colors.primary} />
            </View>
            <View style={styles.apiKeyInfo}>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>
                Gemini API Key
              </Text>
              <Text style={[styles.settingDesc, { color: colors.mutedForeground }]}>
                Get your free key at aistudio.google.com
              </Text>
            </View>
            {keyValid !== null && (
              <Feather
                name={keyValid ? "check-circle" : "x-circle"}
                size={18}
                color={keyValid ? colors.success : colors.destructive}
              />
            )}
          </View>

          <View
            style={[
              styles.apiKeyInput,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <TextInput
              value={apiKeyInput}
              onChangeText={(t) => {
                setApiKeyInput(t);
                setKeyValid(null);
              }}
              placeholder="AIza..."
              placeholderTextColor={colors.mutedForeground}
              style={[styles.apiKeyTextField, { color: colors.foreground }]}
              secureTextEntry={!showApiKey}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Pressable onPress={() => setShowApiKey(!showApiKey)}>
              <Feather
                name={showApiKey ? "eye-off" : "eye"}
                size={16}
                color={colors.mutedForeground}
              />
            </Pressable>
          </View>

          <View style={styles.apiKeyActions}>
            <Pressable
              onPress={handleTestApiKey}
              disabled={testingKey}
              style={[
                styles.apiBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: 1,
                },
              ]}
            >
              {testingKey ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Text style={[styles.apiBtnText, { color: colors.foreground }]}>
                  Test Key
                </Text>
              )}
            </Pressable>
            <Pressable
              onPress={handleSaveApiKey}
              style={[styles.apiBtn, { backgroundColor: colors.primary }]}
            >
              <Text
                style={[styles.apiBtnText, { color: colors.primaryForeground }]}
              >
                Save
              </Text>
            </Pressable>
          </View>
        </View>

        <SectionHeader title="Model" />
        <View
          style={[
            styles.modelCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {GEMINI_MODELS.map((m, i) => (
            <Pressable
              key={m.id}
              onPress={() => updateSettings({ defaultModel: m.id })}
              style={[
                styles.modelRow,
                i < GEMINI_MODELS.length - 1 && {
                  borderBottomWidth: StyleSheet.hairlineWidth,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View style={styles.modelLeft}>
                <Text style={[styles.modelName, { color: colors.foreground }]}>
                  {m.name}
                </Text>
                <Text style={[styles.modelDesc, { color: colors.mutedForeground }]}>
                  {m.description}
                </Text>
              </View>
              {settings.defaultModel === m.id && (
                <Feather name="check" size={18} color={colors.primary} />
              )}
            </Pressable>
          ))}
        </View>

        <SectionHeader title="Preferences" />
        <View style={styles.settingGroup}>
          <SettingRow
            icon="zap"
            label="Streaming Responses"
            description="Stream AI responses in real-time"
            rightElement={
              <Switch
                value={settings.streamingEnabled}
                onValueChange={(v) => updateSettings({ streamingEnabled: v })}
                trackColor={{
                  false: colors.border,
                  true: colors.primary + "88",
                }}
                thumbColor={settings.streamingEnabled ? colors.primary : colors.muted}
              />
            }
          />
          <SettingRow
            icon="code"
            label="Code Highlighting"
            description="Syntax highlight code blocks"
            rightElement={
              <Switch
                value={settings.codeHighlighting}
                onValueChange={(v) =>
                  updateSettings({ codeHighlighting: v })
                }
                trackColor={{
                  false: colors.border,
                  true: colors.primary + "88",
                }}
                thumbColor={
                  settings.codeHighlighting ? colors.primary : colors.muted
                }
              />
            }
          />
        </View>

        <SectionHeader title="About" />
        <View style={styles.settingGroup}>
          <SettingRow
            icon="info"
            label="Version"
            description="Claude Code Clone v1.0.0"
          />
          <SettingRow
            icon="cpu"
            label="Powered by Gemini"
            description="Google Gemini AI API"
          />
          <SettingRow
            icon="message-circle"
            label="Conversations"
            description={`${conversations.length} total`}
          />
        </View>

        <SectionHeader title="Data" />
        <View style={styles.settingGroup}>
          <SettingRow
            icon="trash-2"
            label="Clear All Conversations"
            description={`Delete all ${conversations.length} conversations`}
            onPress={handleClearHistory}
            danger
          />
        </View>

        <View
          style={[
            styles.footer,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
            Claude Code Clone
          </Text>
          <Text style={[styles.footerSubtext, { color: colors.mutedForeground }]}>
            Powered by Google Gemini API
          </Text>
          <Text style={[styles.footerSubtext, { color: colors.mutedForeground }]}>
            Get your free API key at aistudio.google.com
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  screenTitle: { fontSize: 24, fontWeight: "700" },
  content: { paddingHorizontal: 16, paddingTop: 8 },
  sectionHeader: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginTop: 20,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  apiKeyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  apiKeyHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  apiKeyInfo: { flex: 1 },
  apiKeyInput: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  apiKeyTextField: { flex: 1, fontSize: 14, fontFamily: "monospace" },
  apiKeyActions: { flexDirection: "row", gap: 8 },
  apiBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 42,
  },
  apiBtnText: { fontSize: 14, fontWeight: "600" },
  modelCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  modelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  modelLeft: { flex: 1 },
  modelName: { fontSize: 15, fontWeight: "600" },
  modelDesc: { fontSize: 12, marginTop: 2 },
  settingGroup: { gap: 2 },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
    marginBottom: 2,
  },
  settingIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  settingContent: { flex: 1 },
  settingLabel: { fontSize: 15, fontWeight: "600" },
  settingDesc: { fontSize: 12, marginTop: 2 },
  footer: {
    marginTop: 24,
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: "center",
    gap: 6,
  },
  footerText: { fontSize: 16, fontWeight: "700" },
  footerSubtext: { fontSize: 12 },
});
