import React, { useState } from "react";
import { useStudy } from "../../context/StudyContext";
import {
  LayoutDashboard,
  PenSquare,
  Mic,
  Headphones,
  BookOpen,
  Bookmark,
  Flame,
  Target,
  Settings as SettingsIcon,
  Trash,
  Sparkles,
  Award,
  BookMarked,
  Sun,
  Moon
} from "lucide-react";

interface AppShellProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  currentTab,
  setCurrentTab,
  children,
}) => {
  const { settings, stats, setSettings, clearAllData } = useStudy();
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [nameInput, setNameInput] = useState(settings.displayName);
  const [targetInput, setTargetInput] = useState(settings.targetBand);
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    return (localStorage.getItem("ielts_theme") as "dark" | "light") || "dark";
  });

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("ielts_theme", newTheme);
  };

  const tabs = [
    { id: "dashboard", label: "仪表盘", icon: LayoutDashboard },
    { id: "writing", label: "写作练习", icon: PenSquare },
    { id: "speaking", label: "口语陪练", icon: Mic },
    { id: "listening", label: "听力训练", icon: Headphones },
    { id: "reading", label: "阅读练习", icon: BookOpen },
    { id: "vocabulary", label: "高频词汇", icon: Bookmark },
  ];

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSettings({
      ...settings,
      displayName: nameInput.trim() || settings.displayName,
      targetBand: Number(targetInput) || settings.targetBand,
    });
    setShowSettingsModal(false);
  };

  const handleResetData = () => {
    if (confirm("确定要清空所有的学习记录和历史数据吗？此操作不可逆。")) {
      clearAllData();
      window.location.reload();
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-200 ${theme === "light" ? "theme-light bg-[#f8fafc] text-[#1e293b]" : "bg-[#050507] text-[#e0e0e6]"} flex flex-col md:flex-row font-sans relative overflow-x-hidden`}>
      {/* Background Glows */}
      <div className="absolute top-[-10%] right-[-10%] w-[400px] md:w-[600px] h-[300px] md:h-[600px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] left-[10%] w-[300px] md:w-[500px] h-[250px] md:h-[500px] bg-cyan-600/5 rounded-full blur-[100px] pointer-events-none z-0"></div>

      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex md:w-64 bg-black/40 backdrop-blur-xl border-r border-white/10 flex-col sticky top-0 h-screen select-none z-10">
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-tr from-indigo-600 to-cyan-400 rounded-lg shadow-[0_0_15px_rgba(79,70,229,0.5)] flex items-center justify-center">
              <Award className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-sm text-white tracking-tight">IELTS Mastery</h1>
              <p className="text-[10px] text-white/40 font-mono uppercase tracking-wider">AI STUDY COMPANION</p>
            </div>
          </div>
        </div>

        {/* Navigation Core */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`sidebar-tab-${tab.id}`}
                onClick={() => setCurrentTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? "bg-indigo-500/10 border-l-2 border-indigo-500 text-white rounded-r-lg"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? "text-indigo-400" : "text-white/40"}`} />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* User Stats Card in Sidebar Footer */}
        <div className="p-4 border-t border-white/10 bg-black/20 space-y-3">
          <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/10 shadow-sm">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-500 fill-amber-500 animate-pulse" />
              <div className="text-left">
                <p className="text-[10px] uppercase tracking-wide text-white/40 font-bold font-mono leading-none">Streak</p>
                <p className="text-sm font-bold text-white">{stats.streak} 天连续</p>
              </div>
            </div>
            <div className="h-5 w-px bg-white/10" />
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-cyan-400" />
              <div className="text-left">
                <p className="text-[10px] uppercase tracking-wide text-white/40 font-bold font-mono leading-none">Goal</p>
                <p className="text-sm font-bold text-white">Band {settings.targetBand.toFixed(1)}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <button
              onClick={toggleTheme}
              type="button"
              className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-white/5 border border-white/10 rounded-xl text-xs font-semibold text-white/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              {theme === "light" ? (
                <>
                  <Moon className="w-4 h-4 text-indigo-500" />
                  <span>深色模式</span>
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span>浅色模式</span>
                </>
              )}
            </button>
            <button
              onClick={() => {
                setNameInput(settings.displayName);
                setTargetInput(settings.targetBand);
                setShowSettingsModal(true);
              }}
              type="button"
              className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-white/5 border border-white/10 rounded-xl text-xs font-semibold text-white/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <SettingsIcon className="w-4 h-4 text-white/60" />
              设置与管理
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0 z-10">
        {/* Mobile Header */}
        <header className="md:hidden bg-black/60 backdrop-blur-md border-b border-white/10 px-4 py-3 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-tr from-indigo-600 to-cyan-400 text-white p-1.5 rounded-md">
              <Award className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-base text-white tracking-tight">IELTS Mastery</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              type="button"
              className="p-1.5 hover:bg-white/10 rounded-full border border-white/10 text-white/80 cursor-pointer"
              title="切换主题"
            >
              {theme === "light" ? (
                <Moon className="w-4 h-4 text-indigo-500" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400" />
              )}
            </button>
            <div className="flex items-center gap-1 bg-white/5 border border-white/10 px-2.5 py-1 rounded-full text-xs font-bold text-amber-500">
              <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>{stats.streak}</span>
            </div>
            <button
              onClick={() => {
                setNameInput(settings.displayName);
                setTargetInput(settings.targetBand);
                setShowSettingsModal(true);
              }}
              type="button"
              className="p-1.5 hover:bg-white/10 rounded-full border border-white/10 text-white/80 cursor-pointer"
            >
              <SettingsIcon className="w-4 h-4 text-white/50" />
            </button>
          </div>
        </header>

        {/* Content Viewport */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Bottom Navigation for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-black/80 backdrop-blur-xl border-t border-white/10 grid grid-cols-6 py-1 px-1 z-20 select-none shadow-[0_-4px_16px_rgba(0,0,0,0.4)]">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setCurrentTab(tab.id)}
              className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg transition-colors ${
                isActive ? "text-indigo-400" : "text-white/40 hover:text-white/80"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[9px] mt-1 font-medium leading-none tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* App Action Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#0a0a0e] rounded-2xl w-full max-w-md p-6 shadow-2xl border border-white/10 animate-in fade-in zoom-in-95 duration-200 text-white">
            <div className="flex items-center justify-between mb-6 pb-2 border-b border-white/5">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <SettingsIcon className="w-5 h-5 text-indigo-400" />
                个性化学习设置
              </h2>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="p-1 hover:bg-white/10 rounded-lg text-white/40 hover:text-white transition-colors"
              >
                <XButton />
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-white/40 mb-2">你的英文昵称</label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="请输入昵称..."
                  required
                  className="w-full px-4 py-2.5 border border-white/10 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white/5 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-white/40 mb-2">雅思目标分数 (Target Band)</label>
                <select
                  value={targetInput}
                  onChange={(e) => setTargetInput(Number(e.target.value))}
                  className="w-full px-4 py-2.5 border border-white/10 bg-[#0a0a0e] rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm text-white select-none cursor-pointer"
                >
                  {[5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0].map((num) => (
                    <option key={num} value={num} className="bg-[#0a0a0e]">
                      Band {num.toFixed(1)}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-white/40 mt-1.5 leading-relaxed">对标雅思官方计分板，系统将会以此分数自动计算你的练习差距。</p>
              </div>

              <div className="pt-4 border-t border-white/5 flex flex-col gap-3">
                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-all shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:shadow-[0_0_20px_rgba(79,70,229,0.4)]"
                >
                  保存设置
                </button>
                
                <div className="h-px bg-white/10 my-1" />

                <button
                  type="button"
                  onClick={handleResetData}
                  className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-bold text-red-400 border border-red-500/20 hover:bg-red-500/10 hover:border-red-500/40 transition-all"
                >
                  <Trash className="w-3.5 h-3.5" />
                  完全清空所有记录与词汇
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const XButton: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 h-5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);
