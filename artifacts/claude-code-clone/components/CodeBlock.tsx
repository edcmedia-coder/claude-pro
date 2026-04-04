import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Clipboard from "expo-clipboard";
import { useColors } from "@/hooks/useColors";

interface CodeBlockProps {
  code: string;
  language?: string;
}

export function CodeBlock({ code, language }: CodeBlockProps) {
  const colors = useColors();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(code);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.codeBackground,
          borderColor: colors.border,
        },
      ]}
    >
      <View
        style={[
          styles.header,
          { borderBottomColor: colors.border, backgroundColor: colors.surface },
        ]}
      >
        <View style={styles.dots}>
          <View style={[styles.dot, { backgroundColor: "#FF5F57" }]} />
          <View style={[styles.dot, { backgroundColor: "#FEBC2E" }]} />
          <View style={[styles.dot, { backgroundColor: "#28C840" }]} />
        </View>
        {language ? (
          <Text style={[styles.language, { color: colors.mutedForeground }]}>
            {language}
          </Text>
        ) : null}
        <Pressable onPress={handleCopy} style={styles.copyBtn}>
          <Feather
            name={copied ? "check" : "copy"}
            size={14}
            color={copied ? colors.success : colors.mutedForeground}
          />
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Text
          style={[
            styles.code,
            {
              color: colors.codeForeground,
            },
          ]}
          selectable
        >
          {code}
        </Text>
      </ScrollView>
    </View>
  );
}

interface MessageContentProps {
  content: string;
  isUser?: boolean;
}

export function MessageContent({ content, isUser }: MessageContentProps) {
  const colors = useColors();

  if (isUser) {
    return (
      <Text style={[styles.userText, { color: colors.primaryForeground }]}>
        {content}
      </Text>
    );
  }

  const parts: { type: "text" | "code"; content: string; language?: string }[] =
    [];
  const codeBlockRegex = /```(\w*)\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: "text", content: content.slice(lastIndex, match.index) });
    }
    parts.push({
      type: "code",
      content: match[2].trim(),
      language: match[1] || undefined,
    });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    parts.push({ type: "text", content: content.slice(lastIndex) });
  }

  if (parts.length === 0) {
    parts.push({ type: "text", content });
  }

  return (
    <View>
      {parts.map((part, i) =>
        part.type === "code" ? (
          <CodeBlock key={i} code={part.content} language={part.language} />
        ) : (
          <FormattedText key={i} text={part.content} colors={colors} />
        )
      )}
    </View>
  );
}

function FormattedText({
  text,
  colors,
}: {
  text: string;
  colors: ReturnType<typeof useColors>;
}) {
  const lines = text.split("\n");

  return (
    <View>
      {lines.map((line, i) => {
        if (line.startsWith("### ")) {
          return (
            <Text
              key={i}
              style={[styles.h3, { color: colors.foreground }]}
            >
              {line.slice(4)}
            </Text>
          );
        }
        if (line.startsWith("## ")) {
          return (
            <Text
              key={i}
              style={[styles.h2, { color: colors.foreground }]}
            >
              {line.slice(3)}
            </Text>
          );
        }
        if (line.startsWith("# ")) {
          return (
            <Text
              key={i}
              style={[styles.h1, { color: colors.foreground }]}
            >
              {line.slice(2)}
            </Text>
          );
        }
        if (line.startsWith("- ") || line.startsWith("* ")) {
          return (
            <View key={i} style={styles.bulletRow}>
              <Text style={[styles.bullet, { color: colors.primary }]}>•</Text>
              <Text
                style={[styles.bulletText, { color: colors.foreground }]}
                selectable
              >
                {renderInlineMarkdown(line.slice(2), colors)}
              </Text>
            </View>
          );
        }
        if (/^\d+\. /.test(line)) {
          const num = line.match(/^(\d+)\. /)?.[1];
          return (
            <View key={i} style={styles.bulletRow}>
              <Text style={[styles.bullet, { color: colors.primary }]}>
                {num}.
              </Text>
              <Text
                style={[styles.bulletText, { color: colors.foreground }]}
                selectable
              >
                {line.replace(/^\d+\. /, "")}
              </Text>
            </View>
          );
        }
        if (line === "") {
          return <View key={i} style={styles.spacer} />;
        }
        return (
          <Text
            key={i}
            style={[styles.paragraph, { color: colors.foreground }]}
            selectable
          >
            {renderInlineMarkdown(line, colors)}
          </Text>
        );
      })}
    </View>
  );
}

function renderInlineMarkdown(
  text: string,
  colors: ReturnType<typeof useColors>
) {
  const parts: React.ReactNode[] = [];
  const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) {
      parts.push(
        <Text key={idx++} style={{ color: colors.foreground }}>
          {text.slice(last, match.index)}
        </Text>
      );
    }
    const token = match[0];
    if (token.startsWith("`")) {
      parts.push(
        <Text
          key={idx++}
          style={{
            color: colors.terminalAmber,
            backgroundColor: colors.surface,
            fontFamily: "monospace",
            fontSize: 13,
          }}
        >
          {token.slice(1, -1)}
        </Text>
      );
    } else if (token.startsWith("**")) {
      parts.push(
        <Text
          key={idx++}
          style={{ color: colors.foreground, fontWeight: "700" }}
        >
          {token.slice(2, -2)}
        </Text>
      );
    } else if (token.startsWith("*")) {
      parts.push(
        <Text
          key={idx++}
          style={{ color: colors.foreground, fontStyle: "italic" }}
        >
          {token.slice(1, -1)}
        </Text>
      );
    }
    last = match.index + token.length;
  }

  if (last < text.length) {
    parts.push(
      <Text key={idx++} style={{ color: colors.foreground }}>
        {text.slice(last)}
      </Text>
    );
  }

  return <>{parts}</>;
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    borderWidth: 1,
    marginVertical: 8,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  dots: {
    flexDirection: "row",
    gap: 6,
    flex: 1,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  language: {
    fontSize: 11,
    fontFamily: "monospace",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  copyBtn: {
    padding: 4,
    marginLeft: 8,
  },
  code: {
    fontFamily: "monospace",
    fontSize: 13,
    lineHeight: 20,
    padding: 14,
  },
  userText: {
    fontSize: 15,
    lineHeight: 22,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 2,
  },
  h1: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 8,
    marginBottom: 4,
  },
  h2: {
    fontSize: 18,
    fontWeight: "700",
    marginTop: 6,
    marginBottom: 4,
  },
  h3: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 4,
    marginBottom: 2,
  },
  bulletRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 2,
  },
  bullet: {
    fontSize: 15,
    lineHeight: 23,
    width: 16,
  },
  bulletText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 23,
  },
  spacer: {
    height: 8,
  },
});
