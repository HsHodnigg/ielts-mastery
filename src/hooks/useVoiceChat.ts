import { useState, useEffect, useRef } from "react";
import { useAI } from "./useAI";

export type SessionState =
  | "idle"
  | "checkingDevice"
  | "connecting"
  | "part1"
  | "cuePrep"
  | "part2Speaking"
  | "part3"
  | "freeChat"
  | "assessing"
  | "done"
  | "fallbackText"
  | "error";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export function useVoiceChat(mode: "exam" | "free", topic: string, cueCardInstructions?: string) {
  const { sendChatMessage, evaluateSpeaking } = useAI();
  const [sessionState, setSessionState] = useState<SessionState>("idle");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [isSpeechActive, setIsSpeechActive] = useState(false);
  const [systemInstructions, setSystemInstructions] = useState("");
  const [micError, setMicError] = useState<string | null>(null);

  // Countdown timers
  const [prepTimeLeft, setPrepTimeLeft] = useState(60); // 1 minute for cue prep
  const [speakingTimeLeft, setSpeakingTimeLeft] = useState(120); // 2 minutes for part 2 speaking

  // Speech API References
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  // System roles instruction definitions
  useEffect(() => {
    let prompt = "";
    if (mode === "exam") {
      prompt = `
You are a highly qualified, official IELTS Speaking Examiner. Speak briefly and professionally like a real examiner.
Current Phase context:
- Part 1: Ask brief everyday warm up questions on hometown, hobbies, or life. Keep questions separate. Do not ask multiple questions at once.
- Part 2 Cue card: Listen as the examinee delivers a 1-2 minute talk on "${topic}". 
- Part 3: Ask challenging abstract questions related to the theme: "${topic}".
Be natural, do not break character. Do not output metadata or grading. Only talk directly to the student.
`;
    } else {
      prompt = `
You are an encouraging and exceptionally friendly IELTS english coach.
The student wants to chat freely about "${topic}".
Instructions:
1. Respond briefly and naturally to what the student described (1-2 sentences).
2. Gently point out at most 1 grammatical, word choice or pronunciation issue if present, framing it as: "That's very clear! Just a small tip: instead of saying 'X', a more natural way would be 'Y'."
3. Ask a brief, natural follow-up question. Keep your responses short and supportive.
`;
    }
    setSystemInstructions(prompt);
  }, [mode, topic]);

  // Clean-up synthesis voice on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  // Timer loop for simulation
  useEffect(() => {
    if (sessionState === "cuePrep") {
      setPrepTimeLeft(60);
      timerRef.current = setInterval(() => {
        setPrepTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            // Transition directly to Part 2 speaking
            setSessionState("part2Speaking");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (sessionState === "part2Speaking") {
      setSpeakingTimeLeft(120);
      timerRef.current = setInterval(() => {
        setSpeakingTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            // Finish Part 2, speak and advance to Part 3
            advanceExamSession("You have spent 2 minutes speaking. Let us proceed to Part 3 of the test where I will ask you some further questions.");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [sessionState]);

  // Start Voice Session
  const startSession = async () => {
    setSessionState("checkingDevice");
    setMessages([]);
    setMicError(null);

    const hasMicSupport =
      typeof window !== "undefined" &&
      ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

    if (!hasMicSupport) {
      // Incompatible Web Speech, skip to text downgrade mode immediately
      setMicError("SpeechRecognition is not supported in this browser. Please use a modern browser like Google Chrome.");
      setSessionState("fallbackText");
      initiateFirstAITurn();
      return;
    }

    try {
      // Request mic permission
      await navigator.mediaDevices.getUserMedia({ audio: true });
      setSessionState("connecting");

      // Initialize speech recognition
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "en-US";

      rec.onstart = () => {
        setIsSpeechActive(true);
      };

      rec.onresult = (event: any) => {
        let interimText = "";
        let finalSegment = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalSegment += event.results[i][0].transcript;
          } else {
            interimText += event.results[i][0].transcript;
          }
        }
        setLiveTranscript(interimText || finalSegment);
      };

      rec.onerror = (e: any) => {
        console.error("Recognition error: ", e);
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          setMicError("Microphone permission denied by browser or blocked in iframe");
          setSessionState("fallbackText");
        }
      };

      rec.onend = () => {
        setIsSpeechActive(false);
      };

      recognitionRef.current = rec;

      // Mock connect success & trigger first turn
      setTimeout(() => {
        if (mode === "exam") {
          setSessionState("part1");
          advanceExamSession(
            "Good afternoon. Welcome to our speaking practice room. My name is the IELTS AI Examiner, and I will be conducting your Speaking test today. Let us begin with Part 1. Can you describe where you are living right now?"
          );
        } else {
          setSessionState("freeChat");
          advanceExamSession(
            `Hi there! I am your companion Coach. It's great to hear from you. Let's chat freely about our topic: "${topic}". What are your initial thoughts on this?`
          );
        }
      }, 1000);
    } catch (e: any) {
      console.error("Mic access error:", e);
      setMicError(e?.message || e?.name || "Permission... Permission denied to record audio.");
      setSessionState("fallbackText");
      initiateFirstAITurn();
    }
  };

  const initiateFirstAITurn = async () => {
    const greeting =
      mode === "exam"
        ? "Good afternoon. Welcome to our speaking practice room. I am your IELTS AI Examiner. Let us begin Part 1. Can you describe where you are living right now?"
        : `Hi there! I am your companion Coach. Let's chat freely about our topic: "${topic}". What are your initial thoughts?`;
    
    setMessages([{ role: "assistant", content: greeting }]);
  };

  // Speaks examiner responses out loud
  const speakText = (text: string, onEndCallback?: () => void) => {
    if (!synthRef.current) return;
    stopSpeaking();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 0.95; // Speaking examiner rate, very clear

    // Attempt to parse standard English female / male systems voices prioritizers
    const voices = synthRef.current.getVoices();
    const englishVoice =
      voices.find((v) => v.lang.startsWith("en-GB") && v.name.includes("Google")) ||
      voices.find((v) => v.lang.startsWith("en-US") && v.name.includes("Google")) ||
      voices.find((v) => v.lang.startsWith("en"));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.onend = () => {
      activeUtteranceRef.current = null;
      if (onEndCallback) onEndCallback();
    };

    activeUtteranceRef.current = utterance;
    synthRef.current.speak(utterance);
  };

  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    activeUtteranceRef.current = null;
  };

  const startListening = () => {
    stopSpeaking();
    setLiveTranscript("");
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.warn("Recognition already started: ", err);
      }
    }
  };

  const stopListeningAndSend = async () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    const cleanedMessage = liveTranscript.trim();
    if (cleanedMessage === "") return;

    await sendUserResponse(cleanedMessage);
  };

  // Universal response dispatcher
  const sendUserResponse = async (userText: string) => {
    const nextUserMsg: ChatMessage = { role: "user", content: userText };
    const updatedMessages = [...messages, nextUserMsg];
    setMessages(updatedMessages);
    setLiveTranscript("");

    // Call chat server-side proxy
    try {
      const responseText = await sendChatMessage(updatedMessages, systemInstructions);
      const nextAssistantMsg: ChatMessage = { role: "assistant", content: responseText };
      setMessages([...updatedMessages, nextAssistantMsg]);

      if (sessionState !== "fallbackText") {
        speakText(responseText, () => {
          // If in exam mode, check if we need to transition chapters
          checkExamStepAdvances();
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Simulated exam flow logic
  const checkExamStepAdvances = () => {
    if (mode !== "exam") return;

    // After 3 exchanges inside Part 1, let's step up to standard Part 2 Cue-card!
    if (sessionState === "part1" && messages.filter((m) => m.role === "user").length >= 2) {
      setSessionState("cuePrep");
      const cueExplanation = `You have completed Part 1 of the IELTS Speaking exam. Now we shall move on to Part 2. Here is a cue card topic for you: "${topic}". You have 1 minute to prepare your response. Your preparation begins now, please make some notes.`;
      speakText(cueExplanation);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `${cueExplanation}\n\n[PROMPT DETAILS]\n- Describe: ${cueCardInstructions || topic}`,
        },
      ]);
    }
  };

  const advanceExamSession = (promptText: string) => {
    setMessages((prev) => [...prev, { role: "assistant", content: promptText }]);
    if (sessionState !== "fallbackText") {
      speakText(promptText);
    }
    if (sessionState === "part2Speaking") {
      setSessionState("part3");
    }
  };

  // Finishes the simulated talk and marks with AI
  const finishSessionAndAssess = async (): Promise<any> => {
    setSessionState("assessing");
    stopSpeaking();

    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    // Join complete dialogue history as a single searchable transcript
    const completeTranscript = messages
      .map((m) => `${m.role === "user" ? "Candidate" : "Examiner"}: ${m.content}`)
      .join("\n\n");

    try {
      const evaluation = await evaluateSpeaking(completeTranscript, topic, mode);
      setSessionState("done");
      return evaluation;
    } catch (err) {
      setSessionState("error");
      throw err;
    }
  };

  const resetSession = () => {
    setSessionState("idle");
    setMessages([]);
    setLiveTranscript("");
    stopSpeaking();
  };

  return {
    sessionState,
    messages,
    liveTranscript,
    isSpeechActive,
    setLiveTranscript,
    setSessionState,
    prepTimeLeft,
    speakingTimeLeft,
    startSession,
    startListening,
    stopListeningAndSend,
    sendUserResponse,
    finishSessionAndAssess,
    resetSession,
    setMessages,
    micError
  };
}
