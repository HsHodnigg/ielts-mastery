import React, { useState, useEffect, useRef } from "react";
import { useStudy } from "../../context/StudyContext";
import { readingPassages } from "../../data/readingData";
import {
  BookOpen,
  Clock,
  Sparkles,
  Award,
  BookOpenCheck,
  CheckCircle2,
  XCircle,
  HelpCircle,
  TrendingUp,
  AlertCircle,
  Tag,
  Search,
  Filter
} from "lucide-react";

export const ReadingPage: React.FC = () => {
  const { addReadingRecord, addVocabWord } = useStudy();

  const [selectedPassage, setSelectedPassage] = useState(readingPassages[0]);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  // Status: 'test' | 'done'
  const [status, setStatus] = useState<"test" | "done">("test");
  const [durationSec, setDurationSec] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  // Active highlighted paragraph in the reader panel to assist locating
  const [activeHighlightParagraph, setActiveHighlightParagraph] = useState<number | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Start continuous duration timer on launch
    if (status === "test") {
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
  }, [status]);

  const handleSelectPassage = (pass: typeof readingPassages[0]) => {
    setSelectedPassage(pass);
    setAnswers({});
    setStatus("test");
    setDurationSec(0);
    setActiveHighlightParagraph(null);
  };

  const handleAnswerInput = (qId: number, value: string) => {
    setAnswers({ ...answers, [qId]: value });
  };

  const handleSubmitReading = () => {
    let matches = 0;
    selectedPassage.questions.forEach((q) => {
      const userAns = (answers[q.id] || "").trim().toLowerCase();
      const actualAns = q.answer.trim().toLowerCase();
      if (userAns === actualAns) {
        matches += 1;
      }
    });

    setCorrectCount(matches);
    setStatus("done");

    addReadingRecord({
      passageId: selectedPassage.id,
      passageTitle: selectedPassage.title,
      passageSource: selectedPassage.source,
      mode: "practice",
      durationSec,
      correctCount: matches,
      totalCount: selectedPassage.questions.length,
      answers,
      mistakeTags: ["reading_comprehension"],
    });
  };

  const formatSecs = (secs: number) => {
    const min = Math.floor(secs / 60);
    const sec = secs % 60;
    return `${min}:${sec < 10 ? "0" : ""}${sec}`;
  };

  const collectVocabularyWord = (word: string, meaning: string) => {
    addVocabWord(word, meaning, [], [], "Reading Passage: " + selectedPassage.title);
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 relative z-10">
      {/* Header sections */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-orange-400 animate-pulse" />
            Reading 阅读训练室
          </h2>
          <p className="text-xs text-white/40">雅思真题阅读左右分栏沉浸训练模式，提供即时定位与详细错题解析</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {readingPassages.map((pass) => (
            <button
              key={pass.id}
              onClick={() => handleSelectPassage(pass)}
              className={`text-xs px-3 py-1.5 rounded-xl border transition-all font-semibold cursor-pointer ${
                selectedPassage.id === pass.id
                  ? "bg-orange-500/15 border border-orange-500/30 text-orange-400 shadow-[0_0_15px_rgba(249,115,22,0.15)]"
                  : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white"
              }`}
            >
              Passage {pass.passageNumber}: {pass.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main double column splits area */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Passage Article Text with paragraph labels */}
        <div className="bg-white/[0.03] backdrop-blur-md rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col h-[580px]">
          <div className="bg-white/5 px-5 py-3 border-b border-white/10 flex justify-between items-center shrink-0">
            <span className="text-[10px] uppercase font-mono tracking-wider text-white/40 font-bold">IELTS Reader Panel</span>
            <span className="text-xs bg-orange-500/15 text-orange-400 border border-orange-500/20 font-bold px-2.5 py-0.5 rounded font-mono">
              {selectedPassage.source}
            </span>
          </div>

          <div className="flex-1 p-6 overflow-y-auto select-text font-serif text-sm/relaxed text-white/80 space-y-5 pr-4">
            <h1 className="text-base font-black text-white tracking-tight text-center pb-3 border-b border-white/10 italic">{selectedPassage.title}</h1>
            
            {selectedPassage.passage.split("\n\n").map((para, idx) => {
              const pNum = idx + 1;
              const isLocating = activeHighlightParagraph === pNum;
              return (
                <p
                  key={idx}
                  className={`p-3.5 rounded-2xl transition-all leading-relaxed outline-none ${
                    isLocating
                      ? "bg-amber-500/15 border border-amber-500/30 ring-4 ring-amber-500/5 text-amber-300 font-medium"
                      : "hover:bg-white/5 border border-transparent text-white/70"
                  }`}
                >
                  {para}
                </p>
              );
            })}
          </div>
        </div>

        {/* Right Column: Question answering list */}
        <div className="bg-white/[0.03] backdrop-blur-md rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col h-[580px]">
          <div className="bg-white/5 px-5 py-3 border-b border-white/10 flex justify-between items-center shrink-0">
            <span className="text-[10px] uppercase font-mono tracking-wider text-white/40 font-bold">Answer Sheet</span>
            <div className="flex items-center gap-1.5 text-xs text-white/40 font-mono">
              <Clock className="w-4 h-4 text-white/45" />
              <span>倒计时消耗: <span className="font-bold text-white">{formatSecs(durationSec)}</span></span>
            </div>
          </div>

          {/* Answering scroll field */}
          <div className="flex-1 p-6 overflow-y-auto space-y-6 pr-4">
            {selectedPassage.questions.map((q, idx) => {
              const isCorrect = (answers[q.id] || "").trim().toLowerCase() === q.answer.trim().toLowerCase();
              return (
                <div
                  key={q.id}
                  className={`p-5 rounded-2xl border transition-all text-left ${
                    status === "done"
                      ? isCorrect
                        ? "bg-green-500/5 border-green-500/25"
                        : "bg-rose-500/5 border-rose-500/25"
                      : "bg-white/5 hover:bg-white/[0.08] border-white/10"
                  }`}
                >
                  <div className="flex items-center justify-between mb-3 text-xs">
                    <span className="text-[10.5px] bg-white/15 text-white/90 font-bold px-2 py-0.5 rounded font-mono">Question {idx + 1}</span>
                    <span className="text-[10px] text-white/40 font-bold uppercase font-mono">
                      {q.type === "tfng" ? "TRUE / FALSE / NOT GIVEN" : q.type === "fill_blank" ? "CLOZE TEXT BLANK" : "MULTIPLE CHOICE"}
                    </span>
                  </div>

                  {q.type === "tfng" ? (
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-white/90 leading-normal mb-2 italic">“{q.statement}”</p>
                      
                      <div className="grid grid-cols-3 gap-2">
                        {["TRUE", "FALSE", "NOT GIVEN"].map((val) => (
                          <button
                            key={val}
                            disabled={status === "done"}
                            onClick={() => handleAnswerInput(q.id, val)}
                            className={`p-2 rounded-xl text-center text-xs font-bold border transition-colors cursor-pointer ${
                              (answers[q.id] || "") === val
                                ? "bg-amber-500/20 border-amber-500 text-amber-300 font-bold"
                                : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white"
                            }`}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : q.type === "fill_blank" ? (
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-white/90 leading-normal">{q.question}</p>
                      <input
                        type="text"
                        disabled={status === "done"}
                        value={answers[q.id] || ""}
                        onChange={(e) => handleAnswerInput(q.id, e.target.value)}
                        placeholder="请输入填空的对应单词..."
                        className="w-full px-4 py-2.5 bg-white/5 border border-white/10 text-white focus:bg-white/15 focus:outline-none rounded-xl text-xs font-semibold placeholder-white/20 transition-all font-mono"
                      />
                    </div>
                  ) : (
                    /* Multiple choices options */
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-white/90 leading-normal mb-2">{q.question}</p>
                      <div className="space-y-1.5 text-xs">
                        {q.options?.map((opt) => {
                          const optKey = opt.trim().substring(0, 1); // parses A, B, C, D
                          return (
                            <button
                              key={opt}
                              disabled={status === "done"}
                              onClick={() => handleAnswerInput(q.id, optKey)}
                              className={`w-full text-left p-2.5 px-3 border rounded-xl transition-colors cursor-pointer ${
                                (answers[q.id] || "") === optKey
                                  ? "bg-amber-500/20 border-amber-500 text-amber-350 font-semibold"
                                  : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Corrections details indicators on done */}
                  {status === "done" && (
                    <div className="mt-4 pt-4 border-t border-white/10 space-y-2.5 text-xs animate-in slide-in-from-bottom-2 duration-200">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-bold">
                          {isCorrect ? (
                            <>
                              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-450 text-emerald-400 shrink-0" />
                              <span className="text-emerald-450 text-emerald-400">回答正确 !</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4.5 h-4.5 text-rose-450 text-rose-400 shrink-0" />
                              <span className="text-rose-400">回答错误</span>
                            </>
                          )}
                        </span>

                        <span className="font-mono text-[10px] text-white/40">
                          核心解析点: 段落 #{q.paragraphRef}
                        </span>
                      </div>

                      <div className="bg-white/5 p-3.5 rounded-xl border border-white/10 text-[11px] text-white/70 leading-relaxed select-text font-serif">
                        <span className="font-bold text-white/90 block mb-1">答案解析 (Explanation):</span>
                        {q.explanation} (正确标准答案是: <strong className="text-amber-400 uppercase underline text-xs font-mono">{q.answer}</strong>)
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => setActiveHighlightParagraph(q.paragraphRef)}
                          className="px-3.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/25 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                        >
                          在文章中准确定位 Q{idx + 1}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Form interactions submit bottom bar */}
          <div className="p-4 border-t border-white/10 shrink-0 bg-white/5">
            {status === "test" ? (
              <button
                onClick={handleSubmitReading}
                className="w-full bg-orange-660 bg-orange-600 hover:bg-orange-500 text-white font-black py-3 rounded-xl text-xs transition-colors shadow-sm cursor-pointer"
              >
                交卷获取阅读分数批改
              </button>
            ) : (
              <div className="flex items-center justify-between text-xs">
                <div className="text-white/60 font-semibold flex items-center gap-2 text-left">
                  <Award className="w-5 h-5 text-orange-400" />
                  <span>最终大考成绩: <span className="font-bold text-white font-mono text-sm">{correctCount}</span> / {selectedPassage.questions.length} 正确</span>
                </div>

                {/* Import Vocabulary broker widget */}
                <div className="flex gap-1.5">
                  <button
                    onClick={() => collectVocabularyWord("Mesopotamia", "美索不达米亚（两河流域古文明）")}
                    className="px-2.5 py-1 bg-white/5 border border-white/10 hover:border-orange-500/40 hover:bg-orange-500/10 rounded-lg text-[10px] font-bold text-white/80 shadow-sm cursor-pointer"
                  >
                    单词「Mesopotamia」收录
                  </button>
                  <button
                    onClick={() => {
                      setSelectedPassage(selectedPassage);
                      setAnswers({});
                      setStatus("test");
                      setDurationSec(0);
                      setActiveHighlightParagraph(null);
                    }}
                    className="p-1 px-3 bg-white/5 border border-white/10 rounded-lg font-bold text-white/70 hover:bg-white/10 hover:text-white text-[10px] cursor-pointer"
                  >
                    重新演练本篇
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
