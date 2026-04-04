import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeInDown,
  FadeInRight,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import { Message } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { MessageContent } from "./CodeBlock";

interface ChatMessageProps {
  message: Message;
  index: number;
}

export function ChatMessage({ message, index }: ChatMessageProps) {
  const colors = useColors();
  const isUser = message.role === "user";

  return (
    <Animated.View
      entering={isUser ? FadeInRight.duration(250) : FadeInDown.duration(300)}
      style={[styles.wrapper, isUser ? styles.wrapperUser : styles.wrapperAssistant]}
    >
      {!isUser && (
        <View
          style={[
            styles.avatar,
            { backgroundColor: colors.primary },
          ]}
        >
          <Feather name="cpu" size={14} color={colors.primaryForeground} />
        </View>
      )}

      <View
        style={[
          styles.bubble,
          isUser
            ? [styles.userBubble, { backgroundColor: colors.primary }]
            : [
                styles.assistantBubble,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ],
        ]}
      >
        {message.isStreaming && message.content === "" ? null : (
          <MessageContent content={message.content} isUser={isUser} />
        )}

        {message.toolCalls && message.toolCalls.length > 0 && (
          <View style={styles.toolCallsContainer}>
            {message.toolCalls.map((tc) => (
              <View
                key={tc.id}
                style={[
                  styles.toolCall,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={styles.toolCallHeader}>
                  <Feather
                    name="tool"
                    size={12}
                    color={colors.terminalAmber}
                  />
                  <Text style={[styles.toolName, { color: colors.terminalAmber }]}>
                    {tc.name}
                  </Text>
                  <View
                    style={[
                      styles.toolStatus,
                      {
                        backgroundColor:
                          tc.status === "done"
                            ? colors.success + "33"
                            : tc.status === "error"
                            ? colors.destructive + "33"
                            : colors.warning + "33",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.toolStatusText,
                        {
                          color:
                            tc.status === "done"
                              ? colors.success
                              : tc.status === "error"
                              ? colors.destructive
                              : colors.warning,
                        },
                      ]}
                    >
                      {tc.status}
                    </Text>
                  </View>
                </View>
                {tc.output && (
                  <Text
                    style={[
                      styles.toolOutput,
                      { color: colors.mutedForeground },
                    ]}
                    numberOfLines={3}
                  >
                    {tc.output}
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}

        <Text
          style={[
            styles.timestamp,
            {
              color: isUser
                ? colors.primaryForeground + "99"
                : colors.mutedForeground,
            },
          ]}
        >
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Text>
      </View>

      {isUser && (
        <View
          style={[
            styles.avatar,
            { backgroundColor: colors.secondary },
          ]}
        >
          <Feather name="user" size={14} color={colors.secondaryForeground} />
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    marginBottom: 12,
    gap: 10,
    paddingHorizontal: 16,
  },
  wrapperUser: {
    justifyContent: "flex-end",
  },
  wrapperAssistant: {
    justifyContent: "flex-start",
    alignItems: "flex-start",
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
    flexShrink: 0,
  },
  bubble: {
    maxWidth: "80%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  userBubble: {
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    borderTopLeftRadius: 4,
    borderWidth: 1,
  },
  timestamp: {
    fontSize: 10,
    marginTop: 6,
    alignSelf: "flex-end",
  },
  toolCallsContainer: {
    marginTop: 8,
    gap: 6,
  },
  toolCall: {
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
  },
  toolCallHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  toolName: {
    fontSize: 12,
    fontFamily: "monospace",
    flex: 1,
  },
  toolStatus: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  toolStatusText: {
    fontSize: 10,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  toolOutput: {
    fontSize: 12,
    fontFamily: "monospace",
    lineHeight: 17,
  },
});
