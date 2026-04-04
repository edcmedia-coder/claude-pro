import React, { useCallback, useRef, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";

import { useApp, Message } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import {
  sendMessageToGemini,
  convertMessagesToGemini,
} from "@/services/gemini";
import { ChatMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { TypingIndicator } from "@/components/TypingIndicator";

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

  const getSystemPrompt = useCallback(() => {
    if (activeConversation?.systemPrompt) return activeConversation.systemPrompt;
    const agent = agents[0];
    if (!agent) return undefined;
    return agent.systemPrompt;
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
        const historyMessages = [
          ...conv.messages,
          userMsg,
        ].map((m) => ({ role: m.role, content: m.content }));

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
              updateMessage(conv!.id, assistantMsgId, {
                content: fullText,
              });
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
        const errMsg =
          err instanceof Error ? err.message : "An error occurred";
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
    [
      activeConversation,
      createConversation,
      addMessage,
      updateMessage,
      settings,
      getSystemPrompt,
      agents,
    ]
  );

  const handleStop = () => {
    abortRef.current = true;
    setIsLoading(false);
    setIsTyping(false);
  };

  const topPad =
    Platform.OS === "web" ? 67 : insets.top;
  const tabBarHeight = Platform.OS === "web" ? 84 : 49;

  if (!activeConversation || messages.length === 0) {
    return (
      <View
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <View
          style={[
            styles.emptyHeader,
            { paddingTop: topPad + 12, borderBottomColor: colors.border },
          ]}
        >
          <View style={styles.emptyHeaderInner}>
            <View style={[styles.headerLogo, { backgroundColor: colors.primary }]}>
              <Feather name="cpu" size={20} color={colors.primaryForeground} />
            </View>
            <Text style={[styles.emptyHeaderTitle, { color: colors.foreground }]}>
              Claude Code
            </Text>
          </View>
          <Pressable
            onPress={() => createConversation()}
            style={styles.newChatBtn}
          >
            <Feather name="edit-2" size={20} color={colors.mutedForeground} />
          </Pressable>
        </View>

        <View style={styles.emptyState}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.surface }]}>
            <Feather name="terminal" size={36} color={colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            What can I help you build?
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
            Ask about code, get reviews, debug issues, or explore architectures
          </Text>

          <View style={styles.suggestions}>
            {[
              "Write a React hook for debouncing",
              "Debug my Python async code",
              "Review my TypeScript for issues",
              "Explain monorepo architecture",
            ].map((suggestion) => (
              <Pressable
                key={suggestion}
                onPress={() => handleSend(suggestion)}
                style={({ pressed }) => [
                  styles.suggestion,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Text
                  style={[styles.suggestionText, { color: colors.foreground }]}
                >
                  {suggestion}
                </Text>
                <Feather
                  name="arrow-right"
                  size={14}
                  color={colors.mutedForeground}
                />
              </Pressable>
            ))}
          </View>
        </View>

        <KeyboardAvoidingView
          behavior="padding"
          keyboardVerticalOffset={0}
          style={styles.inputContainer}
        >
          <ChatInput
            onSend={handleSend}
            isLoading={isLoading}
            onStop={handleStop}
          />
        </KeyboardAvoidingView>
      </View>
    );
  }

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
        <Pressable
          onPress={() => createConversation()}
          style={styles.newChatBtn}
        >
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
          contentContainerStyle={[
            styles.messageList,
            { paddingBottom: 12 },
          ]}
          ListFooterComponent={isTyping ? <TypingIndicator /> : null}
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
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  emptyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  emptyHeaderInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  headerLogo: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
  },
  emptyHeaderTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  newChatBtn: {
    padding: 6,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 32,
  },
  suggestions: {
    width: "100%",
    gap: 10,
  },
  suggestion: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  suggestionText: {
    fontSize: 14,
    flex: 1,
  },
  messageList: {
    paddingTop: 16,
  },
  inputContainer: {
    width: "100%",
  },
});
