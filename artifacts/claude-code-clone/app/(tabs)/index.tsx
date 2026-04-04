import React, { useCallback, useRef, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import * as Haptics from "expo-haptics";

import { useApp, Message } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import {
  sendMessageToGemini,
  convertMessagesToGemini,
} from "@/services/gemini";
import { ChatMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { TypingIndicator } from "@/components/TypingIndicator";

const SUGGESTIONS = [
  "Write a React hook for debouncing",
  "Debug my Python async code",
  "Review my TypeScript for issues",
  "Explain monorepo architecture",
];

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    currentConversation,
    createConversation,
    addMessage,
    updateMessage,
    settings,
    agents,
  } = useApp();

  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const abortRef = useRef(false);

  const activeConversation = currentConversation || null;
  const messages = activeConversation?.messages || [];

  const topPad = Math.max(insets.top, 8);
  const tabBarHeight = Platform.OS === "web" ? 84 : 49 + Math.max(insets.bottom, 0);

  const getSystemPrompt = useCallback(() => {
    if (activeConversation?.systemPrompt) return activeConversation.systemPrompt;
    const agent = agents[0];
    return agent?.systemPrompt;
  }, [activeConversation, agents]);

  const handleSend = useCallback(
    async (text: string) => {
      let conv = activeConversation;
      if (!conv) {
        conv = createConversation();
      }

      const userMsg: Message = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        role: "user",
        content: text,
        timestamp: Date.now(),
      };

      addMessage(conv.id, userMsg);
      setIsLoading(true);
      setIsTyping(true);
      abortRef.current = false;

      const assistantMsgId =
        Date.now().toString() + "a" + Math.random().toString(36).substr(2, 9);

      try {
        const historyMessages = [...conv.messages, userMsg].map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const geminiMessages = convertMessagesToGemini(historyMessages);
        const systemPrompt = getSystemPrompt();

        let fullText = "";
        let started = false;

        await sendMessageToGemini({
          apiKey: settings.geminiApiKey,
          model: activeConversation?.model || settings.defaultModel,
          messages: geminiMessages,
          systemPrompt,
          onStream: (chunk) => {
            if (abortRef.current) return;
            fullText += chunk;
            if (!started) {
              started = true;
              setIsTyping(false);
              addMessage(conv!.id, {
                id: assistantMsgId,
                role: "assistant",
                content: fullText,
                timestamp: Date.now(),
                isStreaming: true,
              });
            } else {
              updateMessage(conv!.id, assistantMsgId, { content: fullText });
            }
          },
        });

        if (!started) {
          addMessage(conv.id, {
            id: assistantMsgId,
            role: "assistant",
            content: fullText || "I couldn't generate a response.",
            timestamp: Date.now(),
          });
        } else {
          updateMessage(conv.id, assistantMsgId, {
            content: fullText,
            isStreaming: false,
          });
        }
      } catch (err: unknown) {
        setIsTyping(false);
        const errMsg = err instanceof Error ? err.message : "An error occurred";
        addMessage(conv.id, {
          id: assistantMsgId,
          role: "assistant",
          content: `Error: ${errMsg}`,
          timestamp: Date.now(),
        });
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } finally {
        setIsLoading(false);
        setIsTyping(false);
      }
    },
    [activeConversation, createConversation, addMessage, updateMessage, settings, getSystemPrompt, agents]
  );

  const handleStop = () => {
    abortRef.current = true;
    setIsLoading(false);
    setIsTyping(false);
  };

  // Empty / new chat state
  if (!activeConversation || messages.length === 0) {
    return (
      <KeyboardAvoidingView
        style={[styles.container, { backgroundColor: colors.background }]}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        {/* Fixed header */}
        <View
          style={[
            styles.header,
            {
              paddingTop: topPad + 4,
              borderBottomColor: colors.border,
              backgroundColor: colors.background,
            },
          ]}
        >
          <View style={styles.headerLeft}>
            <View style={[styles.headerLogo, { backgroundColor: colors.primary }]}>
              <Feather name="cpu" size={18} color={colors.primaryForeground} />
            </View>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>
              Claude Code
            </Text>
          </View>
          <Pressable onPress={() => createConversation()} style={styles.iconBtn}>
            <Feather name="edit-2" size={20} color={colors.mutedForeground} />
          </Pressable>
        </View>

        {/* Scrollable content area */}
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.emptyContent,
            { paddingBottom: tabBarHeight + 16 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.emptyTop}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.surface }]}>
              <Feather name="terminal" size={32} color={colors.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              What can I help you build?
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
              Ask about code, debug issues, or explore architectures
            </Text>
          </View>

          <View style={styles.suggestions}>
            {SUGGESTIONS.map((suggestion) => (
              <Pressable
                key={suggestion}
                onPress={() => handleSend(suggestion)}
                style={({ pressed }) => [
                  styles.suggestion,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Text style={[styles.suggestionText, { color: colors.foreground }]}>
                  {suggestion}
                </Text>
                <Feather name="arrow-right" size={14} color={colors.mutedForeground} />
              </Pressable>
            ))}
          </View>
        </ScrollView>

        {/* Always-visible input pinned at bottom */}
        <ChatInput
          onSend={handleSend}
          isLoading={isLoading}
          onStop={handleStop}
        />
      </KeyboardAvoidingView>
    );
  }

  // Active conversation state
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 4,
            borderBottomColor: colors.border,
            backgroundColor: colors.background,
          },
        ]}
      >
        <View style={styles.headerLeft}>
          <View style={[styles.headerLogo, { backgroundColor: colors.primary }]}>
            <Feather name="cpu" size={18} color={colors.primaryForeground} />
          </View>
          <Text
            style={[styles.headerTitle, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {activeConversation.title}
          </Text>
        </View>
        <Pressable onPress={() => createConversation()} style={styles.iconBtn}>
          <Feather name="edit-2" size={20} color={colors.mutedForeground} />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(m) => m.id}
          renderItem={({ item, index }) => (
            <ChatMessage message={item} index={index} />
          )}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
          onLayout={() =>
            flatListRef.current?.scrollToEnd({ animated: false })
          }
          contentContainerStyle={styles.messageList}
          ListFooterComponent={
            isTyping ? (
              <View style={styles.typingWrap}>
                <TypingIndicator />
              </View>
            ) : null
          }
          showsVerticalScrollIndicator={false}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
        />
        <ChatInput
          onSend={handleSend}
          isLoading={isLoading}
          onStop={handleStop}
        />
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  headerLogo: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
    flex: 1,
  },
  iconBtn: { padding: 6 },
  emptyContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    gap: 24,
  },
  emptyTop: {
    alignItems: "center",
    gap: 10,
  },
  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },
  suggestions: {
    gap: 10,
  },
  suggestion: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  suggestionText: {
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
  messageList: {
    paddingTop: 12,
    paddingBottom: 8,
  },
  typingWrap: {
    paddingHorizontal: 16,
  },
});
