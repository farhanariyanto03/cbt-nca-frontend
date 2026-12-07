export interface MatrixStatementItem {
  id: string | number;
  statement?: string | null;
  correct?: string | boolean | null;
}

// Answer
export interface Answer {
  id: string;
  question_id: string;
  option_1: string | null;
  option_2: string | null;
  option_3: string | null;
  option_4: string | null;
  option_5: string | null;
  essay: string | null;
  correct_answer: string | null;
  matrix_data?: MatrixStatementItem[] | null;
  created_at?: string;
  updated_at?: string;
}

// Question
export type QuestionType = 'multiple_choice' | 'essay' | 'multiple_choice_complex' | 'matrix';
export type QuestionDifficulty = 'easy' | 'medium' | 'hard';

export interface Question {
  id: string;
  question_bank_id: string;
  question_type: QuestionType;
  difficulty?: QuestionDifficulty;
  question: string;
  discussion: string | null;
  answer: Answer | null;
  weight?: number | null;
  is_selected?: boolean;
  is_selected_in_exam?: boolean;
  exam_question_id?: string | null;
  pivot?: {
    weight?: number;
    question_bank_id?: string;
    exam_id?: string;
    [key: string]: any;
  };
  created_at?: string;
  updated_at?: string;
}

export interface CreateAnswerPayload {
  option_1?: string | null;
  option_2?: string | null;
  option_3?: string | null;
  option_4?: string | null;
  option_5?: string | null;
  correct_answer?: any;
  correct_answers?: string[];
  essay?: string | null;
  matrix_data?: MatrixStatementItem[] | null;
}

export interface CreateQuestionPayload {
  question_bank_id: string;
  question_type: QuestionType;
  difficulty?: QuestionDifficulty;
  question: string;
  discussion?: string | null;
  answer?: CreateAnswerPayload | null;
}

export interface ImportQuestionsPayload {
  question_bank_id: string;
  file: File;
}

export type UpdateQuestionPayload = Partial<CreateQuestionPayload>;

export interface QuestionApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
