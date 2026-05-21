import { useState } from "react";
import { WritingRecord, SpeakingRecord } from "../types";

export function useAI() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const evaluateWriting = async (
    question: string,
    essay: string,
    taskType: "task1" | "task2"
  ): Promise<any> => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/ai/writing/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, essay, taskType }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || `HTTP error ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (err: any) {
      console.error("Evaluation error:", err);
      setError(err.message || "写作评估服务目前不可用，请稍后再试");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const evaluateSpeaking = async (
    transcript: string,
    topic: string,
    mode: "exam" | "free"
  ): Promise<any> => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/ai/speaking/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript, topic, mode }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || `HTTP error ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (err: any) {
      console.error("Speaking evaluation error:", err);
      setError(err.message || "口语评估服务目前不可用，请稍后再试");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const sendChatMessage = async (
    messages: { role: "user" | "assistant"; content: string }[],
    systemInstruction?: string
  ): Promise<string> => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages, systemInstruction }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || `HTTP error ${response.status}`);
      }

      const data = await response.json();
      return data.text || "";
    } catch (err: any) {
      console.error("Chat message error:", err);
      setError(err.message || "对话连接异常，请重试");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    evaluateWriting,
    evaluateSpeaking,
    sendChatMessage,
  };
}
