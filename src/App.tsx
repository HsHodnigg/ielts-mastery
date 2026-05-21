import React, { useState } from "react";
import { StudyProvider } from "./context/StudyContext";
import { AppShell } from "./components/layout/AppShell";
import { DashboardPage } from "./components/dashboard/DashboardPage";
import { WritingPage } from "./components/writing/WritingPage";
import { SpeakingPage } from "./components/speaking/SpeakingPage";
import { ListeningPage } from "./components/listening/ListeningPage";
import { ReadingPage } from "./components/reading/ReadingPage";
import { VocabPage } from "./components/vocabulary/VocabPage";

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>("dashboard");

  const renderContent = () => {
    switch (currentTab) {
      case "dashboard":
        return <DashboardPage />;
      case "writing":
        return <WritingPage />;
      case "speaking":
        return <SpeakingPage />;
      case "listening":
        return <ListeningPage />;
      case "reading":
        return <ReadingPage />;
      case "vocabulary":
        return <VocabPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <StudyProvider>
      <AppShell currentTab={currentTab} setCurrentTab={setCurrentTab}>
        {renderContent()}
      </AppShell>
    </StudyProvider>
  );
}
