import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useForm, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { showErrorToast } from "@/components/ui/sweet-alert";
import {
  questionSchema,
  type QuestionFormValues,
} from "../../schemas/question.schema";
import type { Question, QuestionType } from "../../types/question.types";

import { QuestionTypeSelector } from "./QuestionTypeSelector";
import { QuestionContentField } from "./QuestionContentField";
import { SingleChoiceFields } from "./SingleChoiceFields";
import { ComplexChoiceFields } from "./ComplexChoiceFields";
import { MatrixChoiceFields, type MatrixRowItem } from "./MatrixChoiceFields";
import { EssayField } from "./EssayField";
import { DiscussionField } from "./DiscussionField";
import { getFirstErrorMessage } from "../../constants/question.constants";

export interface QuestionFormProps {
  questionBankId: string;
  initialData?: Question | null;
  onSubmit: (values: QuestionFormValues) => void;
  isPending: boolean;
  isEditMode?: boolean;
  backUrl?: string;
}

export function QuestionForm({
  questionBankId,
  initialData,
  onSubmit,
  isPending,
  isEditMode = false,
  backUrl,
}: QuestionFormProps) {
  const defaultBackUrl = backUrl || `/operasional/question-bank/${questionBankId}`;

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<QuestionFormValues>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      question_bank_id: questionBankId,
      question_type: "multiple_choice",
      difficulty: "medium",
      question: "",
      discussion: "",
      answer: {
        option_1: "",
        option_2: "",
        option_3: "",
        option_4: "",
        option_5: "",
        correct_answer: "option_1",
        essay: "",
        matrix_data: null,
      },
    },
  });

  const questionType = watch("question_type");
  const difficulty = watch("difficulty") || "medium";
  const selectedCorrectAnswer = watch("answer.correct_answer");

  // State bantuan untuk checkbox pilihan ganda kompleks
  const [complexCorrectKeys, setComplexCorrectKeys] = useState<string[]>(["option_1"]);

  // State baris matriks (default 2 baris: Benar dan Salah)
  const [matrixRows, setMatrixRows] = useState<MatrixRowItem[]>([
    { id: 1, statement: "Benar", correct: "true" },
    { id: 2, statement: "Salah", correct: "false" },
  ]);

  useEffect(() => {
    if (initialData) {
      const qType = initialData.question_type || "multiple_choice";

      // Parse correct answers for complex
      let complexKeys: string[] = ["option_1"];
      const rawCorrect = initialData.answer?.correct_answer;
      if (Array.isArray(rawCorrect)) {
        complexKeys = rawCorrect;
      } else if (typeof rawCorrect === "string" && rawCorrect.trim() !== "") {
        try {
          const parsed = JSON.parse(rawCorrect);
          complexKeys = Array.isArray(parsed) ? parsed : [rawCorrect];
        } catch {
          complexKeys = rawCorrect.split(",").map((s) => s.trim()).filter(Boolean);
        }
      }

      // Normalize complex keys (e.g. "A" -> "option_1", "1" -> "option_1")
      const normalizedComplexKeys = complexKeys.map((k) => {
        if (k.startsWith("option_")) return k;
        if (k === "A" || k === "1" || k === "0") return "option_1";
        if (k === "B" || k === "2") return "option_2";
        if (k === "C" || k === "3") return "option_3";
        if (k === "D" || k === "4") return "option_4";
        if (k === "E" || k === "5") return "option_5";
        return k;
      });
      setComplexCorrectKeys(normalizedComplexKeys);

      // Parse matrix rows (strictly 2 rows)
      const rawMatrix = (initialData.answer)?.matrix_data;
      let mRows: MatrixRowItem[] = [
        { id: 1, statement: "Benar", correct: "true" },
        { id: 2, statement: "Salah", correct: "false" },
      ];
      if (Array.isArray(rawMatrix) && rawMatrix.length >= 2) {
        mRows = [
          {
            id: rawMatrix[0].id || 1,
            statement: rawMatrix[0].statement || "Benar",
            correct:
              String(rawMatrix[0].correct || "true").toLowerCase() === "true" || rawMatrix[0].correct === "benar"
                ? "true"
                : "false",
          },
          {
            id: rawMatrix[1].id || 2,
            statement: rawMatrix[1].statement || "Salah",
            correct:
              String(rawMatrix[1].correct || "").toLowerCase() === "true" || rawMatrix[1].correct === "benar"
                ? "true"
                : "false",
          },
        ];
        if (mRows[0].correct !== "true" && mRows[1].correct !== "true") {
          mRows[0].correct = "true";
        }
      }
      setMatrixRows(mRows);

      reset({
        question_bank_id: initialData.question_bank_id || questionBankId,
        question_type: qType,
        difficulty: initialData.difficulty || "medium",
        question: initialData.question || "",
        discussion: initialData.discussion || "",
        answer: {
          option_1: initialData.answer?.option_1 || "",
          option_2: initialData.answer?.option_2 || "",
          option_3: initialData.answer?.option_3 || "",
          option_4: initialData.answer?.option_4 || "",
          option_5: initialData.answer?.option_5 || "",
          correct_answer:
            qType === "multiple_choice_complex"
              ? normalizedComplexKeys
              : initialData.answer?.correct_answer || "option_1",
          essay: initialData.answer?.essay || "",
          matrix_data: qType === "matrix" ? mRows : null,
        },
      });
    } else {
      setValue("question_bank_id", questionBankId);
    }
  }, [initialData, questionBankId, reset, setValue]);

  const handleSelectType = (type: QuestionType) => {
    setValue("question_type", type, { shouldValidate: false });
    if (type === "multiple_choice_complex") {
      setValue(
        "answer.correct_answer",
        complexCorrectKeys.length > 0 ? complexCorrectKeys : ["option_1"],
        { shouldValidate: false }
      );
      setValue("answer.matrix_data", null, { shouldValidate: false });
    } else if (type === "matrix") {
      const rows =
        matrixRows.length === 2 && matrixRows[0].statement && matrixRows[1].statement
          ? matrixRows
          : [
              { id: 1, statement: "Benar", correct: "true" },
              { id: 2, statement: "Salah", correct: "false" },
            ];
      setMatrixRows(rows);
      setValue("answer.matrix_data", rows, { shouldValidate: true });
    } else if (type === "multiple_choice") {
      setValue("answer.correct_answer", "option_1", { shouldValidate: false });
      setValue("answer.matrix_data", null, { shouldValidate: false });
    } else {
      setValue("answer.matrix_data", null, { shouldValidate: false });
    }
  };

  const handleSelectSingleKey = (key: string) => {
    setValue("answer.correct_answer", key, { shouldValidate: true });
  };

  const handleToggleComplexKey = (key: string) => {
    let updated: string[];
    if (complexCorrectKeys.includes(key)) {
      updated = complexCorrectKeys.filter((k) => k !== key);
    } else {
      updated = [...complexCorrectKeys, key];
    }
    setComplexCorrectKeys(updated);
    setValue("answer.correct_answer", updated, { shouldValidate: true });
  };

  const handleMatrixStatementChange = (index: number, text: string) => {
    const updated = [...matrixRows];
    updated[index] = { ...updated[index], statement: text };
    setMatrixRows(updated);
    setValue("answer.matrix_data", updated, { shouldValidate: true });
  };

  const handleSetMatrixCorrectRow = (selectedIdx: number) => {
    const updated = matrixRows.map((r, i) => ({
      ...r,
      correct: i === selectedIdx ? "true" : "false",
    }));
    setMatrixRows(updated);
    setValue("answer.matrix_data", updated, { shouldValidate: true });
  };

  const handleFormSubmit = (data: QuestionFormValues) => {
    const payload: QuestionFormValues = {
      ...data,
      question_bank_id: questionBankId,
    };

    const answer = data.answer;

    if (data.question_type === "multiple_choice") {
      payload.answer = {
        option_1: answer?.option_1 || null,
        option_2: answer?.option_2 || null,
        option_3: answer?.option_3 || null,
        option_4: answer?.option_4 || null,
        option_5: answer?.option_5 || null,
        correct_answer: answer?.correct_answer || null,
        essay: null,
        matrix_data: null,
      };
    } else if (data.question_type === "multiple_choice_complex") {
      const finalComplexKeys = Array.isArray(answer?.correct_answer)
        ? (answer?.correct_answer as string[])
        : complexCorrectKeys;
      payload.answer = {
        option_1: answer?.option_1 || null,
        option_2: answer?.option_2 || null,
        option_3: answer?.option_3 || null,
        option_4: answer?.option_4 || null,
        option_5: answer?.option_5 || null,
        correct_answer: JSON.stringify(finalComplexKeys),
        essay: null,
        matrix_data: null,
      };
    } else if (data.question_type === "matrix") {
      payload.answer = {
        option_1: null,
        option_2: null,
        option_3: null,
        option_4: null,
        option_5: null,
        correct_answer: null,
        essay: null,
        matrix_data: matrixRows,
      };
    } else {
      // essay
      payload.answer = {
        option_1: null,
        option_2: null,
        option_3: null,
        option_4: null,
        option_5: null,
        correct_answer: null,
        essay: answer?.essay || null,
        matrix_data: null,
      };
    }

    onSubmit(payload);
  };

  const onInvalid = (formErrors: FieldErrors<QuestionFormValues>) => {
    console.warn("QuestionForm validation errors:", formErrors);

    const firstMsg =
      getFirstErrorMessage(formErrors) ||
      "Mohon lengkapi seluruh kolom wajib sebelum menyimpan.";

    showErrorToast(firstMsg);
  };

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit, onInvalid)}
      noValidate
      className="flex flex-col gap-6"
    >
      {/* 1. Tipe & Tingkat Kesulitan Soal Selector */}
      <QuestionTypeSelector
        value={questionType}
        onChange={handleSelectType}
        difficulty={difficulty}
        onDifficultyChange={(d) => setValue("difficulty", d, { shouldValidate: true })}
      />

      {/* 2. Pertanyaan (Question Content / Stimulus) */}
      <QuestionContentField control={control} error={errors.question?.message} />

      {/* 3. Jawaban Soal Berdasarkan Tipe */}
      {questionType === "multiple_choice" && (
        <SingleChoiceFields
          control={control}
          errors={errors}
          selectedKey={selectedCorrectAnswer as string}
          onSelectKey={handleSelectSingleKey}
        />
      )}

      {questionType === "multiple_choice_complex" && (
        <ComplexChoiceFields
          control={control}
          errors={errors}
          complexKeys={complexCorrectKeys}
          onToggleKey={handleToggleComplexKey}
        />
      )}

      {questionType === "matrix" && (
        <MatrixChoiceFields
          rows={matrixRows}
          errors={errors}
          onStatementChange={handleMatrixStatementChange}
          onSetCorrectRow={handleSetMatrixCorrectRow}
        />
      )}

      {questionType === "essay" && (
        <EssayField control={control} error={errors.answer?.essay?.message} />
      )}

      {/* 4. Pembahasan Soal (Opsional) */}
      <DiscussionField control={control} error={errors.discussion?.message} />

      {/* Action Footer */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <Link
          to={defaultBackUrl}
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
        >
          Batal
        </Link>
        <Button
          type="submit"
          disabled={isPending}
          className="rounded-xl gap-2 py-4.5 bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Menyimpan...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {isEditMode ? "Simpan Perubahan" : "Simpan Butir Soal"}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
