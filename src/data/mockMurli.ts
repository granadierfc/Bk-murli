// Types for the new normalized Murli schema

export interface MurliSection {
  id: string;
  murli_id: string;
  section_number: number;
  title: string;
  section_text: string;
  concept_tag: string | null;
  is_quick_read: boolean;
}

export interface MurliMetadata {
  id: string;
  murli_id: string;
  summary: string | null;
  keywords: string[];
  themes: string[];
  key_quotes: string[];
  reading_time_minutes: number;
}

export interface MurliTeachings {
  id: string;
  murli_id: string;
  extracted_teachings: string[];
  concept_tags: string[];
  question_prompts: string[];
}

export interface Murli {
  id: string;
  murli_date: string;
  title: string;
  language: string;
  full_text: string | null;
  is_published: boolean;
}

export interface FullMurli extends Murli {
  displayDate: string;
  sections: MurliSection[];
  quickSections: MurliSection[];
  metadata: MurliMetadata | null;
  teachings: MurliTeachings | null;
}

// Legacy compat types (still used by some components)
export interface MurliPage {
  id: number;
  title: string;
  content: string;
  isQuickRead?: boolean;
}

export interface DailyMurli {
  date: string;
  displayDate: string;
  title: string;
  subtitle: string;
  pages: MurliPage[];
  quickPages: MurliPage[];
}

export interface QACard {
  id: string;
  question: string;
  answer?: string;
  authorName: string;
  authorInitial: string;
  timestamp: string;
  isApproved: boolean;
  isAdminAnswer: boolean;
  likes: number;
  extraction?: string;
  murliDate: string;
}

export const readingStats = {
  totalReads: 42,
  currentStreak: 7,
  longestStreak: 14,
  averageReadTime: "12 min",
  todayRead: false,
  lastReadDate: "2026-03-07",
};

export const sampleQA: QACard[] = [];
