import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeInDown } from "react-native-reanimated";

import { useApp, Agent, Skill } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { GEMINI_MODELS } from "@/services/gemini";

const AGENT_COLORS = [
  "#D97757",
  "#5B9BD5",
  "#4CAF80",
  "#F5A623",
  "#E05252",
  "#9B59B6",
  "#1ABC9C",
];

const AGENT_ICONS = [
  "cpu",
  "grid",
  "eye",
  "terminal",
  "code",
  "shield",
  "zap",
  "layers",
  "database",
  "server",
];

interface CreateAgentModalProps {
  skills: Skill[];
  onClose: () => void;
  onSave: (agent: Omit<Agent, "id" | "createdAt" | "updatedAt">) => void;
}

function CreateAgentModal({ skills, onClose, onSave }: CreateAgentModalProps) {
  const colors = useColors();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [model, setModel] = useState("gemini-2.0-flash");
  const [temperature, setTemperature] = useState("0.7");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedColor, setSelectedColor] = useState(AGENT_COLORS[0]);
  const [selectedIcon, setSelectedIcon] = useState("cpu");

  const handleSave = () => {
    if (!name.trim() || !systemPrompt.trim()) {
      Alert.alert("Required", "Name and system prompt are required");
      return;
    }
    onSave({
      name: name.trim(),
      description: description.trim(),
      systemPrompt: systemPrompt.trim(),
      model,
      temperature: parseFloat(temperature) || 0.7,
      maxTokens: 8192,
      skills: selectedSkills,
      enabled: true,
      icon: selectedIcon,
      color: selectedColor,
    });
  };

  const toggleSkill = (id: string) => {
    setSelectedSkills((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  return (
    <View
      style={[
        styles.modal,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.modalHeader}>
        <Text style={[styles.modalTitle, { color: colors.foreground }]}>
          Create Agent
        </Text>
        <Pressable onPress={onClose}>
          <Feather name="x" size={20} color={colors.mutedForeground} />
        </Pressable>
      </View>

      <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
        <Text style={[styles.label, { color: colors.mutedForeground }]}>Name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Agent name..."
          placeholderTextColor={colors.mutedForeground}
          style={[
            styles.input,
            { color: colors.foreground, backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        />

        <Text style={[styles.label, { color: colors.mutedForeground }]}>
          Description
        </Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="What does this agent do?"
          placeholderTextColor={colors.mutedForeground}
          style={[
            styles.input,
            { color: colors.foreground, backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        />

        <Text style={[styles.label, { color: colors.mutedForeground }]}>Color</Text>
        <View style={styles.colorRow}>
          {AGENT_COLORS.map((c) => (
            <Pressable
              key={c}
              onPress={() => setSelectedColor(c)}
              style={[
                styles.colorDot,
                { backgroundColor: c },
                selectedColor === c && styles.colorDotSelected,
              ]}
            />
          ))}
        </View>

        <Text style={[styles.label, { color: colors.mutedForeground }]}>Icon</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.iconRow}
        >
          {AGENT_ICONS.map((icon) => (
            <Pressable
              key={icon}
              onPress={() => setSelectedIcon(icon)}
              style={[
                styles.iconBtn,
                {
                  backgroundColor:
                    selectedIcon === icon ? selectedColor : colors.surface,
                  borderColor:
                    selectedIcon === icon ? selectedColor : colors.border,
                },
              ]}
            >
              <Feather
                name={icon as "cpu"}
                size={18}
                color={
                  selectedIcon === icon
                    ? "#fff"
                    : colors.mutedForeground
                }
              />
            </Pressable>
          ))}
        </ScrollView>

        <Text style={[styles.label, { color: colors.mutedForeground }]}>Model</Text>
        <View style={styles.modelList}>
          {GEMINI_MODELS.map((m) => (
            <Pressable
              key={m.id}
              onPress={() => setModel(m.id)}
              style={[
                styles.modelOption,
                {
                  backgroundColor:
                    model === m.id ? colors.primary + "22" : colors.surface,
                  borderColor:
                    model === m.id ? colors.primary : colors.border,
                },
              ]}
            >
              <View>
                <Text style={[styles.modelName, { color: colors.foreground }]}>
                  {m.name}
                </Text>
                <Text style={[styles.modelDesc, { color: colors.mutedForeground }]}>
                  {m.description}
                </Text>
              </View>
              {model === m.id && (
                <Feather name="check" size={16} color={colors.primary} />
              )}
            </Pressable>
          ))}
        </View>

        <Text style={[styles.label, { color: colors.mutedForeground }]}>
          System Prompt
        </Text>
        <TextInput
          value={systemPrompt}
          onChangeText={setSystemPrompt}
          placeholder="You are an expert..."
          placeholderTextColor={colors.mutedForeground}
          style={[
            styles.input,
            styles.promptInput,
            { color: colors.foreground, backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          multiline
          textAlignVertical="top"
        />

        {skills.length > 0 && (
          <>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>
              Skills
            </Text>
            <View style={styles.skillsList}>
              {skills.map((skill) => (
                <Pressable
                  key={skill.id}
                  onPress={() => toggleSkill(skill.id)}
                  style={[
                    styles.skillOption,
                    {
                      backgroundColor: selectedSkills.includes(skill.id)
                        ? colors.primary + "22"
                        : colors.surface,
                      borderColor: selectedSkills.includes(skill.id)
                        ? colors.primary
                        : colors.border,
                    },
                  ]}
                >
                  <Feather
                    name={(skill.icon as "zap") || "zap"}
                    size={14}
                    color={
                      selectedSkills.includes(skill.id)
                        ? colors.primary
                        : colors.mutedForeground
                    }
                  />
                  <Text
                    style={[
                      styles.skillOptionText,
                      { color: colors.foreground },
                    ]}
                  >
                    {skill.name}
                  </Text>
                  {selectedSkills.includes(skill.id) && (
                    <Feather name="check" size={14} color={colors.primary} />
                  )}
                </Pressable>
              ))}
            </View>
          </>
        )}

        <Pressable
          onPress={handleSave}
          style={[styles.saveBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>
            Create Agent
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function AgentCard({
  agent,
  skills,
  onDelete,
  onChat,
  index,
}: {
  agent: Agent;
  skills: Skill[];
  onDelete: () => void;
  onChat: () => void;
  index: number;
}) {
  const colors = useColors();
  const agentSkills = skills.filter((s) => agent.skills.includes(s.id));
  const model = GEMINI_MODELS.find((m) => m.id === agent.model);

  return (
    <Animated.View entering={FadeInDown.delay(index * 60).duration(300)}>
      <Pressable
        onPress={onChat}
        style={({ pressed }) => [
          styles.agentCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <View style={styles.agentHeader}>
          <View
            style={[
              styles.agentIcon,
              { backgroundColor: agent.color + "22" },
            ]}
          >
            <Feather
              name={(agent.icon as "cpu") || "cpu"}
              size={24}
              color={agent.color}
            />
          </View>

          <View style={styles.agentInfo}>
            <Text style={[styles.agentName, { color: colors.foreground }]}>
              {agent.name}
            </Text>
            <Text
              style={[styles.agentDesc, { color: colors.mutedForeground }]}
              numberOfLines={2}
            >
              {agent.description}
            </Text>
          </View>

          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              Alert.alert("Delete Agent", `Delete "${agent.name}"?`, [
                { text: "Cancel", style: "cancel" },
                { text: "Delete", style: "destructive", onPress: onDelete },
              ]);
            }}
          >
            <Feather name="more-vertical" size={18} color={colors.mutedForeground} />
          </Pressable>
        </View>

        <View
          style={[styles.agentFooter, { borderTopColor: colors.border }]}
        >
          <View style={styles.agentMeta}>
            <View
              style={[styles.badge, { backgroundColor: colors.surface }]}
            >
              <Feather name="cpu" size={11} color={colors.mutedForeground} />
              <Text
                style={[styles.badgeText, { color: colors.mutedForeground }]}
              >
                {model?.name || agent.model}
              </Text>
            </View>
            {agentSkills.length > 0 && (
              <View
                style={[styles.badge, { backgroundColor: colors.surface }]}
              >
                <Feather name="zap" size={11} color={colors.mutedForeground} />
                <Text
                  style={[styles.badgeText, { color: colors.mutedForeground }]}
                >
                  {agentSkills.length} skill
                  {agentSkills.length !== 1 ? "s" : ""}
                </Text>
              </View>
            )}
          </View>

          <View style={[styles.chatBtn, { backgroundColor: agent.color }]}>
            <Feather name="message-circle" size={14} color="#fff" />
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function AgentsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { agents, skills, addAgent, deleteAgent, createConversation } = useApp();
  const [showCreate, setShowCreate] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const handleChat = (agent: Agent) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    createConversation(agent.id);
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
          Agents
        </Text>
        <Pressable
          onPress={() => setShowCreate(true)}
          style={[styles.createBtn, { backgroundColor: colors.primary }]}
        >
          <Feather name="plus" size={16} color={colors.primaryForeground} />
        </Pressable>
      </View>

      {showCreate && (
        <View style={styles.overlay}>
          <CreateAgentModal
            skills={skills}
            onClose={() => setShowCreate(false)}
            onSave={(agent) => {
              addAgent(agent);
              setShowCreate(false);
              Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Success
              );
            }}
          />
        </View>
      )}

      <FlatList
        data={agents}
        keyExtractor={(a) => a.id}
        renderItem={({ item, index }) => (
          <AgentCard
            agent={item}
            skills={skills}
            index={index}
            onDelete={() => deleteAgent(item.id)}
            onChat={() => handleChat(item)}
          />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="cpu" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No agents yet. Create one to get started.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  screenTitle: { fontSize: 24, fontWeight: "700" },
  createBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  list: { paddingHorizontal: 12, gap: 12, paddingTop: 12, paddingBottom: 120 },
  agentCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  agentHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 16,
    gap: 12,
  },
  agentIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  agentInfo: { flex: 1 },
  agentName: { fontSize: 17, fontWeight: "700", marginBottom: 4 },
  agentDesc: { fontSize: 13, lineHeight: 19 },
  agentFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  agentMeta: { flexDirection: "row", gap: 8 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: { fontSize: 11, fontWeight: "500" },
  chatBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
    gap: 12,
    paddingHorizontal: 32,
  },
  emptyText: { fontSize: 14, textAlign: "center" },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.75)",
    zIndex: 100,
    padding: 16,
    justifyContent: "center",
  },
  modal: {
    borderRadius: 20,
    borderWidth: 1,
    maxHeight: "95%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: "700" },
  modalBody: { paddingHorizontal: 16, paddingBottom: 16 },
  label: { fontSize: 12, fontWeight: "600", marginBottom: 6, marginTop: 14 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    fontSize: 14,
  },
  promptInput: { minHeight: 100, textAlignVertical: "top" },
  colorRow: { flexDirection: "row", gap: 12, flexWrap: "wrap" },
  colorDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  colorDotSelected: {
    borderWidth: 3,
    borderColor: "#fff",
    transform: [{ scale: 1.1 }],
  },
  iconRow: { flexGrow: 0 },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    borderWidth: 1,
  },
  modelList: { gap: 8 },
  modelOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  modelName: { fontSize: 14, fontWeight: "600" },
  modelDesc: { fontSize: 12, marginTop: 2 },
  skillsList: { gap: 8 },
  skillOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  skillOptionText: { flex: 1, fontSize: 14 },
  saveBtn: {
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 8,
  },
  saveBtnText: { fontSize: 15, fontWeight: "700" },
});
