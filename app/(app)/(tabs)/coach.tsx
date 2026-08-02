import React, { useState, useCallback, useRef, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card } from "@/shared/ui/Card";
import { buildCoachContext } from "@/engine/context/context-builder";
import { getDeterministicCoachResponse, assembleContextBlock } from "@/engine/context/prompt-assembler";

interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  intent?: string;
  contextUsed?: string;
}

function uid() { return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`; }

export default function CoachScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialInsights, setInitialInsights] = useState<string | null>(null);
  const scrollRef = useRef<ScrollView>(null);

  // Generate initial insights on mount
  useEffect(() => {
    (async () => {
      try {
        const context = await buildCoachContext("hello");
        const block = assembleContextBlock(context);
        const intro = `👋 Hello! I'm your Ascend Coach. Here's what I see today:\n\n${block.split("\n").slice(1, 8).join("\n")}\n\nAsk me about your nutrition, workouts, sleep, progress, or habits.`;
        setInitialInsights(intro);
      } catch { setInitialInsights("Ready to help. Ask me anything about your tracked data."); }
    })();
  }, []);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: uid(),
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      // Build context from user message intent
      const context = await buildCoachContext(text);

      // Get deterministic response
      const response = await getDeterministicCoachResponse(text, context);

      const assistantMsg: ChatMessage = {
        id: uid(),
        role: "assistant",
        content: response,
        timestamp: new Date().toISOString(),
        intent: context.intent,
        contextUsed: assembleContextBlock(context),
      };

      setMessages(prev => [...prev, assistantMsg]);

      // Persist to DB
      try {
        const db = await import("@/db").then(m => m.db);
        const schema = await import("@/db").then(m => m.schema);
        await db.insert(schema.coachMessages).values({
          id: uid(), role: "user", content: text, createdAt: new Date().toISOString(),
        }).run();
        await db.insert(schema.coachMessages).values({
          id: uid(), role: "assistant", content: response, createdAt: new Date().toISOString(),
          contextSnapshot: JSON.stringify({ intent: context.intent }),
        }).run();
      } catch {}
    } catch (e) {
      setMessages(prev => [...prev, {
        id: uid(), role: "assistant",
        content: "I couldn't process that. Please try asking about your nutrition, workouts, sleep, or progress.",
        timestamp: new Date().toISOString(),
      }]);
    } finally {
      setLoading(false);
    }
  }, [input]);

  return (
    <SafeAreaView className="flex-1 bg-black" edges={["top"]}>
      <View className="px-5 pt-2 pb-4 border-b border-border">
        <Text className="text-white text-3xl font-bold tracking-tight">Coach</Text>
      </View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <ScrollView
          ref={scrollRef}
          className="flex-1 px-5"
          contentContainerStyle={{ paddingBottom: 16, paddingTop: 8 }}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {/* Initial insights */}
          {initialInsights && messages.length === 0 && (
            <Card variant="subtle" className="mb-4">
              <Text className="text-text-secondary text-sm leading-relaxed">{initialInsights}</Text>
            </Card>
          )}

          {/* Chat messages */}
          {messages.map((msg) => (
            <View key={msg.id} className={`mb-4 ${msg.role === "user" ? "items-end" : "items-start"}`}>
              {msg.role === "assistant" ? (
                <Card variant={msg.intent ? "subtle" : "default"} className="max-w-[85%]">
                  <Text className="text-text-secondary text-sm leading-relaxed">{msg.content}</Text>
                  {msg.intent && (
                    <Text className="text-text-tertiary text-xs mt-2">
                      {msg.intent.replace(/_/g, " ")} context used
                    </Text>
                  )}
                </Card>
              ) : (
                <View className="max-w-[80%] bg-accent-subtle rounded-xl px-4 py-3">
                  <Text className="text-white text-sm">{msg.content}</Text>
                </View>
              )}
            </View>
          ))}

          {/* Loading */}
          {loading && (
            <View className="items-start mb-4">
              <Card variant="subtle">
                <View className="flex-row items-center gap-2">
                  <ActivityIndicator size="small" color="#636366" />
                  <Text className="text-text-tertiary text-sm">Analyzing your data...</Text>
                </View>
              </Card>
            </View>
          )}
        </ScrollView>

        {/* Input bar */}
        <View className="px-5 py-3 border-t border-border flex-row items-center gap-3 bg-black">
          <TextInput
            className="flex-1 bg-surface rounded-xl px-4 py-3 text-white text-sm"
            placeholder="Ask about your nutrition, workouts, sleep..."
            placeholderTextColor="#636366"
            value={input}
            onChangeText={setInput}
            onSubmitEditing={sendMessage}
            returnKeyType="send"
            editable={!loading}
          />
          <TouchableOpacity
            onPress={sendMessage}
            disabled={loading || !input.trim()}
            className={`w-10 h-10 rounded-full items-center justify-center ${input.trim() && !loading ? "bg-white" : "bg-surface-tertiary"}`}
          >
            <Text className={`text-lg ${input.trim() && !loading ? "text-black" : "text-text-tertiary"}`}>↑</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
