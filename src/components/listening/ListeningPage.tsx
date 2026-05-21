import React, { useState, useEffect, useRef } from "react";
import { useStudy } from "../../context/StudyContext";
import { listeningSections } from "../../data/listeningData";
import {
  Volume2,
  Play,
  Pause,
  RotateCcw,
  Clock,
  CheckCircle2,
  XCircle,
  HelpCircle,
  TrendingUp,
  AlertCircle,
  FileText,
  BookmarkPlus,
  PlayCircle
} from "lucide-react";

export const ListeningPage: React.FC = () => {
  const { addListeningRecord, addVocabWord } = useStudy();

  const [selectedSection, setSelectedSection] = useState(listeningSections[0]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [speechRate, setSpeechRate] = useState(0.95); // 0.75 to 1.25

  // Screen status: 'test' | 'done'
  const [status, setStatus] = useState<"test" | "done">("test");
  const [durationSec, setDurationSec] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const synthRef = useRef<SpeechSynthesis | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      synthRef.current = window.speechSynthesis;
    }

    return () => {
      stopAudio();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Timer loop for tracking duration
  useEffect(() => {
    if (status === "test" && isPlaying) {
      timerRef.current = setInterval(() => {
        setDurationSec((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status, isPlaying]);

  const handleSelectSection = (sec: typeof listeningSections[0]) => {
    stopAudio();
    setSelectedSection(sec);
    setAnswers({});
    setStatus("test");
    setDurationSec(0);
  };

  const playAudio = () => {
    if (!synthRef.current) return;
    setIsPlaying(true);

    // Cancel active synthesis speech
    synthRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(selectedSection.transcript);
    utterance.lang = "en-GB"; // Standard British / IELTS accent
    utterance.rate = speechRate;

    const voices = synthRef.current.getVoices();
    const ukVoice =
      voices.find((v) => v.lang.startsWith("en-GB") && v.name.includes("Google")) ||
      voices.find((v) => v.lang.startsWith("en-GB")) ||
      voices.find((v) => v.lang.startsWith("en"));
    if (ukVoice) {
      utterance.voice = ukVoice;
    }

    utterance.onend = () => {
      setIsPlaying(false);
      activeUtteranceRef.current = null;
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      activeUtteranceRef.current = null;
    };

    activeUtteranceRef.current = utterance;
    synthRef.current.speak(utterance);
  };

  const stopAudio = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setIsPlaying(false);
    activeUtteranceRef.current = null;
  };

  const handleTextChange = (qId: number, val: string) => {
    setAnswers({ ...answers, [qId]: val });
  };

  const handleSubmitAnswers = () => {
    let matches = 0;
    selectedSection.questions.forEach((q) => {
      const userAns = (answers[q.id] || "").trim().toLowerCase();
      const actualAns = q.answer.trim().toLowerCase();
      if (userAns === actualAns) {
        matches += 1;
      }
    });

    setCorrectCount(matches);
    setStatus("done");
    stopAudio();

    // Save record to database statistics
    addListeningRecord({
      sectionId: selectedSection.id,
      title: selectedSection.title,
      source: selectedSection.source,
      mode: "practice",
      durationSec,
      correctCount: matches,
      totalCount: selectedSection.questions.length,
      answers,
      mistakeTags: ["listening_comprehension"],
    });
  };

  const formatSecs = (secs: number) => {
    const min = Math.floor(secs / 60);
    const sec = secs % 60;
    return `${min}:${sec < 10 ? "0" : ""}${sec}`;
  };

  // Function to import words dynamically from transcript
  const handleImportVocabulary = (word: string, definition: string) => {
    // Register details in Vocab Storage
    addVocabWord(word, definition, [], [], "Listening Transcript: " + selectedSection.title);
    alert(`单词「${word}」已成功收录到你的高频生词本中！`);
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 relative z-10">
      {/* Upper header controls */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-emerald-400 animate-pulse" />
            Listening 听力训练室
          </h2>
          <p className="text-xs text-white/40">研习剑桥雅思考试原音听写环境，多类型填空与匹配快速批改纠错</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {listeningSections.map((sec) => (
            <button
              key={sec.id}
              onClick={() => handleSelectSection(sec)}
              className={`text-xs px-3.5 py-1.5 rounded-xl border transition-all font-semibold cursor-pointer ${
                selectedSection.id === sec.id
                  ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]"
                  : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white"
              }`}
            >
              Section {sec.section}: {sec.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main play layout split */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left card: Player controllers & Questions list */}
        <div className="lg:col-span-2 space-y-4">
          {/* Narrate player controller display board */}
          <div className="bg-white/[0.03] backdrop-blur-md p-6 rounded-3xl border border-white/10 shadow-2xl space-y-4">
            <div className="flex items-center justify-between text-xs pb-3 border-b border-white/5">
              <span className="font-bold text-white/40 uppercase font-mono tracking-wider">IELTS Audio Player Stream</span>
              <div className="flex items-center gap-1.5 text-white/40 font-mono">
                <Clock className="w-4 h-4 text-emerald-400" />
                <span>做题耗时: <span className="font-bold text-white">{formatSecs(durationSec)}</span></span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2">
              <div className="flex items-center gap-3">
                {isPlaying ? (
                  <button
                    onClick={stopAudio}
                    className="h-12 w-12 rounded-full bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 flex items-center justify-center transition-all animate-pulse cursor-pointer"
                    title="Stop Audio Narration"
                  >
                    <Pause className="w-5 h-5" />
                  </button>
                ) : (
                  <button
                    onClick={playAudio}
                    className="h-12 w-12 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-md transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] cursor-pointer"
                    title="Play British Pronunciation"
                  >
                    <Play className="w-5 h-5 ml-0.5 fill-white" />
                  </button>
                )}

                <div className="text-left">
                  <h4 className="font-extrabold text-sm text-white">英国原声真人交互合成语音播放</h4>
                  <p className="text-[10.5px] text-white/50 mt-1 font-medium">使用标准 IELTS 官方英音朗读本段，请戴好耳机准备答题。</p>
                </div>
              </div>

              {/* Speed rate configuration slider */}
              <div className="flex items-center gap-2 border border-white/10 bg-white/5 px-3 py-1.5 rounded-xl text-xs">
                <span className="text-[10px] uppercase font-bold text-white/40 font-mono">语速 (Speed):</span>
                <select
                  value={speechRate}
                  onChange={(e) => {
                    setSpeechRate(Number(e.target.value));
                    if (isPlaying) {
                      stopAudio();
                      setTimeout(() => playAudio(), 100);
                    }
                  }}
                  className="bg-transparent border-none font-bold text-white focus:outline-none cursor-pointer"
                >
                  <option value={0.8} className="bg-[#0a0a0e] text-white">0.8x (慢速磨耳朵)</option>
                  <option value={0.95} className="bg-[#0a0a0e] text-white">1.0x (官方仿真音速)</option>
                  <option value={1.15} className="bg-[#0a0a0e] text-white">1.2x (高难度竞速训练)</option>
                </select>
              </div>
            </div>

            {/* Custom styled mock wave oscillators bar */}
            {isPlaying && (
              <div className="flex items-center gap-1.5 h-6 justify-center bg-emerald-500/5 p-2 rounded-xl border border-emerald-500/10">
                <span className="text-[9.5px] font-bold text-emerald-400 font-mono uppercase tracking-wide">Audio stream active:</span>
                {[...Array(24)].map((_, i) => (
                  <span
                    key={i}
                    className="w-1 bg-emerald-500 rounded-full transition-all text-emerald-400"
                    style={{
                      height: `${Math.floor(Math.random() * 16) + 3}px`,
                      animationDelay: `${i * 50}ms`,
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Test Sheet questions panel */}
          <div className="bg-white/[0.03] backdrop-blur-md p-6 rounded-3xl border border-white/10 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-white/40 uppercase tracking-widest font-mono">
              答题纸 / Question Sheet: Section {selectedSection.section}
            </h3>

            <div className="space-y-4 pt-2">
              {selectedSection.questions.map((q, idx) => {
                const isCorrect = (answers[q.id] || "").trim().toLowerCase() === q.answer.trim().toLowerCase();
                return (
                  <div key={q.id} className="p-4 bg-white/5 hover:bg-white/[0.08] border border-white/10 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all">
                    <div className="space-y-2 text-left">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-white/15 text-white/90 font-bold px-2 py-0.5 rounded font-mono">Q{idx + 1}</span>
                        <span className="text-[10px] text-white/40 font-bold font-mono">预计音频定位点 {q.timestampHint}</span>
                      </div>
                      <p className="text-xs font-bold text-white/90 tracking-wide">{q.question}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={answers[q.id] || ""}
                        onChange={(e) => handleTextChange(q.id, e.target.value)}
                        disabled={status === "done"}
                        placeholder="请输入单词答案..."
                        className="px-3 py-2 border border-white/10 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white/5 rounded-xl text-xs w-48 font-semibold text-white focus:bg-white/15 placeholder-white/20 transition-all font-mono"
                      />

                      {status === "done" && (
                        isCorrect ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" title="Correct Answer" />
                        ) : (
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-400">
                            <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                            <span className="font-mono bg-rose-500/10 px-2.5 py-1 rounded border border-rose-500/20">正确: {q.answer}</span>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {status === "test" && (
              <button
                onClick={handleSubmitAnswers}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] text-xs cursor-pointer"
              >
                交卷获取听写分数纠偏
              </button>
            )}
          </div>
        </div>

        {/* Right column: Transcript highlighters and smart dictionary tips */}
        <div className="space-y-6">
          {/* Transcript card */}
          <div className="bg-white/[0.03] backdrop-blur-md p-6 rounded-3xl border border-white/10 shadow-2xl space-y-4 text-left">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <FileText className="w-4.5 h-4.5 text-emerald-400" />
              听写原文对照 Checking Transcript
            </h3>
            
            {status === "test" ? (
              <div className="text-center py-12 text-white/40 space-y-2.5 border border-dashed border-white/10 rounded-2xl px-4">
                <p className="text-xs font-bold text-white/70">现在原声听力进行中，文本已被暂时锁定保护</p>
                <p className="text-[10px] text-white/40 leading-relaxed">完成考卷提交或放弃答题后，听力的中英对照高亮原文会在这里解锁开放。</p>
              </div>
            ) : (
              /* Highlighting transcripts column values */
              <div className="space-y-3 animate-in fade-in duration-300">
                <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/25 p-3 rounded-xl text-xs font-bold text-emerald-400">
                  <span>总答对: {correctCount} / {selectedSection.questions.length} 题</span>
                  <span className="font-mono bg-emerald-500/20 px-2 py-0.5 rounded text-[10px]">精听模式开启</span>
                </div>

                <div className="max-h-[380px] overflow-y-auto bg-white/5 p-4 border border-white/10 rounded-xl pr-1 text-xs/relaxed text-white/80 font-sans leading-relaxed select-text whitespace-pre-wrap">
                  {selectedSection.transcript}
                </div>

                {/* Simulated dictionary words collector */}
                <div className="pt-3 border-t border-white/10 space-y-2 text-left">
                  <p className="text-[10.5px] font-bold text-white/80">精听词库生僻词极速收集 (Vocabulary Broker):</p>
                  <p className="text-[10px] text-white/40">在听力原文中发现如下生词？轻松一键收录生词本：</p>
                  
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {[
                      { w: "Intensive", d: "集中的，强化的" },
                      { w: "Accommodation", d: "膳宿，居住空间" },
                      { w: "Homestay", d: "寄宿家庭" },
                      { w: "Artifacts", d: "手工艺术品，古文物" },
                      { w: "Dyes", d: "染料，色素" }
                    ].map((vocabObj, i) => (
                      <button
                        key={i}
                        onClick={() => handleImportVocabulary(vocabObj.w, vocabObj.d)}
                        className="inline-flex items-center gap-1 bg-white/5 border border-white/10 text-[10.5px] font-medium text-white/80 px-2.5 py-1 rounded-lg hover:border-emerald-500/35 hover:bg-emerald-500/10 hover:text-white transition-all shadow-sm cursor-pointer"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5 text-white/40" />
                        <span>{vocabObj.w}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
