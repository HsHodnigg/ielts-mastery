import React from "react";
import { useStudy } from "../../context/StudyContext";
import {
  Sparkles,
  Award,
  Flame,
  PenSquare,
  Mic,
  BookOpen,
  Bookmark,
  ChevronRight,
  TrendingUp,
  GraduationCap,
  Volume2,
  Calendar,
  AlertCircle
} from "lucide-react";

interface DashboardPageProps {
  setCurrentTab: (tab: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ setCurrentTab }) => {
  const { settings, stats, writingRecords, speakingRecords, readingRecords, listeningRecords, vocabWords } = useStudy();

  const totalWriting = writingRecords.length;
  const totalSpeaking = speakingRecords.length;
  const totalListening = listeningRecords.length;
  const totalReading = readingRecords.length;

  // Recent scores
  const lastWritingScore = writingRecords[0]?.bandOverall || 0;
  const lastSpeakingScore = speakingRecords[0]?.bandEstimate || 0;

  // Calculate gaps
  const writingGap = settings.targetBand - lastWritingScore;
  const speakingGap = settings.targetBand - lastSpeakingScore;

  // Gather mistake tags for weak points
  const allMistakeTags = [
    ...writingRecords.flatMap(w => w.mistakeTags || []),
    ...speakingRecords.flatMap(s => s.mistakeTags || []),
  ];

  // Count frequencies
  const tagCounts: Record<string, number> = {};
  allMistakeTags.forEach((tag) => {
    tagCounts[tag] = (tagCounts[tag] || 0) + 1;
  });

  const sortedWeaknesses = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  // Chinese mapping for mistake tags
  const tagChineseMap: Record<string, string> = {
    grammar: "语法多样性与准确性 (Grammar)",
    cohesion: "连贯与衔接 (Coherence)",
    word_choice: "词汇匮乏 (Vocabulary Range)",
    lexical: "词汇丰富度 (Lexical Resources)",
    task_response: "未完整回应任务 (Task Response)",
    fluency: "交际流利度与连贯性 (Fluency)",
    pronunciation: "语音/发音不准 (Pronunciation)",
  };

  const getTagLabel = (tag: string) => {
    return tagChineseMap[tag] || tag;
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-5xl mx-auto relative z-10">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-indigo-950/60 to-indigo-800/30 p-6 md:p-8 rounded-3xl text-white border border-white/10 shadow-2xl relative overflow-hidden backdrop-blur-md">
        {/* Abstract background graphics representing test sheets */}
        <div className="absolute right-0 bottom-0 opacity-[0.03] pointer-events-none translate-x-12 translate-y-12 shrink-0">
          <GraduationCap className="w-80 h-80" />
        </div>

        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-indigo-500/20 to-cyan-500/20 px-3 py-1 rounded-full text-xs font-bold font-mono tracking-wide border border-white/10 text-indigo-300">
            <Sparkles className="w-3.5 h-3.5" />
            AI IELTS ASSISTANT
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
            Hi, {settings.displayName}! Ready to practice?
          </h2>
          <p className="text-sm text-white/60 max-w-md">
            欢迎回到雅思极速备考。离你的目标分数 <span className="font-bold underline text-cyan-400">Band {settings.targetBand.toFixed(1)}</span> 又进了一步。今天开始做一次专项模拟题吧。
          </p>
        </div>

        <div className="flex items-center gap-4 relative z-10 shrink-0">
          <div className="bg-white/5 backdrop-blur-md px-5 py-4 rounded-2xl border border-white/10 text-center flex-1 md:flex-none">
            <p className="text-xs text-white/40 font-medium">连续打卡</p>
            <p className="text-3xl font-black font-mono mt-1 text-yellow-500">{stats.streak}天</p>
          </div>
          <div className="bg-white/5 backdrop-blur-md px-5 py-4 rounded-2xl border border-white/10 text-center flex-1 md:flex-none">
            <p className="text-xs text-white/40 font-medium">累计课时</p>
            <p className="text-3xl font-black font-mono mt-1 text-white">{stats.totalSessions}次</p>
          </div>
        </div>
      </div>

      {/* Target and Gaps Progress Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Core Subtitle Marker */}
        <div className="bg-white/[0.03] backdrop-blur-xl p-6 rounded-2xl border border-white/10 shadow-2xl relative group overflow-hidden flex flex-col justify-between hover:bg-white/[0.05] transition-all">
          <div className="absolute inset-0 bg-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold text-white/40 uppercase tracking-widest font-mono">Writing 写作表现</span>
              <span className="text-xs bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-2.5 py-1 rounded-full font-bold">目标: Band {settings.targetBand.toFixed(1)}</span>
            </div>
            
            <div className="flex items-end gap-3 my-4">
              <p className="text-5xl font-black text-white font-mono tracking-tight">
                {lastWritingScore > 0 ? lastWritingScore.toFixed(1) : "-"}
              </p>
              <p className="text-sm text-white/40 mb-1">最近做题分数</p>
            </div>

            {/* Simulated bar progress */}
            <div className="w-full bg-white/10 h-2.5 rounded-full overflow-hidden mt-3">
              <div 
                className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, ((lastWritingScore || 4.5) / 9.0) * 100)}%` }}
              />
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/5 text-xs">
            {lastWritingScore === 0 ? (
              <p className="text-white/40">还未开始完成写作训练，快去写一篇大作文并获取精细打分吧！</p>
            ) : writingGap > 0 ? (
              <div className="text-amber-400 bg-amber-500/5 px-2.5 py-2 rounded-xl border border-amber-500/15 font-medium flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-500" />
                距离目标分数还差 <span className="font-bold font-mono">{writingGap.toFixed(1)}</span> 分。建议关注语法准确度。
              </div>
            ) : (
              <div className="text-emerald-400 bg-emerald-500/5 px-2.5 py-2 rounded-xl border border-emerald-500/15 font-semibold flex items-center gap-1.5">
                ✦ 恭喜！当前分值已对标并超越了你的目标分数！
              </div>
            )}
          </div>
        </div>

        <div className="bg-white/[0.03] backdrop-blur-xl p-6 rounded-2xl border border-white/10 shadow-2xl relative group overflow-hidden flex flex-col justify-between hover:bg-white/[0.05] transition-all">
          <div className="absolute inset-0 bg-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold text-white/40 uppercase tracking-widest font-mono">Speaking 口语表现</span>
              <span className="text-xs bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-2.5 py-1 rounded-full font-bold">目标: Band {settings.targetBand.toFixed(1)}</span>
            </div>
            
            <div className="flex items-end gap-3 my-4">
              <p className="text-5xl font-black text-white font-mono tracking-tight">
                {lastSpeakingScore > 0 ? lastSpeakingScore.toFixed(1) : "-"}
              </p>
              <p className="text-sm text-white/40 mb-1">最近评估分数</p>
            </div>

            <div className="w-full bg-white/10 h-2.5 rounded-full overflow-hidden mt-3">
              <div 
                className="bg-gradient-to-r from-cyan-400 to-indigo-500 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, ((lastSpeakingScore || 4.5) / 9.0) * 100)}%` }}
              />
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/5 text-xs">
            {lastSpeakingScore === 0 ? (
              <p className="text-white/40">还未参与AI考官口语模考。随时可以开启自由交流或模拟Part1-3。</p>
            ) : speakingGap > 0 ? (
              <div className="text-amber-400 bg-amber-500/5 px-2.5 py-2 rounded-xl border border-amber-500/15 font-medium flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-500" />
                距离目标分数还差 <span className="font-bold font-mono">{speakingGap.toFixed(1)}</span> 分。建议加强流利度与发音。
              </div>
            ) : (
              <div className="text-emerald-400 bg-emerald-500/5 px-2.5 py-2 rounded-xl border border-emerald-500/15 font-semibold flex items-center gap-1.5">
                ✦ 恭喜！当前口语水平已经契合并超过了你的设定值。
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Module Quick Triggers & Weak Point Tracker */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Module list shortcuts */}
        <div className="bg-white/[0.03] p-6 rounded-2xl border border-white/10 md:col-span-2 space-y-4 shadow-2xl relative group overflow-hidden hover:bg-white/[0.05] transition-all">
          <h3 className="font-bold text-base text-white flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0"></span>
            快速专项练习
          </h3>
          <p className="text-xs text-white/40">选择专项技能卡片，极速通往专项训练界面：</p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => setCurrentTab("writing")}
              className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all group text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 p-2.5 rounded-lg">
                  <PenSquare className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Writing 写作</h4>
                  <p className="text-[11px] text-white/45 mt-0.5">{totalWriting} 次记录</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/45 group-hover:translate-x-1 group-hover:text-white transition-all" />
            </button>

            <button
              onClick={() => setCurrentTab("speaking")}
              className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all group text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="bg-purple-500/10 text-purple-400 border border-purple-500/20 p-2.5 rounded-lg">
                  <Mic className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Speaking 口语</h4>
                  <p className="text-[11px] text-white/45 mt-0.5">{totalSpeaking} 次记录</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/45 group-hover:translate-x-1 group-hover:text-white transition-all" />
            </button>

            <button
              onClick={() => setCurrentTab("listening")}
              className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all group text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 p-2.5 rounded-lg">
                  <Volume2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Listening 听力</h4>
                  <p className="text-[11px] text-white/45 mt-0.5">{totalListening} 次练习</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/45 group-hover:translate-x-1 group-hover:text-white transition-all" />
            </button>

            <button
              onClick={() => setCurrentTab("reading")}
              className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all group text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="bg-orange-500/10 text-orange-400 border border-orange-500/20 p-2.5 rounded-lg">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Reading 阅读</h4>
                  <p className="text-[11px] text-white/45 mt-0.5">{totalReading} 次做题</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/45 group-hover:translate-x-1 group-hover:text-white transition-all" />
            </button>
          </div>
        </div>

        {/* Smart Weak Point Tracker */}
        <div className="bg-white/[0.03] p-6 rounded-2xl border border-white/10 shadow-2xl relative group overflow-hidden hover:bg-white/[0.05] transition-all flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0"></span>
              薄弱部分诊断
            </h3>
            <p className="text-xs text-white/40 leading-relaxed">基于你的AI答题评估诊断报告，这是目前最容易失分的三个分类标签：</p>
            
            <div className="space-y-3 pt-2">
              {sortedWeaknesses.length > 0 ? (
                sortedWeaknesses.map(([tag, count]) => (
                  <div key={tag} className="flex items-center justify-between bg-rose-500/5 p-2.5 rounded-xl border border-rose-500/15">
                    <span className="text-xs font-semibold text-rose-400">{getTagLabel(tag)}</span>
                    <span className="text-[10px] bg-rose-950/40 text-rose-300 font-bold px-2 py-0.5 border border-rose-500/10 rounded-md font-mono">{count} 次触发</span>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-white/30 space-y-1.5">
                  <Award className="w-8 h-8 text-white/25 mx-auto" />
                  <p className="text-xs font-medium text-white/60">暂时没有失分标签记录</p>
                  <p className="text-[10px] text-white/40 leading-normal px-2">在写作或口语练习模块提交并完成评估后，薄弱点会在这里自动生成。</p>
                </div>
              )}
            </div>
          </div>

          {vocabWords.length > 0 && (
            <div className="pt-4 mt-4 border-t border-white/5 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-white/40">
                <Bookmark className="w-4 h-4 text-amber-500" />
                <span>生词本中已有 <span className="font-mono font-bold text-yellow-400">{vocabWords.length}</span> 个单词</span>
              </div>
              <button onClick={() => setCurrentTab("vocabulary")} className="text-indigo-400 hover:text-indigo-300 transition-colors font-bold hover:underline cursor-pointer">
                立即背词
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Recent History log section */}
      <section className="bg-white/[0.03] p-6 rounded-2xl border border-white/10 shadow-2xl space-y-4">
        <h3 className="font-bold text-base text-white flex items-center gap-2">
          <Calendar className="w-5 h-5 text-white/50" />
          最近学习记录
        </h3>
        
        <div className="divide-y divide-white/5 max-h-72 overflow-y-auto pr-1">
          {writingRecords.length === 0 && speakingRecords.length === 0 && readingRecords.length === 0 && listeningRecords.length === 0 ? (
            <div className="text-center py-12 text-white/30 space-y-2">
              <p className="text-sm font-medium">还没有任何做题测试历史</p>
              <p className="text-xs text-white/40">快去点击上方的 “快速专项练习” 卡片，开始第一篇写作或口语吧！</p>
            </div>
          ) : (
            <>
              {/* Combine records */}
              {[
                ...writingRecords.map(w => ({ ...w, type: "writing", title: `写作 [${w.taskType === "task1" ? "Task 1" : "Task 2"}]`, score: w.bandOverall, date: w.createdAt })),
                ...speakingRecords.map(s => ({ ...s, type: "speaking", title: `口语课「${s.topic}」`, score: s.bandEstimate, date: s.createdAt })),
                ...readingRecords.map(r => ({ ...r, type: "reading", title: `阅读 Passage 「${r.passageTitle}」`, score: `${r.correctCount}/${r.totalCount}`, date: r.createdAt })),
                ...listeningRecords.map(l => ({ ...l, type: "listening", title: `听力 Section 「${l.title}」`, score: `${l.correctCount}/${l.totalCount}`, date: l.createdAt })),
              ]
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .slice(0, 5)
                .map((record, i) => (
                  <div key={i} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                    <div>
                      <h4 className="text-sm font-bold text-white/90">{record.title}</h4>
                      <p className="text-xs text-white/40 mt-1 font-mono">{new Date(record.date).toLocaleString("zh-CN")}</p>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                        record.type === "writing" ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" :
                        record.type === "speaking" ? "bg-purple-500/10 text-purple-400 border-purple-500/20" :
                        record.type === "reading" ? "bg-orange-500/10 text-orange-400 border-orange-500/20" : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      }`}>
                        {typeof record.score === 'number' ? `Band ${record.score.toFixed(1)}` : `得分: ${record.score}`}
                      </span>
                    </div>
                  </div>
                ))}
            </>
          )}
        </div>
      </section>
    </div>
  );
};
