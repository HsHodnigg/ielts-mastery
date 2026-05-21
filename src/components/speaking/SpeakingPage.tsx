import React, { useState } from "react";
import { useStudy } from "../../context/StudyContext";
import { useVoiceChat, SessionState, ChatMessage } from "../../hooks/useVoiceChat";
import {
  speakingPart1Topics,
  speakingCueCards,
  speakingPart3Questions
} from "../../data/speakingData";
import {
  Mic,
  Clock,
  Volume2,
  Sparkles,
  Award,
  BookOpen,
  Send,
  HelpCircle,
  AlertCircle,
  RotateCcw,
  Plus,
  Compass,
  ArrowRight,
  Shield,
  MessageSquareOff,
  UserCheck
} from "lucide-react";

export const SpeakingPage: React.FC = () => {
  const { addSpeakingRecord } = useStudy();

  const [mode, setMode] = useState<"exam" | "free">("exam");
  const [selectedTopic, setSelectedTopic] = useState(speakingPart1Topics[0].topic);
  const [cueInstructions, setCueInstructions] = useState(
    speakingCueCards[0].cueCardText + ". Include: " + speakingCueCards[0].subQuestions.join(", ")
  );

  const [activeTab, setActiveTab] = useState<"choose" | "active" | "report">("choose");

  // Hook instance
  const chat = useVoiceChat(mode, selectedTopic, cueInstructions);
  const [reportData, setReportData] = useState<any>(null);
  const [assessing, setAssessing] = useState(false);

  // Manual fallback input box
  const [textDraft, setTextDraft] = useState("");

  const handleStartPractice = () => {
    setActiveTab("active");
    chat.startSession();
  };

  const handleFinishAndEvaluate = async () => {
    setAssessing(true);
    try {
      const evaluation = await chat.finishSessionAndAssess();
      setReportData(evaluation);
      
      // Save speaking attempt to statistics and local storage
      addSpeakingRecord({
        part: mode === "exam" ? "full" : "part1",
        mode,
        topic: selectedTopic,
        transcript: chat.messages.map((m) => `${m.role === "user" ? "Candidate" : "Examiner"}: ${m.content}`).join("\n"),
        durationSec: 150, // standard mock session time
        feedback: evaluation,
        bandEstimate: evaluation.bandEstimate,
        mistakeTags: evaluation.mistakeTags || ["fluency"],
        provider: "gemini",
        model: "gemini-3.1-flash-live-preview",
      });

      setActiveTab("report");
    } catch (err) {
      alert("AI Mark failed: " + err);
    } finally {
      setAssessing(false);
    }
  };

  const handleManualTextSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textDraft.trim()) return;
    chat.sendUserResponse(textDraft.trim());
    setTextDraft("");
  };

  const mapSessionStateText = (state: SessionState) => {
    switch (state) {
      case "idle": return "就绪，准备开启会话";
      case "checkingDevice": return "正在检测你的麦克风音频设备...";
      case "connecting": return "正在建立 AI 与考官会话...";
      case "part1": return "Part 1 - 基础日常对话";
      case "cuePrep": return "Part 2 - 独白卡片思维准备中 (60s)";
      case "part2Speaking": return "Part 2 - 主题即兴口头陈述 (1-2min)";
      case "part3": return "Part 3 - 深度思维交叉追问";
      case "freeChat": return "口语私教自由演练模式";
      case "assessing": return "AI 雅思考官阅卷标记中...";
      case "fallbackText": return "文字键盘输入打字练习模式 (已降级)";
      case "error": return "连接断开或设备异常";
      default: return "口语演练中";
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 relative z-10 text-left">
      {/* Header sections */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Mic className="w-5 h-5 text-indigo-400 animate-pulse" />
            Speaking 口语陪练室
          </h2>
          <p className="text-xs text-white/40">集成智能 Web Speech 交互引擎及雅思考官考卷评分机制，全方位磨砺口才表达</p>
        </div>

        {activeTab === "choose" && (
          <div className="inline-flex bg-white/5 p-1 rounded-xl border border-white/10 text-xs">
            <button
              onClick={() => {
                setMode("exam");
                setSelectedTopic(speakingPart1Topics[0].topic);
              }}
              className={`text-xs font-bold px-4 py-2 rounded-lg transition-all cursor-pointer ${
                mode === "exam"
                  ? "bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 shadow-[0_0_15px_rgba(79,70,229,0.15)]"
                  : "text-white/60 hover:text-white"
              }`}
            >
              模拟大考 (Part 1-3 模考)
            </button>
            <button
              onClick={() => {
                setMode("free");
                setSelectedTopic("Hobbies");
              }}
              className={`text-xs font-bold px-4 py-2 rounded-lg transition-all cursor-pointer ${
                mode === "free"
                  ? "bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 shadow-[0_0_15px_rgba(79,70,229,0.15)]"
                  : "text-white/60 hover:text-white"
              }`}
            >
              口语私教 (自由话题纠错)
            </button>
          </div>
        )}
      </div>

      {/* VIEW 1: SELECT TOPICS & CONFIGS */}
      {activeTab === "choose" && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
          {/* Left selectors columns */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold text-white/40 uppercase tracking-widest font-mono">请挑选你想要演练的主题话题</h3>

            {mode === "exam" ? (
              <div className="space-y-4">
                {/* Part 1 selector */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-white/40">Part 1 基础问答考题库</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {speakingPart1Topics.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          setSelectedTopic(item.topic);
                          // select a cue card linked implicitly of topics
                          const matchingCard = speakingCueCards[0];
                          setCueInstructions(matchingCard.cueCardText + ". Include: " + matchingCard.subQuestions.join(", "));
                        }}
                        className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                          selectedTopic === item.topic
                            ? "bg-indigo-500/10 border-indigo-500 ring-1 ring-indigo-500 shadow-[0_0_20px_rgba(79,70,229,0.2)]"
                            : "bg-white/[0.03] border-white/10 hover:border-white/20 hover:bg-white/[0.05]"
                        }`}
                      >
                        <span className="text-[10px] text-indigo-450 text-indigo-400 font-bold bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded font-mono">
                          {item.category}
                        </span>
                        <h4 className="font-bold text-sm text-white mt-2">{item.topic}</h4>
                        <p className="text-[11px] text-white/50 mt-1 line-clamp-1">{item.questions[0]}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Part 2 / 3 Selector linking */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-white/40">Corresponding Part 2/3 Cue Card (串题卡片配对)</p>
                  <div className="grid grid-cols-1 gap-2">
                    {speakingCueCards.map((card) => {
                      const isActive = cueInstructions.includes(card.topic);
                      return (
                        <button
                          key={card.id}
                          onClick={() => {
                            setSelectedTopic(card.topic);
                            setCueInstructions(card.cueCardText + ". Include: " + card.subQuestions.join(", "));
                          }}
                          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                            isActive
                              ? "bg-indigo-500/10 border-indigo-500 ring-1 ring-indigo-500 shadow-[0_0_20px_rgba(79,70,229,0.2)]"
                              : "bg-white/[0.03] border-white/10 hover:border-white/20 hover:bg-white/[0.05]"
                          }`}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-extrabold text-white">{card.topic} - Cue Card</span>
                            <span className="text-[10px] text-white/40 font-bold uppercase font-mono">Part 2 重点串题</span>
                          </div>
                          <p className="text-xs text-white/50 italic leading-snug">"{card.cueCardText}"</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              /* Free coach mode topics selector */
              <div className="space-y-3">
                <p className="text-xs font-bold text-white/40">挑选口语私教交际练习情景</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { topic: "Daily Hobbies & Sports", desc: "和教练讨论你的兴趣爱好，他会实时帮你修正更高级地道的中阶词汇" },
                    { topic: "Traveling Adventures", desc: "讨论你的旅行奇闻与世界文化差异，进行无死角英语情景交际" },
                    { topic: "Job Interview Mock", desc: "准备雅思之后的研究生网上面试或工作面试技巧口头简报" },
                    { topic: "Technology & Future AI", desc: "畅聊硅谷热潮、人工智能时代对年轻学子择业的多维度影响" }
                  ].map((item, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setSelectedTopic(item.topic);
                        setCueInstructions("");
                      }}
                      className={`p-5 rounded-2xl border text-left transition-all cursor-pointer ${
                        selectedTopic === item.topic
                          ? "bg-indigo-500/10 border-indigo-500 ring-1 ring-indigo-500 shadow-[0_0_20px_rgba(79,70,229,0.2)]"
                          : "bg-white/[0.03] border-white/10 hover:border-white/20 hover:bg-white/[0.05]"
                      }`}
                    >
                      <h4 className="font-bold text-sm text-white">{item.topic}</h4>
                      <p className="text-xs text-white/50 mt-1.5 leading-relaxed">{item.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right rules pane */}
          <div className="bg-white/[0.03] p-6 rounded-2xl border border-white/10 shadow-2xl backdrop-blur-md space-y-6">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-indigo-400" />
              模考评分原则说明
            </h3>

            <div className="space-y-4 text-xs font-medium text-white/60 leading-relaxed">
              <div className="space-y-1">
                <p className="text-xs font-bold text-white/90">1. 流利性与连贯性 (Fluency)</p>
                <p>考察能否在不出现大量迟疑、无病呻吟等卡顿的前提下，说出长英文句子。</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-white/90">2. 词汇多样性 (Lexical)</p>
                <p>考察能否合适使用如 idioms 或 collocation 等高级地道成语与替换副词。</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-white/90">3. 语法多样性 (Grammar Accuracy)</p>
                <p>考察定语从句、虚拟语气等中高级写作语法的听觉口头输出正确率。</p>
              </div>

              <div className="h-px bg-white/5" />

              <button
                onClick={handleStartPractice}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold py-3 rounded-xl transition-colors shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:shadow-[0_0_20px_rgba(79,70,229,0.4)] flex items-center justify-center gap-2 cursor-pointer"
              >
                启动 AI 语音考官
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* VIEW 2: ACTIVE ROLE PLAY INTERACTIVITIES */}
      {activeTab === "active" && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in zoom-in-95 duration-300">
          {/* Chat main field columns */}
          <div className="lg:col-span-2 bg-white/[0.03] backdrop-blur-md rounded-3xl border border-white/10 shadow-2xl flex flex-col h-[580px] overflow-hidden">
            {/* Stage status indicator bar */}
            <div className="bg-white/5 px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-mono tracking-widest text-white/40 font-bold">IELTS Core Engine</span>
                <h4 className="text-xs font-extrabold text-indigo-400 mt-0.5">{mapSessionStateText(chat.sessionState)}</h4>
              </div>

              {/* Prep timers indicator for Part 2 */}
              {(chat.sessionState === "cuePrep" || chat.sessionState === "part2Speaking") && (
                <div className="bg-rose-500/10 text-rose-400 font-mono px-3 py-1 rounded-full border border-rose-500/20 text-xs font-bold flex items-center gap-1.5 animate-pulse">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {chat.sessionState === "cuePrep" ? `准备倒计时: ${chat.prepTimeLeft}s` : `开讲限时: ${chat.speakingTimeLeft}s`}
                  </span>
                </div>
              )}
            </div>

            {/* Microphone access troubleshooting alert */}
            {chat.micError && (
              <div className="bg-amber-500/10 border-b border-amber-500/20 p-4 shrink-0 text-xs text-amber-300 flex gap-3 animate-in fade-in duration-200">
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1 bg-transparent text-left">
                  <h5 className="font-extrabold text-amber-300 text-sm">麦克风开启受阻 (Microphone Access Blocked)</h5>
                  <p className="text-amber-200/80 font-medium">
                    浏览器异常原因: <code className="font-mono bg-amber-950/40 border border-amber-500/20 rounded px-1.5 py-0.5 text-[11px] text-amber-400 font-bold">{chat.micError}</code>
                  </p>
                  <p className="text-white/60 pr-4 pt-1 leading-relaxed">
                    本口语房运行在安全沙箱的内嵌框架 (iframe) 内，出于隐私安全机制，部分浏览器和客户端会默认阻断内联录音设备的使用。
                  </p>
                  <p className="text-amber-300 font-bold mt-2">💡 仅需两步轻松解决：</p>
                  <ul className="list-decimal pl-4 space-y-1.5 text-white/70 font-medium pt-1 leading-relaxed">
                    <li>
                      <strong>推荐：</strong>点击右上方预览窗口最右侧的{" "}
                      <span className="inline-flex items-center bg-indigo-500/10 border border-indigo-500/20 px-1.5 py-0.5 rounded text-[10px] text-indigo-400 font-bold font-mono">
                        在新窗口打开 (Open in new tab)
                      </span>{" "}
                      按钮，退出 iframe 沙盒环境在独立标签页中开启全屏大窗口即可弹出录音权限授权提示。
                    </li>
                    <li>
                      或者点击浏览器网页顶部地址栏左侧的 <strong>“锁形图标” (🔒 Security Settings)</strong>，将其中的 <strong>“麦克风权限/Microphone”</strong> 切换为 <strong>“允许/Allow”</strong>，然后刷新页面重试。
                    </li>
                    <li>
                      <strong>备选方案：</strong>如设备无麦克风，你可以直接在下方点击 <strong>“切换到键盘打字模式”</strong> 畅快答题，AI 评分引擎也会全面为你修正和批改书面作文式口语！
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {/* Conversation list of messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-black/10">
              {chat.messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center h-full text-white/40 space-y-3">
                  <div className="animate-spin rounded-full h-8 w-8 border-4 border-indigo-500 border-t-transparent" />
                  <p className="text-xs font-bold">正在安全加载 AI 雅思考官，请准备好畅通的耳机和麦克风...</p>
                </div>
              ) : (
                chat.messages.map((m, i) => (
                  <div
                    key={i}
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} animate-in slide-in-from-bottom-2 duration-200`}
                  >
                    <div className={`max-w-[80%] rounded-2xl p-4 text-xs/relaxed text-left ${
                      m.role === "user"
                        ? "bg-indigo-600 text-white font-medium shadow-md"
                        : "bg-white/5 text-white/90 border border-white/10 shadow-lg select-text"
                    }`}>
                      <p className="font-semibold uppercase tracking-wider text-[9px] mb-1 opacity-50 font-mono">
                        {m.role === "user" ? "Candidate (你)" : "IELTS AI Examiner (考官)"}
                      </p>
                      <p className="whitespace-pre-line">{m.content}</p>
                    </div>
                  </div>
                ))
              )}

              {/* Real-time speech ongoing recognition buffer display */}
              {chat.isSpeechActive && chat.liveTranscript && (
                <div className="flex justify-end pr-4">
                  <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-3 max-w-[70%] italic text-xs text-indigo-300 text-left animate-in fade-in">
                    <p className="text-[9px] font-bold text-indigo-400 mb-0.5 font-mono uppercase">正在语音拾取识别 (Speech Recognition):</p>
                    <p className="not-italic text-white">{chat.liveTranscript}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom interactors controls bars */}
            <div className="p-4 border-t border-white/10 bg-white/5">
              {chat.sessionState === "fallbackText" ? (
                /* Fallback text keyboard controls mode */
                <form onSubmit={handleManualTextSend} className="flex gap-2">
                  <input
                    type="text"
                    value={textDraft}
                    onChange={(e) => setTextDraft(e.target.value)}
                    placeholder="输入想要回答的英文表达段落..."
                    className="flex-1 px-4 py-2 border border-white/10 bg-white/10 text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white/15 rounded-xl text-xs placeholder-white/20 transition-all font-mono"
                  />
                  <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white p-2 px-4 rounded-xl font-bold flex items-center justify-center gap-1.5 text-xs cursor-pointer transition-colors">
                    发送
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              ) : (
                /* Standard dynamic speech control triggers */
                <div className="flex flex-col items-center space-y-4">
                  {/* Wave graphics indicators */}
                  {chat.isSpeechActive && (
                    <div className="flex items-center gap-1">
                      <span className="w-1.5 h-5 bg-indigo-500 rounded-full animate-pulse" />
                      <span className="w-1.5 h-3.5 bg-indigo-400 rounded-full animate-bounce" />
                      <span className="w-1.5 h-6 bg-indigo-600 rounded-full animate-pulse" />
                      <span className="w-1.5 h-4 bg-indigo-500 rounded-full animate-bounce" />
                    </div>
                  )}

                  <div className="flex items-center gap-4">
                    <button
                      onMouseDown={chat.startListening}
                      onMouseUp={chat.stopListeningAndSend}
                      className={`h-16 w-16 rounded-full border flex items-center justify-center cursor-pointer transition-all ${
                        chat.isSpeechActive
                          ? "bg-red-500 border-red-600 text-white ring-4 ring-red-550 scale-105"
                          : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl hover:scale-105"
                      }`}
                      title="鼠标长按说话，松开后自动进行 AI 听写回复"
                    >
                      <Mic className="w-7 h-7 text-white" />
                    </button>
                    
                    <button
                      onClick={chat.stopListeningAndSend}
                      disabled={!chat.isSpeechActive}
                      className="text-xs bg-white/5 text-indigo-300 px-3.5 py-1.5 border border-white/10 rounded-xl font-bold hover:bg-white/10 disabled:opacity-50 cursor-pointer"
                    >
                      说完了 (提交回复)
                    </button>
                  </div>
                  <p className="text-[10px] text-white/40 font-medium">长按上方的 🎙️ 麦克风图标开讲，松手自动发送。若浏览器识别阻断，请在下方点击切换键盘模式：</p>
                </div>
              )}

              {/* Utility shortcuts row */}
              <div className="pt-3 mt-3 border-t border-white/5 flex items-center justify-between text-xs text-white/40">
                <button
                  type="button"
                  onClick={() => chat.setSessionState("fallbackText")}
                  className="text-[11px] font-bold text-white/50 hover:text-indigo-400 flex items-center gap-1.5 cursor-pointer"
                >
                  <MessageSquareOff className="w-3.5 h-3.5 text-indigo-400" />
                  切换到打字键盘输入模式
                </button>

                <button
                  onClick={handleFinishAndEvaluate}
                  disabled={assessing || chat.messages.length < 2}
                  className="text-xs font-black text-rose-400 hover:text-rose-350 border border-rose-500/20 hover:bg-rose-500/10 px-3.5 py-1.5 rounded-xl flex items-center gap-1 disabled:opacity-50 cursor-pointer transition-colors"
                >
                  {assessing ? "正在进行 AI 阅评 mark..." : "交卷并获取口语评估报告"}
                </button>
              </div>
            </div>
          </div>

          {/* Right topic guidelines cue card panels representation */}
          <div className="bg-white/[0.03] p-6 rounded-3xl border border-white/10 shadow-2xl backdrop-blur-md space-y-4">
            <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
              <Compass className="w-5 h-5 text-indigo-400" />
              当前阶段答题任务卡
            </h3>
            
            <div className="bg-white/5 p-4 border border-white/10 rounded-2xl text-xs space-y-4 leading-relaxed text-white/70">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest font-mono">练习主题 Topic</p>
                <p className="font-bold text-sm text-white leading-normal">{selectedTopic}</p>
              </div>

              {cueInstructions && (
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest font-mono">Part 2 Cue Card Requirements</p>
                  <p className="italic bg-white/5 p-3 border border-white/10 rounded-xl mt-1 text-xs text-white/80 leading-relaxed font-serif">
                    {cueInstructions}
                  </p>
                </div>
              )}
              
              <div className="h-px bg-white/5 my-2" />

              <div className="space-y-2">
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-wide">考官评点攻略</p>
                <p className="text-[11px] text-white/50 leading-relaxed">
                  大考 Part 2 环节要求你有逻辑地即兴叙述 2 分钟，脑海中可先归纳 WHO, WHEN, WHERE, WHY 架构以保证流利。
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                if (confirm("确定要放弃本次口语测试返回大厅吗？历史对话将被清空。")) {
                  chat.resetSession();
                  setActiveTab("choose");
                }
              }}
              className="w-full bg-white/5 hover:bg-white/10 border border-white/10 py-2 rounded-xl text-xs font-semibold text-white/60 hover:text-white cursor-pointer transition-colors"
            >
              放弃练习退出
            </button>
          </div>
        </section>
      )}

      {/* VIEW 3: IN-DEPTH AI EVALUATION MARKS */}
      {activeTab === "report" && reportData && (
        <section className="space-y-8 animate-in fade-in duration-300">
          {/* Main mark overview */}
          <div className="bg-white/[0.03] p-6 md:p-8 rounded-3xl border border-white/10 shadow-2xl backdrop-blur-md grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col items-center justify-center text-center md:border-r border-white/10 py-3 pr-2">
              <span className="text-[10px] uppercase font-bold text-white/40 font-mono tracking-widest">口语最终估分 / Estimated Band</span>
              <p className="text-7xl font-black text-indigo-400 font-mono mt-4 mb-2">
                Band {reportData.bandEstimate.toFixed(1)}
              </p>
              <span className="inline-flex items-center gap-1.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-3 py-1 text-xs font-bold rounded-full">
                <Award className="w-3.5 h-3.5 text-indigo-400" />
                Speech Marked Successfully
              </span>
            </div>

            <div className="md:col-span-2 grid grid-cols-2 gap-4">
              <div className="bg-white/5 p-3.5 border border-white/10 rounded-xl">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[11px] font-bold text-white/70">流利度与连贯 (Fluency)</span>
                  <span className="text-xs font-extrabold text-indigo-400 font-mono">Band {reportData.criteria?.fluencyCoherence?.band?.toFixed(1) || "6.0"}</span>
                </div>
                <p className="text-[10.5px] text-white/50 line-clamp-2 leading-relaxed">{reportData.criteria?.fluencyCoherence?.feedback}</p>
              </div>

              <div className="bg-white/5 p-3.5 border border-white/10 rounded-xl">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[11px] font-bold text-white/70">词汇丰富度 (Lexical)</span>
                  <span className="text-xs font-extrabold text-indigo-400 font-mono">Band {reportData.criteria?.lexicalResource?.band?.toFixed(1) || "6.0"}</span>
                </div>
                <p className="text-[10.5px] text-white/50 line-clamp-2 leading-relaxed">{reportData.criteria?.lexicalResource?.feedback}</p>
              </div>

              <div className="bg-white/5 p-3.5 border border-white/10 rounded-xl">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[11px] font-bold text-white/70">语法多样性 (Grammar)</span>
                  <span className="text-xs font-extrabold text-indigo-400 font-mono">Band {reportData.criteria?.grammarRangeAccuracy?.band?.toFixed(1) || "6.0"}</span>
                </div>
                <p className="text-[10.5px] text-white/50 line-clamp-2 leading-relaxed">{reportData.criteria?.grammarRangeAccuracy?.feedback}</p>
              </div>

              <div className="bg-white/5 p-3.5 border border-white/10 rounded-xl">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[11px] font-bold text-white/70">发音面貌 (Pronunciation)</span>
                  <span className="text-xs font-extrabold text-indigo-400 font-mono">Band {reportData.criteria?.pronunciation?.band?.toFixed(1) || "6.0"}</span>
                </div>
                <p className="text-[10.5px] text-white/50 line-clamp-2 leading-relaxed">{reportData.criteria?.pronunciation?.feedback}</p>
              </div>
            </div>
          </div>

          {/* Details sections feedback */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Primary Content column */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white/[0.03] p-6 rounded-2xl border border-white/10 space-y-4 shadow-2xl">
                <h3 className="font-bold text-sm text-white uppercase font-mono tracking-widest">口语综合面貌评词 Assessment Summary</h3>
                <p className="text-xs/relaxed text-white/70 select-text whitespace-pre-wrap">{reportData.summary}</p>

                {reportData.goodExpressions?.length > 0 && (
                  <div className="pt-4 mt-4 border-t border-white/5 space-y-2 animate-in slide-in-from-bottom-2 duration-200">
                    <p className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                      <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
                      值得发扬的高级英文表达 (Good Expressions Used)
                    </p>
                    <ul className="text-xs text-white/60 space-y-1.5 list-disc list-inside">
                      {reportData.goodExpressions.map((exp: string, i: number) => (
                        <li key={i} className="select-text">"{exp}"</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Said vs Better correction comparisons */}
              <div className="bg-white/[0.03] p-6 rounded-2xl border border-white/10 space-y-4 shadow-2xl">
                <h3 className="font-bold text-sm text-white uppercase tracking-wide font-mono">表达纠错精修 board</h3>
                <p className="text-xs text-white/40">考官摘录了你在对话期间说的 2-3 个别扭句，并进行了更自然的习惯说法修订：</p>

                <div className="space-y-4 pt-2">
                  {reportData.improvementExamples?.length > 0 ? (
                    reportData.improvementExamples.map((ex: any, i: number) => (
                      <div key={i} className="border border-white/10 rounded-xl overflow-hidden shadow-2xl text-xs">
                        <div className="bg-white/5 px-4 py-2 border-b border-white/10">
                          <span className="text-[10px] uppercase font-bold text-white/40 font-mono">纠错卡片 #{i + 1}</span>
                        </div>
                        <div className="p-4 space-y-2.5">
                          <div className="space-y-1 text-left">
                            <span className="text-[10px] uppercase font-bold text-rose-450 text-rose-400">你说的是 (Original):</span>
                            <p className="bg-rose-500/10 text-rose-450 text-rose-400 p-2.5 rounded-lg border border-rose-500/20 select-text font-mono">
                              "{ex.said}"
                            </p>
                          </div>
                          <div className="space-y-1 text-left">
                            <span className="text-[10px] uppercase font-bold text-emerald-400">考官推荐更地道表达 (Better alternative):</span>
                            <p className="bg-emerald-500/10 text-emerald-450 text-emerald-400 p-2.5 rounded-lg border border-emerald-500/20 select-text font-bold font-mono">
                              "{ex.better}"
                            </p>
                          </div>
                          <p className="text-white/60 select-text mt-2 border-t border-white/5 pt-2 leading-relaxed">
                            <strong className="text-white/80">修正原因:</strong> {ex.reason}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-white/30 italic">
                      没有捕捉到明显需要纠偏的句子。继续保持流利输出！
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Side summary panel */}
            <div className="space-y-6">
              <div className="bg-white/[0.03] p-6 rounded-2xl border border-white/10 space-y-4 shadow-2xl text-xs">
                <h4 className="font-bold text-white">下一阶段口语强化建议</h4>
                
                <ul className="text-white/60 space-y-2 list-decimal list-inside leading-relaxed pb-3 border-b border-white/5 text-left">
                  {reportData.nextPracticeFocus?.map((item: string, i: number) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>

                <button
                  onClick={() => {
                    chat.resetSession();
                    setActiveTab("choose");
                    setReportData(null);
                  }}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl transition-all text-center cursor-pointer shadow-[0_0_15px_rgba(79,70,229,0.3)]"
                >
                  重回话题大厅
                </button>
              </div>

              {/* Chat conversations backup */}
              <div className="bg-white/[0.03] p-6 rounded-2xl border border-white/10 shadow-2xl space-y-3">
                <h4 className="font-bold text-xs text-white/40 font-mono uppercase tracking-wider">历史口语对话记事本备份</h4>
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 max-h-52 overflow-y-auto leading-relaxed text-[11px] text-white/70 space-y-2 italic pr-1 whitespace-pre-wrap select-text text-left">
                  {chat.messages.map((m, i) => (
                    <div key={i}>
                      <strong>{m.role === "user" ? "You" : "Examiner"}: </strong> {m.content}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
