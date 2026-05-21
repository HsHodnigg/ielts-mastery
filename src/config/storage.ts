import { Settings, StudyStats, WritingRecord, SpeakingRecord, ReadingRecord, ListeningRecord, VocabWord } from "../types";

export const STORAGE_KEYS = {
  SETTINGS: "ielts_settings",
  STUDY_STATS: "ielts_study_stats",
  WRITING_RECORDS: "ielts_writing_records",
  SPEAKING_RECORDS: "ielts_speaking_records",
  LISTENING_RECORDS: "ielts_listening_records",
  READING_RECORDS: "ielts_reading_records",
  VOCABULARY_BOOK: "ielts_vocabulary_book",
};

export const DEFAULT_SETTINGS: Settings = {
  displayName: "雅思学子",
  targetBand: 7.0,
  preferredAIProvider: "gemini",
  onboardingCompleted: false,
};

export const DEFAULT_STATS: StudyStats = {
  streak: 0,
  lastStudyDate: "",
  totalSessions: 0,
};

export function getFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultValue;
    return JSON.parse(raw) as T;
  } catch (error) {
    console.error(`Error reading from localStorage key [${key}]:`, error);
    return defaultValue;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing to localStorage key [${key}]:`, error);
  }
}

// Stats tracking helper
export function updateStreakAndStats(): StudyStats {
  const stats = getFromStorage<StudyStats>(STORAGE_KEYS.STUDY_STATS, DEFAULT_STATS);
  const today = new Date().toISOString().split("T")[0];
  
  if (stats.lastStudyDate === today) {
    // Already did work today
    return stats;
  }
  
  // Calculate yesterday date
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = yesterdayDate.toISOString().split("T")[0];
  
  let newStreak = stats.streak;
  if (stats.lastStudyDate === yesterday) {
    newStreak += 1;
  } else if (stats.lastStudyDate === "") {
    newStreak = 1;
  } else {
    // Streak broken
    newStreak = 1;
  }
  
  const updated: StudyStats = {
    streak: newStreak,
    lastStudyDate: today,
    totalSessions: stats.totalSessions + 1,
  };
  
  saveToStorage(STORAGE_KEYS.STUDY_STATS, updated);
  return updated;
}
