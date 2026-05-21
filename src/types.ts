export interface Settings {
  displayName: string;
  targetBand: number; // e.g. 7.0
  preferredAIProvider: string;
  onboardingCompleted: boolean;
}

export interface StudyStats {
  streak: number;
  lastStudyDate: string; // "YYYY-MM-DD"
  totalSessions: number;
}

export interface WritingRecord {
  id: string;
  taskType: 'task1' | 'task2';
  question: string;
  essay: string;
  wordCount: number;
  durationSec: number;
  mode: 'practice' | 'exam';
  bandOverall: number;
  bandTaskResponse: number;
  bandCoherence: number;
  bandLexical: number;
  bandGrammar: number;
  feedback: any; // Raw evaluation result or schema object
  mistakeTags: string[];
  provider: string;
  model: string;
  createdAt: string;
}

export interface SpeakingRecord {
  id: string;
  part: 'part1' | 'part2' | 'part3' | 'full';
  mode: 'exam' | 'free';
  topic: string;
  transcript: string;
  durationSec: number;
  feedback: any;
  bandEstimate: number;
  mistakeTags: string[];
  provider: string;
  model: string;
  createdAt: string;
}

export interface ReadingQuestion {
  id: number;
  type: 'tfng' | 'fill_blank' | 'multiple_choice';
  statement?: string; // used for tfng
  question?: string;  // used for blank fills or choice questions
  options?: string[]; // options for choices
  answer: string;
  explanation: string;
  paragraphRef: number;
}

export interface ReadingPassage {
  id: string;
  source: string;
  passageNumber: number;
  title: string;
  passage: string;
  questions: ReadingQuestion[];
}

export interface ReadingRecord {
  id: string;
  passageId: string;
  passageTitle: string;
  passageSource: string;
  mode: 'practice' | 'exam';
  durationSec: number;
  correctCount: number;
  totalCount: number;
  answers: Record<number, string>; // questionId -> user response
  mistakeTags: string[];
  createdAt: string;
}

export interface ListeningQuestion {
  id: number;
  type: 'fill_blank' | 'multiple_choice';
  question: string;
  options?: string[];
  answer: string;
  timestampHint: string;
}

export interface ListeningSection {
  id: string;
  source: string;
  section: number;
  title: string;
  audioFile: string;
  transcript: string;
  questions: ListeningQuestion[];
}

export interface ListeningRecord {
  id: string;
  sectionId: string;
  title: string;
  source: string;
  mode: 'practice' | 'exam';
  durationSec: number;
  correctCount: number;
  totalCount: number;
  answers: Record<number, string>;
  mistakeTags: string[];
  createdAt: string;
}

export interface VocabWord {
  id: string;
  word: string;
  definition: string;
  exampleSentences: string[];
  collocations: string[];
  source: string;
  masteryLevel: 0 | 1 | 2; // 0: learning, 1: familiar, 2: mastered
  easeFactor: number;
  intervalDays: number;
  reviewCount: number;
  lastReviewedAt: string | null;
  nextReviewAt: string;
  createdAt: string;
}
