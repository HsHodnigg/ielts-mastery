import React, { useState } from "react";
import { useStudy } from "../../context/StudyContext";
import {
  Bookmark,
  Award,
  Sparkles,
  HelpCircle,
  Plus,
  RefreshCw,
  Compass,
  CheckCircle2,
  BookmarkCheck,
  ChevronRight,
  TrendingUp,
  BrainCircuit,
  Volume2,
  Calendar
} from "lucide-react";

export const VocabPage: React.FC = () => {
  const { vocabWords, addVocabWord, updateReviewVocab } = useStudy();

  const [activeTab, setActiveTab] = useState<"book" | "review" | "quiz">("book");

  // Manual word addition input
  const [showAddModal, setShowAddModal] = useState(false);
  const [word, setWord] = useState("");
  const [definition, setDefinition] = useState("");
  const [example, setExample] = useState("");
  const [collocation, setCollocation] = useState("");

  // Review states
  const [reviewIndex, setReviewIndex] = useState(0);
  const [showDefinition, setShowDefinition] = useState(false);

  // Quiz states
  const [quizIndex, setQuizIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [quizStatus, setQuizStatus] = useState<"active" | "feedback" | "finished">("active");

  const builtInSeeds = [
    {
      word: "Ubiquitous",
      defn: "普遍存在的，无处不在的 (Found everywhere; omnipresent)",
      collocations: ["ubiquitous presence", "ubiquitous surveillance"],
      examples: ["Smartphones has become ubiquitous in modern metropolitan cities."],
    },
    {
      word: "Proactive",
      defn: "主动的，积极的 (Taking action in advance to handle issues)",
      collocations: ["take a proactive role", "proactive measures"],
      examples: ["Governments must take a proactive approach to retrain workers displaced by AI."],
    },
    {
      word: "Catastrophic",
      defn: "毁灭性的，灾难性的 (Causing sudden great damage or suffering)",
      collocations: ["catastrophic consequences", "catastrophic failure"],
      examples: ["Excessive unchecked industrial pollution can result in catastrophic climate shocks."],
    },
    {
      word: "Vulnerability",
      defn: "脆弱性，弱点 (The quality of being easily hurt or attacked)",
      collocations: ["expose systemic vulnerabilities", "vulnerability of supply chain"],
      examples: ["The rapid pandemic exposed the extreme vulnerability of international transit lines."],
    },
    {
      word: "Pioneer",
      defn: "开拓者，先驱 (A person who is among the first to research or develop)",
      collocations: ["pioneer new methods", "pioneering researcher"],
      examples: ["Georges Méliès was a French illusionist who pioneered cinematic camera special effects."],
    }
  ];

  // Initialize vocab list from seeds if empty
  const handleSeedVocabulary = () => {
    builtInSeeds.forEach((item) => {
      addVocabWord(item.word, item.defn, item.collocations, item.examples, "IELTS High-Frequency Syllabus");
    });
    alert("5个核心雅思阅读/写作高分词汇初始化成功！");
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!word.trim() || !definition.trim()) return;
    addVocabWord(
      word.trim(),
      definition.trim(),
      collocation ? [collocation.trim()] : [],
      example ? [example.trim()] : [],
      "Custom Added"
    );
    setShowAddModal(false);
    setWord("");
    setDefinition("");
    setCollocation("");
    setExample("");
  };

  // SM-2 evaluation trigger
  const handleSM2Review = (scoreRating: number) => {
    const currentWord = vocabWords[reviewIndex];
    updateReviewVocab(currentWord.id, scoreRating);
    
    // Advance index
    if (reviewIndex < vocabWords.length - 1) {
      setReviewIndex(reviewIndex + 1);
      setShowDefinition(false);
    } else {
      alert("恭喜！你完成了所有的生词卡片的今天复习记忆周期。");
      setActiveTab("book");
      setReviewIndex(0);
      setShowDefinition(false);
    }
  };

  // Generate multi option Quiz data
  const quizQuestions = vocabWords.length >= 3 ? vocabWords.map((vocab, i) => {
    // Collect 3 wrong options randomly from list
    const otherDefns = vocabWords
      .filter((v) => v.id !== vocab.id)
      .map((v) => v.definition);

    const shuffledWrong = otherDefns.sort(() => 0.5 - Math.random()).slice(0, 3);
    const options = [vocab.definition, ...shuffledWrong].sort(() => 0.5 - Math.random());

    return {
      word: vocab.word,
      correct: vocab.definition,
      options,
    };
  }) : [];

  const handleQuizAnswer = (selected: string) => {
    setSelectedAnswer(selected);
    const correctVal = quizQuestions[quizIndex].correct;
    if (selected === correctVal) {
      setScore(score + 1);
    }
    setQuizStatus("feedback");
  };

  const handleNextQuiz = () => {
    if (quizIndex < quizQuestions.length - 1) {
      setQuizIndex(quizIndex + 1);
      setSelectedAnswer(null);
      setQuizStatus("active");
    } else {
      setQuizStatus("finished");
    }
  };

  const handleRestartQuiz = () => {
    setQuizIndex(0);
    setScore(0);
    setSelectedAnswer(null);
    setQuizStatus("active");
  };

  // Speak word out loud
  const speakWord = (w: string) => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      const utterance = new SpeechSynthesisUtterance(w);
      utterance.lang = "en-GB";
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 relative z-10">
      {/* Header sections */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-indigo-400" />
            Vocabulary 词汇记事本
          </h2>
          <p className="text-xs text-white/40">基于经典 SM-2 智商间隔重复复习算法，自纠错记录专项生僻词汇卡片</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex bg-white/5 p-1 rounded-xl border border-white/10 text-xs">
            <button
              onClick={() => setActiveTab("book")}
              className={`font-semibold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === "book"
                  ? "bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 shadow-[0_0_15px_rgba(79,70,229,0.15)]"
                  : "text-white/60 hover:text-white"
              }`}
            >
              词汇账本 ({vocabWords.length})
            </button>
            <button
              onClick={() => {
                if (vocabWords.length === 0) {
                  alert("你的词汇账本目前为空，请先收集或初始化内置词汇。");
                  return;
                }
                setActiveTab("review");
                setReviewIndex(0);
                setShowDefinition(false);
              }}
              className={`font-semibold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === "review"
                  ? "bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 shadow-[0_0_15px_rgba(79,70,229,0.15)]"
                  : "text-white/60 hover:text-white"
              }`}
            >
              SM-2 卡片复习
            </button>
            <button
              onClick={() => {
                if (vocabWords.length < 3) {
                  alert("测验自评需要生词本里至少有 3 个单词才能生成多项选择题，快去收集吧！");
                  return;
                }
                setActiveTab("quiz");
                handleRestartQuiz();
              }}
              className={`font-semibold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === "quiz"
                  ? "bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 shadow-[0_0_15px_rgba(79,70,229,0.15)]"
                  : "text-white/60 hover:text-white"
              }`}
            >
              即时单词自测
            </button>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1 shrink-0 cursor-pointer shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:shadow-[0_0_20px_rgba(79,70,229,0.4)]"
          >
            <Plus className="w-4 h-4" />
            手动记词
          </button>
        </div>
      </div>

      {/* VIEW 1: VOCAB INDEX LIST TABLE */}
      {activeTab === "book" && (
        <div className="space-y-4 animate-in fade-in duration-200 text-left">
          {vocabWords.length === 0 ? (
            <div className="bg-white/[0.03] backdrop-blur-md p-12 text-center rounded-3xl border border-white/10 text-white/40 space-y-4 max-w-lg mx-auto">
              <BrainCircuit className="w-12 h-12 text-indigo-400 mx-auto animate-bounce" />
              <div className="space-y-15 space-y-2">
                <h4 className="text-sm font-bold text-white">暂无重点收录单词记录</h4>
                <p className="text-xs text-white/50 leading-relaxed">
                  你可以在精读「听力模块原文」与「阅读真题模块分析」中，一键收集你不熟悉的雅思词汇；或者在下方极速生成核心考纲词。
                </p>
              </div>
              <button
                onClick={handleSeedVocabulary}
                className="bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 text-indigo-400 font-bold px-4 py-2 text-xs rounded-xl transition-all cursor-pointer"
              >
                初始化内置高频雅思词汇 (+5个词)
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vocabWords.map((v) => (
                <div key={v.id} className="bg-white/[0.03] backdrop-blur-md p-5 rounded-2xl border border-white/10 shadow-2xl flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <h4 className="font-black text-base text-white tracking-tight">{v.word}</h4>
                        <button onClick={() => speakWord(v.word)} className="p-1 hover:bg-white/10 rounded-full cursor-pointer transition-colors">
                          <Volume2 className="w-3.5 h-3.5 text-white/40 hover:text-indigo-400" />
                        </button>
                      </div>
                      
                      <span className={`text-[9.5px] font-bold px-2.5 py-0.5 rounded-full border ${
                        v.masteryLevel === 2 ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25" :
                        v.masteryLevel === 1 ? "bg-blue-500/10 text-blue-400 border-blue-500/25" : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                      }`}>
                        {v.masteryLevel === 2 ? "已完全掌握" : v.masteryLevel === 1 ? "理解熟悉" : "学习巩固中"}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-white/95">{v.definition}</p>
                    
                    {v.collocations && v.collocations.length > 0 && (
                      <p className="text-[10px] text-white/40 mt-2 font-mono">
                        <strong className="text-white/60 font-semibold">雅思常考搭配:</strong> {v.collocations.join(", ")}
                      </p>
                    )}

                    {v.exampleSentences && v.exampleSentences.length > 0 && (
                      <div className="mt-3 bg-white/5 border border-white/5 p-2.5 rounded-xl text-xs text-white/70 select-text italic leading-relaxed">
                        {v.exampleSentences[0]}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[10px] text-white/40 font-mono">
                    <span>来源: {v.source}</span>
                    <span className="flex items-center gap-1 font-bold text-white/50">
                      <Calendar className="w-3 h-3 text-indigo-400" />
                      下次排考: {new Date(v.nextReviewAt).toLocaleDateString("zh-CN")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: IMAGE FLASHCARD REVIEWS */}
      {activeTab === "review" && vocabWords.length > 0 && (
        <div className="max-w-md mx-auto space-y-6 animate-in zoom-in-95 duration-200">
          <div className="text-center">
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/40 font-mono">Spaced Repetition Phase</span>
            <h4 className="text-xs font-semibold text-white/60 mt-1">
              单词复习卡片: {reviewIndex + 1} / {vocabWords.length}
            </h4>
          </div>

          {/* Flashcard item */}
          <div className="bg-white/[0.03] backdrop-blur-md rounded-3xl border border-white/10 p-8 shadow-2xl hover:shadow-[0_0_25px_rgba(79,70,229,0.1)] transition-all min-h-[220px] flex flex-col justify-between text-center space-y-6 relative overflow-hidden">
            <div className="space-y-4">
              <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/25 px-3 py-1 font-bold rounded-full text-indigo-400 text-center inline-block">
                SM-2 Spaced Card
              </span>
              
              <div className="flex items-center justify-center gap-2">
                <h1 className="text-3xl font-black text-white tracking-tight">{vocabWords[reviewIndex].word}</h1>
                <button onClick={() => speakWord(vocabWords[reviewIndex].word)} className="p-1 hover:bg-white/10 rounded-full cursor-pointer transition-colors">
                  <Volume2 className="w-4 h-4 text-white/40 hover:text-indigo-400" />
                </button>
              </div>

              {showDefinition ? (
                <div className="space-y-3 pt-3 animate-in fade-in duration-200">
                  <p className="text-sm font-bold text-indigo-400">{vocabWords[reviewIndex].definition}</p>
                  {vocabWords[reviewIndex].collocations?.length > 0 && (
                    <p className="text-[10.5px] text-white/40 font-mono">
                      <strong>核心搭配:</strong> {vocabWords[reviewIndex].collocations.join(", ")}
                    </p>
                  )}
                  {vocabWords[reviewIndex].exampleSentences?.length > 0 && (
                    <p className="text-[11px] bg-white/5 p-3 italic border border-white/10 rounded-xl leading-relaxed text-white/80 select-text">
                      "{vocabWords[reviewIndex].exampleSentences[0]}"
                    </p>
                  )}
                </div>
              ) : (
                <div className="py-8">
                  <button
                    onClick={() => setShowDefinition(true)}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs transition-transform hover:scale-105 cursor-pointer shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:shadow-[0_0_20px_rgba(79,70,229,0.4)]"
                  >
                    点击翻开查看词义与例句
                  </button>
                </div>
              )}
            </div>

            {showDefinition && (
              <div className="pt-4 border-t border-white/5 space-y-3">
                <p className="text-[10.5px] text-white/40 font-medium">今天记住了吗？请准确客观评定：</p>
                <div className="grid grid-cols-4 gap-1.5 text-xs">
                  <button
                    onClick={() => handleSM2Review(1)}
                    className="p-2 border border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/20 rounded-xl text-[10px] font-semibold text-rose-450 cursor-pointer transition-all"
                  >
                    忘记了 (1分)
                  </button>
                  <button
                    onClick={() => handleSM2Review(2)}
                    className="p-2 border border-amber-500/20 bg-amber-500/10 hover:bg-amber-500/20 rounded-xl text-[10px] font-semibold text-amber-400 cursor-pointer transition-all"
                  >
                    模糊 (2分)
                  </button>
                  <button
                    onClick={() => handleSM2Review(4)}
                    className="p-2 border border-blue-500/20 bg-blue-500/10 hover:bg-blue-500/20 rounded-xl text-[10px] font-semibold text-blue-400 cursor-pointer transition-all"
                  >
                    熟练 (4分)
                  </button>
                  <button
                    onClick={() => handleSM2Review(5)}
                    className="p-2 border border-emerald-500/20 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-xl text-[10px] font-semibold text-emerald-400 cursor-pointer transition-all"
                  >
                    秒懂 (5分)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 3: SELECT MULTIPLE CHOICE QUIZZES */}
      {activeTab === "quiz" && quizQuestions.length > 0 && (
        <div className="max-w-md mx-auto space-y-6 animate-in fade-in duration-200">
          <div className="text-center">
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/40 font-mono">Quiz Challenge</span>
            <p className="text-xs text-white/50 mt-1">通过词义辨析，彻底打通阅读理解生词：</p>
          </div>

          {quizStatus !== "finished" ? (
            <div className="bg-white/[0.03] backdrop-blur-md rounded-3xl border border-white/10 p-6 shadow-2xl space-y-6 text-left">
              <div className="flex justify-between items-center text-xs border-b border-white/5 pb-2">
                <span className="font-semibold text-white/40">题目: {quizIndex + 1} / {quizQuestions.length}</span>
                <span className="font-bold text-indigo-400 font-mono">得分: {score}</span>
              </div>

              <div className="text-center py-2">
                <h2 className="text-2xl font-black text-white">{quizQuestions[quizIndex].word}</h2>
                <p className="text-[10px] text-white/40 mt-1">请选择最符合本单词的准确释义：</p>
              </div>

              <div className="space-y-2 text-xs">
                {quizQuestions[quizIndex].options.map((opt, i) => {
                  const isSelected = selectedAnswer === opt;
                  const isCorrect = opt === quizQuestions[quizIndex].correct;
                  let btnStyle = "bg-white/5 border-white/10 hover:bg-white/10 hover:text-white cursor-pointer";

                  if (quizStatus === "feedback") {
                    if (isCorrect) {
                      btnStyle = "bg-emerald-500/10 border-emerald-500 text-emerald-400 font-bold";
                    } else if (isSelected) {
                      btnStyle = "bg-rose-500/10 border-rose-500 text-rose-400";
                    } else {
                      btnStyle = "bg-white/5 border-white/10 opacity-30 cursor-not-allowed";
                    }
                  }

                  return (
                    <button
                      key={i}
                      disabled={quizStatus === "feedback"}
                      onClick={() => handleQuizAnswer(opt)}
                      className={`w-full text-left p-3.5 border rounded-2xl transition-all ${btnStyle}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {quizStatus === "feedback" && (
                <button
                  onClick={handleNextQuiz}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 mt-4 cursor-pointer shadow-[0_0_15px_rgba(79,70,229,0.3)]"
                >
                  继续下一题
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="bg-white/[0.03] backdrop-blur-md p-8 text-center rounded-3xl border border-white/10 shadow-2xl text-white/40 space-y-4">
              <Award className="w-12 h-12 text-amber-500 fill-amber-500 mx-auto animate-bounce animate-pulse" />
              <div>
                <h4 className="text-base font-black text-white">恭喜你完成了本次自我测考！</h4>
                <p className="text-xs text-white/50 mt-1 leading-normal">你最终正确答对的数目为: <strong className="text-white text-sm font-mono">{score} / {quizQuestions.length}</strong></p>
              </div>
              <button
                onClick={handleRestartQuiz}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2 text-xs rounded-xl transition-all cursor-pointer shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:shadow-[0_0_20px_rgba(79,70,229,0.4)]"
              >
                重新测验一次
              </button>
            </div>
          )}
        </div>
      )}

      {/* Manual Word Add Dialog */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#0a0a0e] rounded-2xl w-full max-w-sm p-6 shadow-2xl border border-white/10 animate-in fade-in zoom-in-95 duration-200 font-sans text-left text-white">
            <h2 className="text-sm font-black text-white uppercase tracking-wide border-b border-white/5 pb-2 mb-4">
              手动添加雅思生词句
            </h2>

            <form onSubmit={handleManualAdd} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-white/40 uppercase mb-1">英文单词 (Word)</label>
                <input
                  type="text"
                  value={word}
                  onChange={(e) => setWord(e.target.value)}
                  placeholder="e.g. Inevitable"
                  required
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white focus:bg-white/15 focus:outline-none rounded-xl text-xs font-semibold placeholder-white/20 transition-all font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-white/40 uppercase mb-1">中文释义与音标 (Definition / Meaning)</label>
                <input
                  type="text"
                  value={definition}
                  onChange={(e) => setDefinition(e.target.value)}
                  placeholder="e.g. 不可避免的，必然的"
                  required
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white focus:bg-white/15 focus:outline-none rounded-xl text-xs font-semibold placeholder-white/20 transition-all font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-white/40 uppercase mb-1">经典搭配 (Collocation - Optional)</label>
                <input
                  type="text"
                  value={collocation}
                  onChange={(e) => setCollocation(e.target.value)}
                  placeholder="e.g. inevitable outcome"
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white focus:bg-white/15 focus:outline-none rounded-xl text-xs font-semibold placeholder-white/20 transition-all font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-white/40 uppercase mb-1">雅思精修例句 (Example - Optional)</label>
                <textarea
                  value={example}
                  onChange={(e) => setExample(e.target.value)}
                  placeholder="在此键入单词在段落里运用的例句..."
                  className="w-full px-3 py-1.5 bg-white/5 border border-white/10 text-white focus:bg-white/15 focus:outline-none rounded-xl text-xs font-semibold placeholder-white/20 transition-all font-mono h-14 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-between gap-3 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-white/5 rounded-xl text-white/60 hover:bg-white/10 hover:text-white cursor-pointer transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-xl text-center cursor-pointer transition-all shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:shadow-[0_0_20px_rgba(79,70,229,0.4)]"
                >
                  保存词汇
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
