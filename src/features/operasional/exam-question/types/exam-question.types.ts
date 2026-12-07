import type { Modul } from "@/features/master-data/modul/types/modul.type";
import type { Question } from "@/features/operasional/question-bank/types/question.types";

export interface AvailableQuestionBank {
  id: string;
  modul_id: string;
  profile_id: string;
  name: string;
  status: "public" | "draft" | string;
  modul?: Modul | null;
  questions_count: number;
  questions: Question[];
  is_selected: boolean;
  selected_questions_count: number;
  created_at?: string;
  updated_at?: string;
}

export interface AvailableQuestionBanksResponse {
  success: boolean;
  message: string;
  data: AvailableQuestionBank[];
}

export interface SyncExamQuestionBanksPayload {
  question_bank_ids: string[];
  weight: Record<string, number>;
}

export interface SyncExamQuestionBanksResponse {
  success: boolean;
  message: string;
  data?: unknown;
}
