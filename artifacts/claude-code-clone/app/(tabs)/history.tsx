import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeInDown, FadeOutRight } from "react-native-reanimated";

import { useApp, Conversation } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function ConversationCard({
  conversation,
  isActive,
  onSelect,
  onDelete,
  index,
}: {
  conversation: Conversation;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
  index: number;
}) {
  const colors = useColors();
  const lastMessage =
    conversation.messages[conversation.messages.length - 1];
  const preview = lastMessage?.content.slice(0, 80) || "No messages yet";
  const messageCount = conversation.messages.length;

  const formatDate = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return new Date(timestamp).toLocaleDateString();
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 40).duration(250)}
    >
      <Pressable
        onPress={onSelect}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: isActive ? colors.primary + "18" : colors.card,
            borderColor: isActive ? colors.primary : colors.border,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >
        <View style={styles.cardLeft}>
          <View
            style={[
              styles.cardIcon,
              {
                backgroundColor: isActive
                  ? colors.primary + "33"
                  : colors.surface,
              },
            ]}
          >
            <Feather
              name="message-circle"
              size={16}
              color={isActive ? colors.primary : colors.mutedForeground}
            />
          </View>
          <View style={styles.cardContent}>
            <Text
              style={[styles.cardTitle, { color: colors.foreground }]}
              numberOfLines={1}
            >
              {conversation.title}
            </Text>
            <Text
              style={[styles.cardPreview, { color: colors.mutedForeground }]}
              numberOfLines={2}
            >
              {preview}
            </Text>
            <View style={styles.cardMeta}>
              <Text
                style={[styles.cardDate, { color: colors.mutedForeground }]}
              >
                {formatDate(conversation.updatedAt)}
              </Text>
              <View
                style={[
                  styles.msgCount,
                  { backgroundColor: colors.surface },
                ]}
              >
                <Text
                  style={[styles.msgCountText, { color: colors.mutedForeground }]}
                >
                  {messageCount}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            Alert.alert(
              "Delete Conversation",
              "This cannot be undone.",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Delete",
                  style: "destructive",
                  onPress: onDelete,
                },
              ]
            );
          }}
          style={styles.deleteBtn}
        >
          <Feather name="trash-2" size={16} color={colors.mutedForeground} />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

export default function HistoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    conversations,
    currentConversation,
    deleteConversation,
    selectConversation,
    createConversation,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState("");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filtered = conversations.filter(
    (c) =>
      !searchQuery ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.messages.some((m) =>
        m.content.toLowerCase().includes(searchQuery.toLowerCase())
      )
  );

  const grouped: { label: string; data: Conversation[] }[] = [];
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const lastWeek = new Date(today);
  lastWeek.setDate(lastWeek.getDate() - 7);

  const todayItems = filtered.filter(
    (c) => new Date(c.updatedAt).toDateString() === today.toDateString()
  );
  const yesterdayItems = filtered.filter(
    (c) => new Date(c.updatedAt).toDateString() === yesterday.toDateString()
  );
  const lastWeekItems = filtered.filter((c) => {
    const d = new Date(c.updatedAt);
    return d > lastWeek && d.toDateString() !== today.toDateString() && d.toDateString() !== yesterday.toDateString();
  });
  const olderItems = filtered.filter(
    (c) => new Date(c.updatedAt) <= lastWeek
  );

  if (todayItems.length > 0) grouped.push({ label: "Today", data: todayItems });
  if (yesterdayItems.length > 0) grouped.push({ label: "Yesterday", data: yesterdayItems });
  if (lastWeekItems.length > 0) grouped.push({ label: "Last 7 days", data: lastWeekItems });
  if (olderItems.length > 0) grouped.push({ label: "Older", data: olderItems });

  const flatData: ({ type: "header"; label: string } | { type: "item"; conversation: Conversation; index: number })[] = [];
  let idx = 0;
  for (const group of grouped) {
    flatData.push({ type: "header", label: group.label });
    for (const conv of group.data) {
      flatData.push({ type: "item", conversation: conv, index: idx++ });
    }
  }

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
          History
        </Text>
        <Pressable
          onPress={() => createConversation()}
          style={[styles.createBtn, { backgroundColor: colors.primary }]}
        >
          <Feather name="plus" size={16} color={colors.primaryForeground} />
        </Pressable>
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
          placeholder="Search conversations..."
          placeholderTextColor={colors.mutedForeground}
          style={[styles.searchInput, { color: colors.foreground }]}
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery("")}>
            <Feather name="x" size={16} color={colors.mutedForeground} />
          </Pressable>
        )}
      </View>

      {flatData.length === 0 ? (
        <View style={styles.empty}>
          <Feather name="clock" size={40} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            No conversations yet
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
            Start a new chat to begin your history
          </Text>
          <Pressable
            onPress={() => createConversation()}
            style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
          >
            <Feather name="plus" size={16} color={colors.primaryForeground} />
            <Text
              style={[styles.emptyBtnText, { color: colors.primaryForeground }]}
            >
              New Chat
            </Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={flatData}
          keyExtractor={(item) =>
            item.type === "header"
              ? `header-${item.label}`
              : item.conversation.id
          }
          renderItem={({ item }) => {
            if (item.type === "header") {
              return (
                <Text
                  style={[styles.groupHeader, { color: colors.mutedForeground }]}
                >
                  {item.label}
                </Text>
              );
            }
            return (
              <ConversationCard
                conversation={item.conversation}
                isActive={currentConversation?.id === item.conversation.id}
                index={item.index}
                onSelect={() => {
                  Haptics.selectionAsync();
                  selectConversation(item.conversation.id);
                }}
                onDelete={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  deleteConversation(item.conversation.id);
                }}
              />
            );
          }}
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
  groupHeader: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
    marginTop: 4,
    paddingHorizontal: 4,
  },
  list: { paddingHorizontal: 12, gap: 8, paddingBottom: 120 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  cardLeft: { flexDirection: "row", flex: 1, gap: 10, alignItems: "flex-start" },
  cardIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  cardContent: { flex: 1 },
  cardTitle: { fontSize: 14, fontWeight: "600", marginBottom: 3 },
  cardPreview: { fontSize: 12, lineHeight: 17, marginBottom: 5 },
  cardMeta: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardDate: { fontSize: 11 },
  msgCount: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  msgCountText: { fontSize: 10, fontWeight: "600" },
  deleteBtn: { padding: 6 },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyTitle: { fontSize: 18, fontWeight: "700" },
  emptySubtitle: { fontSize: 14, textAlign: "center" },
  emptyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  emptyBtnText: { fontSize: 15, fontWeight: "600" },
});
