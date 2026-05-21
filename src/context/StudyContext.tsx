import React, { createContext, useContext, useState, useEffect } from "react";
import { Settings, StudyStats, WritingRecord, SpeakingRecord, ReadingRecord, ListeningRecord, VocabWord } from "../types";
import { STORAGE_KEYS, DEFAULT_SETTINGS, DEFAULT_STATS, getFromStorage, saveToStorage, updateStreakAndStats } from "../config/storage";

interface StudyContextType {
  settings: Settings;
  stats: StudyStats;
  writingRecords: WritingRecord[];
  speakingRecords: SpeakingRecord[];
  readingRecords: ReadingRecord[];
  listeningRecords: ListeningRecord[];
  vocabWords: VocabWord[];
  setSettings: (settings: Settings) => void;
  setStats: (stats: StudyStats) => void;
  addWritingRecord: (record: Omit<WritingRecord, "id" | "createdAt">) => WritingRecord;
  addSpeakingRecord: (record: Omit<SpeakingRecord, "id" | "createdAt">) => SpeakingRecord;
  addReadingRecord: (record: Omit<ReadingRecord, "id" | "createdAt">) => ReadingRecord;
  addListeningRecord: (record: Omit<ListeningRecord, "id" | "createdAt">) => ListeningRecord;
  addVocabWord: (word: string, definition: string, collocations: string[], exampleSentences: string[], source: string) => void;
  updateReviewVocab: (id: string, score: number) => void; // score: 0 to 5
  completeSession: () => void;
  clearAllData: () => void;
}

const StudyContext = createContext<StudyContextType | undefined>(undefined);

export const StudyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettingsState] = useState<Settings>(DEFAULT_SETTINGS);
  const [stats, setStatsState] = useState<StudyStats>(DEFAULT_STATS);
  const [writingRecords, setWritingRecords] = useState<WritingRecord[]>([]);
  const [speakingRecords, setSpeakingRecords] = useState<SpeakingRecord[]>([]);
  const [readingRecords, setReadingRecords] = useState<ReadingRecord[]>([]);
  const [listeningRecords, setListeningRecords] = useState<ListeningRecord[]>([]);
  const [vocabWords, setVocabWords] = useState<VocabWord[]>([]);

  // Initialize from localStorage
  useEffect(() => {
    setSettingsState(getFromStorage<Settings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS));
    setStatsState(getFromStorage<StudyStats>(STORAGE_KEYS.STUDY_STATS, DEFAULT_STATS));
    setWritingRecords(getFromStorage<WritingRecord[]>(STORAGE_KEYS.WRITING_RECORDS, []));
    setSpeakingRecords(getFromStorage<SpeakingRecord[]>(STORAGE_KEYS.SPEAKING_RECORDS, []));
    setReadingRecords(getFromStorage<ReadingRecord[]>(STORAGE_KEYS.READING_RECORDS, []));
    setListeningRecords(getFromStorage<ListeningRecord[]>(STORAGE_KEYS.LISTENING_RECORDS, []));
    setVocabWords(getFromStorage<VocabWord[]>(STORAGE_KEYS.VOCABULARY_BOOK, []));
  }, []);

  const setSettings = (newSettings: Settings) => {
    setSettingsState(newSettings);
    saveToStorage(STORAGE_KEYS.SETTINGS, newSettings);
  };

  const setStats = (newStats: StudyStats) => {
    setStatsState(newStats);
    saveToStorage(STORAGE_KEYS.STUDY_STATS, newStats);
  };

  const addWritingRecord = (recordData: Omit<WritingRecord, "id" | "createdAt">) => {
    const newRecord: WritingRecord = {
      ...recordData,
      id: "wr_" + Math.random().toString(36).substring(2, 11),
      createdAt: new Date().toISOString(),
    };
    const updated = [newRecord, ...writingRecords];
    setWritingRecords(updated);
    saveToStorage(STORAGE_KEYS.WRITING_RECORDS, updated);
    
    // Auto trigger session statistics
    completeSession();
    return newRecord;
  };

  const addSpeakingRecord = (recordData: Omit<SpeakingRecord, "id" | "createdAt">) => {
    const newRecord: SpeakingRecord = {
      ...recordData,
      id: "sp_" + Math.random().toString(36).substring(2, 11),
      createdAt: new Date().toISOString(),
    };
    const updated = [newRecord, ...speakingRecords];
    setSpeakingRecords(updated);
    saveToStorage(STORAGE_KEYS.SPEAKING_RECORDS, updated);
    
    // Auto trigger session statistics
    completeSession();
    return newRecord;
  };

  const addReadingRecord = (recordData: Omit<ReadingRecord, "id" | "createdAt">) => {
    const newRecord: ReadingRecord = {
      ...recordData,
      id: "rd_" + Math.random().toString(36).substring(2, 11),
      createdAt: new Date().toISOString(),
    };
    const updated = [newRecord, ...readingRecords];
    setReadingRecords(updated);
    saveToStorage(STORAGE_KEYS.READING_RECORDS, updated);
    
    completeSession();
    return newRecord;
  };

  const addListeningRecord = (recordData: Omit<ListeningRecord, "id" | "createdAt">) => {
    const newRecord: ListeningRecord = {
      ...recordData,
      id: "ls_" + Math.random().toString(36).substring(2, 11),
      createdAt: new Date().toISOString(),
    };
    const updated = [newRecord, ...listeningRecords];
    setListeningRecords(updated);
    saveToStorage(STORAGE_KEYS.LISTENING_RECORDS, updated);
    
    completeSession();
    return newRecord;
  };

  const addVocabWord = (
    word: string,
    definition: string,
    collocations: string[],
    exampleSentences: string[],
    source: string
  ) => {
    // Check duplication
    const cleanedWord = word.trim().toLowerCase();
    if (vocabWords.some(v => v.word.toLowerCase() === cleanedWord)) {
      return;
    }

    const newWord: VocabWord = {
      id: "vb_" + Math.random().toString(36).substring(2, 11),
      word: word.trim(),
      definition: definition.trim(),
      exampleSentences,
      collocations,
      source,
      masteryLevel: 0,
      easeFactor: 2.5,
      intervalDays: 0,
      reviewCount: 0,
      lastReviewedAt: null,
      nextReviewAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    const updated = [newWord, ...vocabWords];
    setVocabWords(updated);
    saveToStorage(STORAGE_KEYS.VOCABULARY_BOOK, updated);
  };

  // SM-2 Spaced Repetition Algorithm
  const updateReviewVocab = (id: string, score: number) => {
    // score: 0 to 5.
    // 0: "Forgot entirely", 1: "Incorrect, but looked familiar", 2: "Incorrect, but easily recalled when seen"
    // 3: "Correct with serious difficulty", 4: "Correct with modern effort", 5: "Perfect, effortless recall"
    const updated = vocabWords.map((v) => {
      if (v.id !== id) return v;

      let { easeFactor, intervalDays, reviewCount } = v;

      if (score >= 3) {
        if (reviewCount === 0) {
          intervalDays = 1;
        } else if (reviewCount === 1) {
          intervalDays = 6;
        } else {
          intervalDays = Math.ceil(intervalDays * easeFactor);
        }
        reviewCount += 1;
      } else {
        reviewCount = 0;
        intervalDays = 1;
      }

      // Adjust ease factor
      easeFactor = easeFactor + (0.1 - (5 - score) * (0.08 + (5 - score) * 0.02));
      if (easeFactor < 1.3) easeFactor = 1.3;

      // Map review intervals to Mastery Level (0, 1, 2)
      let masteryLevel: 0 | 1 | 2 = 0;
      if (reviewCount >= 4) {
        masteryLevel = 2; // Mastered
      } else if (reviewCount >= 2) {
        masteryLevel = 1; // Familiar
      }

      const nextReview = new Date();
      nextReview.setDate(nextReview.getDate() + intervalDays);

      return {
        ...v,
        easeFactor,
        intervalDays,
        reviewCount,
        masteryLevel,
        lastReviewedAt: new Date().toISOString(),
        nextReviewAt: nextReview.toISOString(),
      };
    });

    setVocabWords(updated);
    saveToStorage(STORAGE_KEYS.VOCABULARY_BOOK, updated);
  };

  const completeSession = () => {
    const updatedStats = updateStreakAndStats();
    setStatsState(updatedStats);
  };

  const clearAllData = () => {
    localStorage.clear();
    setSettingsState(DEFAULT_SETTINGS);
    setStatsState(DEFAULT_STATS);
    setWritingRecords([]);
    setSpeakingRecords([]);
    setReadingRecords([]);
    setListeningRecords([]);
    setVocabWords([]);
  };

  return (
    <StudyContext.Provider
      value={{
        settings,
        stats,
        writingRecords,
        speakingRecords,
        readingRecords,
        listeningRecords,
        vocabWords,
        setSettings,
        setStats,
        addWritingRecord,
        addSpeakingRecord,
        addReadingRecord,
        addListeningRecord,
        addVocabWord,
        updateReviewVocab,
        completeSession,
        clearAllData,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
};

export const useStudy = () => {
  const context = useContext(StudyContext);
  if (!context) {
    throw new Error("useStudy must be used within a StudyProvider");
  }
  return context;
};
