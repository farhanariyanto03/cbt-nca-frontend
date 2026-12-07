export interface ProcessedOption {
  key: "option_1" | "option_2" | "option_3" | "option_4" | "option_5" | string;
  label: "A" | "B" | "C" | "D" | "E" | string;
  textHtml: string;
}

export interface MatrixRowItem {
  id: string | number;
  statement: string;
  correct?: "true" | "false" | boolean | null;
}

export interface ProcessedQuestion {
  id: string;
  number: number;
  questionType: "multiple_choice" | "essay" | "multiple_choice_complex" | "matrix";
  weight: number;
  questionBankName?: string;
  questionHtml: string;
  options: ProcessedOption[];
  matrixData?: MatrixRowItem[];
}
