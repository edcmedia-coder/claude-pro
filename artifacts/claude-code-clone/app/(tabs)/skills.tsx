import React, { useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeInDown } from "react-native-reanimated";

import { useApp, Skill } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const CATEGORIES = ["All", "Development", "DevOps", "Security", "AI", "Custom"];

const STORE_SKILLS = [
  {
    id: "store-rust",
    name: "Rust Expert",
    description: "Memory-safe systems programming with Rust",
    category: "Development",
    version: "1.0.0",
    downloads: 7200,
    author: "community",
    icon: "shield",
    tags: ["rust", "systems", "memory-safety"],
    content:
      "You are a Rust expert. Write memory-safe, performant systems code. Use proper ownership, borrowing, and lifetimes. Prefer idiomatic Rust patterns like iterators, error handling with Result/Option, and pattern matching.",
  },
  {
    id: "store-go",
    name: "Go Developer",
    description: "Idiomatic Go programming and concurrency patterns",
    category: "Development",
    version: "1.1.0",
    downloads: 5800,
    author: "community",
    icon: "code",
    tags: ["go", "golang", "concurrency"],
    content:
      "You are a Go expert. Write idiomatic Go code using proper concurrency patterns with goroutines and channels. Follow Go conventions, use proper error handling, and write clean interfaces.",
  },
  {
    id: "store-terraform",
    name: "Terraform IaC",
    description: "Infrastructure as Code with Terraform and cloud providers",
    category: "DevOps",
    version: "1.0.0",
    downloads: 3100,
    author: "community",
    icon: "cloud",
    tags: ["terraform", "iac", "cloud", "aws", "gcp"],
    content:
      "You are a Terraform expert. Write clean, modular infrastructure code for AWS, GCP, and Azure. Use proper state management, modules, and best practices for cloud infrastructure.",
  },
  {
    id: "store-pentest",
    name: "Penetration Tester",
    description: "Security testing and vulnerability assessment methodologies",
    category: "Security",
    version: "1.2.0",
    downloads: 2900,
    author: "community",
    icon: "alert-triangle",
    tags: ["security", "pentest", "vulnerabilities"],
    content:
      "You are a penetration testing expert. Help identify security vulnerabilities, explain attack vectors, and provide detailed remediation guidance. Always emphasize ethical hacking and responsible disclosure.",
  },
  {
    id: "store-llm",
    name: "LLM Prompt Engineer",
    description: "Expert prompt engineering for large language models",
    category: "AI",
    version: "2.0.0",
    downloads: 15600,
    author: "community",
    icon: "cpu",
    tags: ["llm", "prompts", "ai", "gpt"],
    content:
      "You are an expert prompt engineer. Help design effective prompts for LLMs, optimize for specific tasks, reduce hallucinations, and implement prompt patterns like chain-of-thought, few-shot, and ReAct.",
  },
];

interface CreateSkillModalProps {
  onClose: () => void;
  onSave: (skill: Omit<Skill, "id" | "createdAt" | "updatedAt">) => void;
}

function CreateSkillModal({ onClose, onSave }: CreateSkillModalProps) {
  const colors = useColors();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Custom");

  const handleSave = () => {
    if (!name.trim() || !content.trim()) {
      Alert.alert("Required", "Name and content are required");
      return;
    }
    onSave({
      name: name.trim(),
      description: description.trim(),
      content: content.trim(),
      category,
      version: "1.0.0",
      enabled: true,
      icon: "zap",
      author: "me",
      tags: [],
    });
  };

  return (
    <View
      style={[
        styles.modal,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.modalHeader}>
        <Text style={[styles.modalTitle, { color: colors.foreground }]}>
          Create Skill
        </Text>
        <Pressable onPress={onClose}>
          <Feather name="x" size={20} color={colors.mutedForeground} />
        </Pressable>
      </View>

      <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
        <Text style={[styles.label, { color: colors.mutedForeground }]}>
          Name
        </Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Skill name..."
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
          placeholder="Brief description..."
          placeholderTextColor={colors.mutedForeground}
          style={[
            styles.input,
            { color: colors.foreground, backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        />

        <Text style={[styles.label, { color: colors.mutedForeground }]}>
          Category
        </Text>
        <View style={styles.categoryRow}>
          {["Development", "DevOps", "Security", "AI", "Custom"].map((cat) => (
            <Pressable
              key={cat}
              onPress={() => setCategory(cat)}
              style={[
                styles.categoryChip,
                {
                  backgroundColor:
                    category === cat ? colors.primary : colors.surface,
                  borderColor:
                    category === cat ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={{
                  color:
                    category === cat
                      ? colors.primaryForeground
                      : colors.foreground,
                  fontSize: 12,
                  fontWeight: "500",
                }}
              >
                {cat}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.label, { color: colors.mutedForeground }]}>
          System Prompt
        </Text>
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="Enter the skill's system prompt instructions..."
          placeholderTextColor={colors.mutedForeground}
          style={[
            styles.input,
            styles.contentInput,
            { color: colors.foreground, backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          multiline
          textAlignVertical="top"
        />

        <Pressable
          onPress={handleSave}
          style={[styles.saveBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>
            Create Skill
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function SkillCard({
  skill,
  onToggle,
  onDelete,
  index,
}: {
  skill: Skill;
  onToggle: () => void;
  onDelete: () => void;
  index: number;
}) {
  const colors = useColors();

  return (
    <Animated.View entering={FadeInDown.delay(index * 50).duration(300)}>
      <View
        style={[
          styles.skillCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        <View style={styles.skillCardHeader}>
          <View
            style={[
              styles.skillIcon,
              {
                backgroundColor: skill.enabled
                  ? colors.primary + "22"
                  : colors.surface,
              },
            ]}
          >
            <Feather
              name={(skill.icon as "zap") || "zap"}
              size={18}
              color={skill.enabled ? colors.primary : colors.mutedForeground}
            />
          </View>

          <View style={styles.skillInfo}>
            <View style={styles.skillNameRow}>
              <Text
                style={[styles.skillName, { color: colors.foreground }]}
              >
                {skill.name}
              </Text>
              <View
                style={[
                  styles.versionBadge,
                  { backgroundColor: colors.surface },
                ]}
              >
                <Text
                  style={[
                    styles.versionText,
                    { color: colors.mutedForeground },
                  ]}
                >
                  v{skill.version}
                </Text>
              </View>
            </View>
            <Text
              style={[styles.skillDesc, { color: colors.mutedForeground }]}
              numberOfLines={2}
            >
              {skill.description}
            </Text>
          </View>

          <Switch
            value={skill.enabled}
            onValueChange={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onToggle();
            }}
            trackColor={{
              false: colors.border,
              true: colors.primary + "88",
            }}
            thumbColor={skill.enabled ? colors.primary : colors.muted}
          />
        </View>

        <View
          style={[styles.skillCardFooter, { borderTopColor: colors.border }]}
        >
          <View style={styles.tags}>
            {skill.tags?.slice(0, 3).map((tag) => (
              <View
                key={tag}
                style={[styles.tag, { backgroundColor: colors.surface }]}
              >
                <Text style={[styles.tagText, { color: colors.mutedForeground }]}>
                  {tag}
                </Text>
              </View>
            ))}
          </View>
          <Pressable
            onPress={() => {
              Alert.alert("Delete Skill", `Delete "${skill.name}"?`, [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Delete",
                  style: "destructive",
                  onPress: onDelete,
                },
              ]);
            }}
          >
            <Feather name="trash-2" size={16} color={colors.mutedForeground} />
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}

function StoreSkillCard({
  skill,
  installed,
  onInstall,
  index,
}: {
  skill: (typeof STORE_SKILLS)[0];
  installed: boolean;
  onInstall: () => void;
  index: number;
}) {
  const colors = useColors();

  return (
    <Animated.View entering={FadeInDown.delay(index * 60).duration(300)}>
      <View
        style={[
          styles.skillCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        <View style={styles.skillCardHeader}>
          <View
            style={[styles.skillIcon, { backgroundColor: colors.surface }]}
          >
            <Feather
              name={(skill.icon as "zap") || "zap"}
              size={18}
              color={colors.primary}
            />
          </View>

          <View style={styles.skillInfo}>
            <View style={styles.skillNameRow}>
              <Text
                style={[styles.skillName, { color: colors.foreground }]}
              >
                {skill.name}
              </Text>
            </View>
            <Text
              style={[styles.skillDesc, { color: colors.mutedForeground }]}
              numberOfLines={2}
            >
              {skill.description}
            </Text>
            <View style={styles.skillMeta}>
              <Feather name="download" size={11} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
                {(skill.downloads / 1000).toFixed(1)}k
              </Text>
            </View>
          </View>

          <Pressable
            onPress={onInstall}
            disabled={installed}
            style={[
              styles.installBtn,
              {
                backgroundColor: installed
                  ? colors.success + "22"
                  : colors.primary,
                borderColor: installed ? colors.success : "transparent",
                borderWidth: installed ? 1 : 0,
              },
            ]}
          >
            <Feather
              name={installed ? "check" : "download"}
              size={14}
              color={installed ? colors.success : colors.primaryForeground}
            />
          </Pressable>
        </View>

        <View
          style={[styles.skillCardFooter, { borderTopColor: colors.border }]}
        >
          <View style={styles.tags}>
            {skill.tags.slice(0, 3).map((tag) => (
              <View
                key={tag}
                style={[styles.tag, { backgroundColor: colors.surface }]}
              >
                <Text style={[styles.tagText, { color: colors.mutedForeground }]}>
                  {tag}
                </Text>
              </View>
            ))}
          </View>
          <Text style={[styles.authorText, { color: colors.mutedForeground }]}>
            by {skill.author}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
}

export default function SkillsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { skills, addSkill, deleteSkill, toggleSkill } = useApp();
  const [activeTab, setActiveTab] = useState<"my" | "store">("my");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filteredSkills = skills.filter((s) => {
    const matchesSearch =
      !searchQuery ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat =
      selectedCategory === "All" || s.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const filteredStore = STORE_SKILLS.filter((s) => {
    const matchesSearch =
      !searchQuery ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat =
      selectedCategory === "All" || s.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const installedIds = new Set(skills.map((s) => s.id));

  const handleInstall = (skill: (typeof STORE_SKILLS)[0]) => {
    if (installedIds.has(skill.id)) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addSkill({
      ...skill,
      enabled: true,
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 8,
            borderBottomColor: colors.border,
            backgroundColor: colors.background,
          },
        ]}
      >
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>
          Skills
        </Text>
        <Pressable
          onPress={() => setShowCreate(true)}
          style={[styles.createBtn, { backgroundColor: colors.primary }]}
        >
          <Feather name="plus" size={16} color={colors.primaryForeground} />
        </Pressable>
      </View>

      <View style={[styles.tabBar, { borderBottomColor: colors.border }]}>
        {(["my", "store"] as const).map((tab) => (
          <Pressable
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[
              styles.tab,
              {
                borderBottomColor:
                  activeTab === tab ? colors.primary : "transparent",
              },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color:
                    activeTab === tab ? colors.primary : colors.mutedForeground,
                  fontWeight: activeTab === tab ? "700" : "400",
                },
              ]}
            >
              {tab === "my" ? `My Skills (${skills.length})` : "Skill Store"}
            </Text>
          </Pressable>
        ))}
      </View>

      <View
        style={[
          styles.searchRow,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Feather name="search" size={16} color={colors.mutedForeground} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search skills..."
          placeholderTextColor={colors.mutedForeground}
          style={[styles.searchInput, { color: colors.foreground }]}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryContent}
      >
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat}
            onPress={() => setSelectedCategory(cat)}
            style={[
              styles.categoryChip,
              {
                backgroundColor:
                  selectedCategory === cat ? colors.primary : colors.surface,
                borderColor:
                  selectedCategory === cat ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={{
                color:
                  selectedCategory === cat
                    ? colors.primaryForeground
                    : colors.foreground,
                fontSize: 12,
                fontWeight: "500",
              }}
            >
              {cat}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {showCreate && (
        <View style={styles.overlay}>
          <CreateSkillModal
            onClose={() => setShowCreate(false)}
            onSave={(skill) => {
              addSkill(skill);
              setShowCreate(false);
              Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Success
              );
            }}
          />
        </View>
      )}

      {activeTab === "my" ? (
        <FlatList
          data={filteredSkills}
          keyExtractor={(s) => s.id}
          renderItem={({ item, index }) => (
            <SkillCard
              skill={item}
              index={index}
              onToggle={() => toggleSkill(item.id)}
              onDelete={() => deleteSkill(item.id)}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Feather name="zap-off" size={32} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                No skills yet. Browse the store or create one.
              </Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={filteredStore}
          keyExtractor={(s) => s.id}
          renderItem={({ item, index }) => (
            <StoreSkillCard
              skill={item}
              index={index}
              installed={installedIds.has(item.id)}
              onInstall={() => handleInstall(item)}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  tabBar: {
    flexDirection: "row",
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 2,
  },
  tabText: { fontSize: 14 },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    margin: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14 },
  categoryScroll: { flexGrow: 0 },
  categoryContent: {
    paddingHorizontal: 12,
    gap: 8,
    paddingBottom: 8,
    flexDirection: "row",
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  list: { paddingHorizontal: 12, gap: 10, paddingBottom: 120 },
  skillCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  skillCardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 14,
    gap: 12,
  },
  skillIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  skillInfo: { flex: 1 },
  skillNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  skillName: { fontSize: 15, fontWeight: "600" },
  skillDesc: { fontSize: 13, lineHeight: 18 },
  skillMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  metaText: { fontSize: 11 },
  versionBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  versionText: { fontSize: 10, fontWeight: "500" },
  skillCardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  tags: { flexDirection: "row", gap: 6 },
  tag: { paddingHorizontal: 6, paddingVertical: 3, borderRadius: 4 },
  tagText: { fontSize: 11 },
  authorText: { fontSize: 11 },
  installBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: { fontSize: 14, textAlign: "center" },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.7)",
    zIndex: 100,
    padding: 20,
    justifyContent: "center",
  },
  modal: {
    borderRadius: 20,
    borderWidth: 1,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: "700" },
  modalBody: { padding: 16 },
  label: { fontSize: 12, fontWeight: "600", marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    fontSize: 14,
  },
  contentInput: { minHeight: 120, textAlignVertical: "top" },
  saveBtn: {
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 8,
  },
  saveBtnText: { fontSize: 15, fontWeight: "700" },
  categoryRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
