import React, { useState, useEffect, useRef } from "react";
import { useStudy } from "../../context/StudyContext";
import { useAI } from "../../hooks/useAI";
import { writingQuestions } from "../../data/writingData";
import {
  PenSquare,
  Clock,
  Trash2,
  FileText,
  HelpCircle,
  TrendingUp,
  Award,
  BookOpen,
  Sparkles,
  ChevronRight,
  AlertTriangle,
  Lightbulb,
  CheckCircle,
  BookOpenCheck
} from "lucide-react";

export const WritingPage: React.FC = () => {
  const { addWritingRecord } = useStudy();
  const { loading, error: aiError, evaluateWriting } = useAI();

  // Writing workflow state machine: 'select' | 'write' | 'feedback'
  const [step, setStep] = useState<"select" | "write" | "feedback">("select");
  const [selectedTaskType, setSelectedTaskType] = useState<"task1" | "task2">("task2");
  const [selectedQuestion, setSelectedQuestion] = useState(
    writingQuestions.find((q) => q.taskType === "task2") || writingQuestions[0]
  );

  const [essayText, setEssayText] = useState("");
  const [wordCount, setWordCount] = useState(0);
  const [durationSec, setDurationSec] = useState(0);
  const [writingMode, setWritingMode] = useState<"practice" | "exam">("practice");

  // Feedback State
  const [evaluation, setEvaluation] = useState<any>(null);

  // Interval timer ref
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Monitor word count
  useEffect(() => {
    const trimmed = essayText.trim();
    const count = trimmed === "" ? 0 : trimmed.split(/\s+/).length;
    setWordCount(count);
  }, [essayText]);

  // Handle timer
  useEffect(() => {
    if (step === "write") {
      timerRef.current = setInterval(() => {
        setDurationSec((prev) => prev + 1);
      }, 1050);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [step]);

  const handleStartWriting = (q: typeof writingQuestions[0]) => {
    setSelectedQuestion(q);
    setEssayText("");
    setDurationSec(0);
    setStep("write");
  };

  const formatTime = (secs: number) => {
    const min = Math.floor(secs / 60);
    const sec = secs % 60;
    return `${min < 10 ? "0" : ""}${min}:${sec < 10 ? "0" : ""}${sec}`;
  };

  const getWordCountWarning = () => {
    const isTask1 = selectedQuestion.taskType === "task1";
    const limit = isTask1 ? 150 : 250;
    if (wordCount < limit) {
      return `字数未达到规定标准 (${wordCount}/${limit}词)。建议继续丰富内容。`;
    }
    return null;
  };

  const handleSubmitEssay = async () => {
    if (essayText.trim().split(/\s+/).length < 20) {
      alert("你的作文字数太少，评阅需要至少20个单词。");
      return;
    }

    try {
      const result = await evaluateWriting(
        selectedQuestion.prompt,
        essayText,
        selectedQuestion.taskType
      );

      if (result && typeof result.bandOverall === "number") {
        setEvaluation(result);
        
        // Save to our contexts and localStorage
        addWritingRecord({
          taskType: selectedQuestion.taskType,
          question: selectedQuestion.prompt,
          essay: essayText,
          wordCount,
          durationSec,
          mode: writingMode,
          bandOverall: result.bandOverall,
          bandTaskResponse: result.criteria?.taskResponse?.band || 6.0,
          bandCoherence: result.criteria?.coherenceCohesion?.band || 6.0,
          bandLexical: result.criteria?.lexicalResource?.band || 6.0,
          bandGrammar: result.criteria?.grammarRangeAccuracy?.band || 6.0,
          feedback: result,
          mistakeTags: result.mistakeTags || ["grammar"],
          provider: "gemini",
          model: "gemini-3.5-flash",
        });

        setStep("feedback");
      } else {
        alert("AI 模型评估失败，请稍后重试。");
      }
    } catch (e) {
      console.error(e);
      alert("评估过程中发生意外错误，请重试。");
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 relative z-10">
      {/* Header section with tabs switch */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0"></span>
            Writing 写作训练室
          </h2>
          <p className="text-xs text-white/40">剑桥雅思官方大/小作文真题写作，对标官方评分标准细致Marking</p>
        </div>

        {step !== "write" && (
          <div className="inline-flex bg-white/5 p-1 rounded-xl border border-white/10">
            <button
              onClick={() => {
                setSelectedTaskType("task2");
                const q = writingQuestions.find((w) => w.taskType === "task2") || writingQuestions[0];
                setSelectedQuestion(q);
              }}
              className={`text-xs font-bold px-4 py-2 rounded-lg transition-all cursor-pointer ${
                selectedTaskType === "task2"
                  ? "bg-indigo-500/15 border-l-2 border-indigo-500 text-white rounded-lg shadow-sm"
                  : "text-white/60 hover:text-white"
              }`}
            >
              Task 2 议论文大作文
            </button>
            <button
              onClick={() => {
                setSelectedTaskType("task1");
                const q = writingQuestions.find((w) => w.taskType === "task1") || writingQuestions[0];
                setSelectedQuestion(q);
              }}
              className={`text-xs font-bold px-4 py-2 rounded-lg transition-all cursor-pointer ${
                selectedTaskType === "task1"
                  ? "bg-indigo-500/15 border-l-2 border-indigo-500 text-white rounded-lg shadow-sm"
                  : "text-white/60 hover:text-white"
              }`}
            >
              Task 1 学术类图表作文
            </button>
          </div>
        )}
      </div>

      {/* STEP 1: SELECT TOPIC */}
      {step === "select" && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Topics column */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold text-white/40 uppercase tracking-widest font-mono">请挑选本次训练真题</h3>
            
            <div className="space-y-3">
              {writingQuestions
                .filter((q) => q.taskType === selectedTaskType)
                .map((q) => (
                  <button
                    key={q.id}
                    onClick={() => setSelectedQuestion(q)}
                    className={`w-full text-left p-5 rounded-2xl border transition-all cursor-pointer ${
                      selectedQuestion.id === q.id
                        ? "bg-indigo-500/10 border-indigo-500 shadow-[0_0_15px_rgba(79,70,229,0.25)]"
                        : "bg-white/[0.03] border-white/10 hover:border-white/20"
                    }`}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-indigo-400 uppercase tracking-wide bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-md font-mono">
                        {q.taskType === "task1" ? "Academic Task 1" : "General/Academic Task 2"}
                      </span>
                      <span className="text-[10px] text-white/40 font-medium">官方题库</span>
                    </div>
                    <h4 className="font-bold text-sm text-white mb-1.5">{q.title}</h4>
                    <p className="text-xs text-white/50 line-clamp-3 leading-relaxed mb-3">{q.prompt}</p>
                    <div className="flex items-center gap-2 text-[11px] text-white/40 font-medium">
                      <FileText className="w-3.5 h-3.5 text-white/30" />
                      <span>要求: {q.taskType === "task1" ? "150+" : "250+"} 单词</span>
                    </div>
                  </button>
                ))}
            </div>
          </div>

          {/* Guidelines Details Sidebar */}
          <div className="bg-white/[0.03] p-6 rounded-2xl border border-white/10 shadow-2xl space-y-5">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-400" />
              真题辅助思路建议
            </h3>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-bold text-white/80">审题要点 / Brainstorming</p>
                <ul className="text-xs text-white/50 space-y-2 leading-relaxed list-disc list-inside">
                  {selectedQuestion.suggestedPoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>

              <div className="h-px bg-white/10" />

              <div className="space-y-3">
                <p className="text-xs font-bold text-white/80">训练设置 (Practice Settings)</p>
                
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    onClick={() => setWritingMode("practice")}
                    className={`p-2.5 rounded-xl border text-center font-bold cursor-pointer transition-colors ${
                      writingMode === "practice"
                        ? "bg-indigo-500/10 border-indigo-550 text-indigo-400 shadow-[0_0_15px_rgba(79,70,229,0.2)]"
                        : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10"
                    }`}
                  >
                    草稿练习
                  </button>
                  <button
                    onClick={() => setWritingMode("exam")}
                    className={`p-2.5 rounded-xl border text-center font-bold cursor-pointer transition-colors ${
                      writingMode === "exam"
                        ? "bg-rose-500/10 border-rose-500 text-rose-450 shadow-[0_0_15px_rgba(244,63,94,0.2)]"
                        : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10"
                    }`}
                  >
                    计时闭卷模考
                  </button>
                </div>
                <p className="text-[10px] text-white/40 leading-normal">计时闭卷模式推荐在 40 分钟 (大作文) 或 20 分钟 (小作文) 内极限完成。</p>
              </div>

              <button
                onClick={() => handleStartWriting(selectedQuestion)}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-2 mt-4 shadow-[0_0_15px_rgba(79,70,229,0.3)] cursor-pointer"
              >
                进入写作室
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* STEP 2: WRITING EDITOR */}
      {step === "write" && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left panel Editor */}
          <div className="lg:col-span-2 space-y-4 flex flex-col h-full">
            <div className="bg-white/[0.03] p-6 rounded-2xl border border-white/10 shadow-2xl space-y-4">
              <div className="flex items-center justify-between text-xs pb-3 border-b border-white/5">
                <div className="flex items-center gap-2 font-mono text-white/40">
                  <Clock className="w-4 h-4 text-white/30" />
                  <span>计时时长: <span className="font-bold text-cyan-455 font-mono">{formatTime(durationSec)}</span></span>
                </div>
                <span className={`px-2.5 py-0.5 rounded-md font-bold ${
                  writingMode === "exam" 
                    ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" 
                    : "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                }`}>
                  {writingMode === "exam" ? "模拟考试中" : "练习模式中"}
                </span>
              </div>

              <div className="space-y-1.5">
                <h3 className="font-bold text-sm text-white/40 uppercase tracking-widest font-mono">写作题目</h3>
                <h4 className="font-extrabold text-sm text-white leading-snug">{selectedQuestion.title}</h4>
                <div className="text-xs text-white/60 leading-relaxed bg-[#0a0a0e] p-4 rounded-xl border border-white/5 italic">
                  {selectedQuestion.prompt}
                </div>

                {selectedQuestion.charts && (
                  <pre className="text-xs text-indigo-300 font-mono bg-[#0a0a0e] p-4 rounded-xl border border-white/5 whitespace-pre-wrap mt-2 select-text leading-relaxed">
                    {selectedQuestion.charts}
                  </pre>
                )}
              </div>
            </div>

            {/* Editor Area */}
            <div className="bg-white/[0.03] rounded-2xl border border-white/10 shadow-2xl flex flex-col flex-1 p-5 space-y-3 min-h-[300px]">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-white/40 uppercase tracking-wide">作答区域 (English Essay Editor)</span>
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full font-bold font-mono text-xs border ${
                    getWordCountWarning() 
                      ? "bg-yellow-500/5 text-yellow-405 border-yellow-500/15" 
                      : "bg-emerald-500/10 text-emerald-450 border-emerald-500/25"
                  }`}>
                    {wordCount} 词
                  </span>
                </div>
              </div>

              <textarea
                value={essayText}
                onChange={(e) => setEssayText(e.target.value)}
                placeholder="在此框输入你的英语作文，段落间请回车空一行..."
                disabled={loading}
                className="w-full flex-1 p-4 bg-white/5 focus:bg-white/[0.08] text-sm/relaxed border border-white/10 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded-xl font-sans resize-none h-[380px] text-white"
              />

              {getWordCountWarning() && (
                <div className="text-xs text-yellow-400 font-medium flex items-center gap-1.5 bg-yellow-500/5 p-3 rounded-xl border border-yellow-500/15">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-yellow-500" />
                  <span>{getWordCountWarning()}</span>
                </div>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => {
                    if (confirm("确定要放弃当前的写作纸回到首页吗？当前文本将被清空。")) {
                      setStep("select");
                    }
                  }}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                >
                  放弃作答
                </button>
                
                <button
                  onClick={handleSubmitEssay}
                  disabled={loading}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-550 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all shadow-[0_0_15px_rgba(79,70,229,0.3)] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                      正在提交 AI 智能批改中 (大概需 10~15 秒)...
                    </>
                  ) : (
                    <>
                      提交 AI 阅卷批改
                      <CheckCircle className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
              
              {aiError && (
                <p className="text-xs text-red-405 font-semibold text-center mt-2 bg-red-500/5 p-2.5 rounded-lg border border-red-500/20">
                  {aiError}
                </p>
              )}
            </div>
          </div>

          {/* Reference model answer */}
          <div className="bg-white/[0.03] p-6 rounded-2xl border border-white/10 shadow-2xl space-y-4">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <BookOpenCheck className="w-5 h-5 text-indigo-400 animate-pulse" />
              雅思高分范文参考 (Band 7.5+)
            </h3>
            <p className="text-xs text-white/40 leading-normal">
              下方为本道真题的官方推荐范文，使用了雅思核心语法嵌套：
            </p>
            <div className="h-[480px] overflow-y-auto bg-[#0a0a0e] p-4 border border-white/5 rounded-xl pr-1 text-xs/relaxed text-indigo-150/80 select-text font-serif">
              <p className="whitespace-pre-line leading-relaxed italic">{selectedQuestion.referenceEssay}</p>
            </div>
          </div>
        </section>
      )}

      {/* STEP 3: WRITING SUBMITTED FEEDBACK DISPLAY */}
      {step === "feedback" && evaluation && (
        <section className="space-y-8 animate-in fade-in duration-300">
          {/* Marking summary dashboard */}
          <div className="bg-white/[0.03] p-6 md:p-8 rounded-3xl border border-white/10 shadow-2xl grid grid-cols-1 md:grid-cols-3 gap-6 backdrop-blur-md">
            <div className="flex flex-col items-center justify-center text-center md:border-r border-white/5 py-3 block md:pr-6 shrink-0">
              <span className="text-xs font-bold text-white/40 tracking-wide font-mono uppercase">IELTS Estimated Overall Band</span>
              <p className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-tr from-indigo-400 to-cyan-300 font-mono tracking-tighter mt-4 mb-2">
                {evaluation.bandOverall.toFixed(1)}
              </p>
              <span className="inline-flex items-center gap-1.5 bg-indigo-500/10 text-indigo-455 border border-indigo-500/20 px-3 py-1 text-xs font-bold rounded-full">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                AI Expert Marker
              </span>
            </div>

            {/* Criteria grid scores */}
            <div className="md:col-span-2 grid grid-cols-2 gap-4">
              <div className="bg-white/5 p-3.5 rounded-xl border border-white/10">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-medium text-white/60">Task Response</span>
                  <span className="text-sm font-black font-mono text-cyan-405">Band {evaluation.criteria?.taskResponse?.band?.toFixed(1) || "-"}</span>
                </div>
                <p className="text-[11px] text-white/40 line-clamp-2 leading-relaxed">{evaluation.criteria?.taskResponse?.feedback}</p>
              </div>

              <div className="bg-white/5 p-3.5 rounded-xl border border-white/10">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-medium text-white/60">Coherence & Cohesion</span>
                  <span className="text-sm font-black font-mono text-cyan-405">Band {evaluation.criteria?.coherenceCohesion?.band?.toFixed(1) || "-"}</span>
                </div>
                <p className="text-[11px] text-white/40 line-clamp-2 leading-relaxed">{evaluation.criteria?.coherenceCohesion?.feedback}</p>
              </div>

              <div className="bg-white/5 p-3.5 rounded-xl border border-white/10">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-medium text-white/60">Lexical Resource</span>
                  <span className="text-sm font-black font-mono text-cyan-405">Band {evaluation.criteria?.lexicalResource?.band?.toFixed(1) || "-"}</span>
                </div>
                <p className="text-[11px] text-white/40 line-clamp-2 leading-relaxed">{evaluation.criteria?.lexicalResource?.feedback}</p>
              </div>

              <div className="bg-white/5 p-3.5 rounded-xl border border-white/10">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-medium text-white/60">Grammar Accuracy</span>
                  <span className="text-sm font-black font-mono text-cyan-405">Band {evaluation.criteria?.grammarRangeAccuracy?.band?.toFixed(1) || "-"}</span>
                </div>
                <p className="text-[11px] text-white/40 line-clamp-2 leading-relaxed">{evaluation.criteria?.grammarRangeAccuracy?.feedback}</p>
              </div>
            </div>
          </div>

          {/* Details breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Feedback Content column */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white/[0.03] border border-white/10 p-6 rounded-2xl shadow-2xl space-y-4">
                <h3 className="font-bold text-sm text-white uppercase font-mono tracking-wider">阅卷专家评语 / General Assessment</h3>
                <p className="text-xs/relaxed text-white/70 select-text whitespace-pre-wrap">{evaluation.summary}</p>

                <div className="pt-4 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      作文闪光点 (Strengths)
                    </p>
                    <ul className="text-xs text-white/50 list-disc list-inside space-y-1.5 leading-relaxed">
                      {evaluation.strengths?.map((str: string, i: number) => (
                        <li key={i}>{str}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-rose-500" />
                      当前薄弱项 (Priority Fixes)
                    </p>
                    <ul className="text-xs text-white/55 list-disc list-inside space-y-1.5 leading-relaxed">
                      {evaluation.priorityFixes?.map((fix: string, i: number) => (
                        <li key={i}>{fix}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Exact corrections board */}
              <div className="bg-white/[0.03] p-6 rounded-2xl border border-white/10 shadow-2xl space-y-4">
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <Sparkles className="w-4.5 h-4.5 text-indigo-400" />
                  精细修改建议 (Sentence Correcting Board)
                </h3>
                <p className="text-xs text-white/40">
                  AI 抽取了句子中语法不妥或用词普通的片段，并提供了更契合高分范文标准的替换句子：
                </p>

                <div className="space-y-4 pt-2">
                  {evaluation.sentenceCorrections?.length > 0 ? (
                    evaluation.sentenceCorrections.map((corr: any, i: number) => (
                      <div key={i} className="border border-white/10 rounded-2xl overflow-hidden shadow-sm">
                        <div className="bg-white/5 px-4 py-2 border-b border-white/5 flex items-center justify-between">
                          <span className="text-[10px] font-bold text-white/40 font-mono">建议修改 #{i + 1}</span>
                        </div>
                        
                        <div className="p-4 space-y-3 text-xs">
                          <div className="space-y-1">
                            <span className="text-[10px] uppercase font-bold text-red-400 font-mono">你写的原句:</span>
                            <p className="bg-[#f43f5e]/5 text-red-300 p-2.5 rounded-lg border border-[#f43f5e]/10 italic select-text">
                              "{corr.original}"
                            </p>
                          </div>

                          <div className="space-y-1">
                            <span className="text-[10px] uppercase font-bold text-emerald-400 font-mono">AI 升级推荐:</span>
                            <p className="bg-[#10b981]/5 text-emerald-300 p-2.5 rounded-lg border border-[#10b981]/10 italic select-text font-semibold">
                              "{corr.revised}"
                            </p>
                          </div>

                          <div className="pt-2 border-t border-white/5 leading-relaxed text-white/50 select-text">
                            <strong className="text-white/80">批改理由 (Chinese in bracket):</strong> {corr.reason}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-white/30 italic">
                      没有提取到典型的修改位置，你的表达水平很好！
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right side operations */}
            <div className="space-y-6">
              <div className="bg-white/[0.03] p-6 rounded-2xl border border-white/10 shadow-2xl space-y-4">
                <h3 className="font-bold text-sm text-white">本次练习归档 / Operations</h3>
                
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between items-center py-2 border-b border-white/5 font-mono text-white/40">
                    <span>作答日期:</span>
                    <span className="font-bold text-cyan-400">{new Date().toLocaleDateString("zh-CN")}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-white/5 font-mono text-white/40">
                    <span>考题代号:</span>
                    <span className="font-bold text-white">{selectedQuestion.id}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-white/5 font-mono text-white/40">
                    <span>答题字数:</span>
                    <span className="font-bold text-white">{wordCount} 词</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-white/5 font-mono text-white/40">
                    <span>答题用时:</span>
                    <span className="font-bold text-white">{formatTime(durationSec)}</span>
                  </div>
                </div>

                <div className="pt-4 space-y-2">
                  <button
                    onClick={() => {
                      setStep("select");
                      setEssayText("");
                    }}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs transition-colors text-center cursor-pointer shadow-[0_0_15px_rgba(79,70,229,0.2)]"
                  >
                    开始下一篇练习题
                  </button>
                  <button
                    onClick={() => setStep("write")}
                    className="w-full bg-white/5 hover:bg-white/10 text-white/80 border border-white/10 font-bold py-2.5 rounded-xl text-xs transition-all text-center cursor-pointer"
                  >
                    微调或重写修改本篇
                  </button>
                </div>
              </div>

              {/* Your draft original */}
              <div className="bg-white/[0.03] p-6 rounded-2xl border border-white/10 shadow-2xl space-y-3">
                <h4 className="font-bold text-xs text-white/40 font-mono uppercase tracking-wider">你的原文提报备份</h4>
                <div className="bg-[#0a0a0e] p-4 border border-white/5 rounded-xl max-h-52 overflow-y-auto font-sans text-xs/relaxed text-white/50 whitespace-pre-wrap italic select-text pr-1">
                  {essayText}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
