"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import ImageUpload from "@/Components/admin/common-component/quiz-question/ImageUpload";
import Editor from "@/Components/admin/editor-page";

type Props = {
  id: number | null;
  apiPath: string;
  onSuccess: () => void;
  quesId: string | null;
  setQuesId: (id: string | null) => void;
};

type Option = { id: number; text: string; image: string | null };
type Content = {
  questionText: string;
  questionImage: string | null;
  options: Option[];
  solution: string;
};
type Values = {
  english: Content;
  hindi: Content;
  correctOption: number;
  marksPositive: number;
  marksNegative: number;
  level: "EASY" | "MEDIUM" | "HARD";
};

const emptyContent = (): Content => ({
  questionText: "",
  questionImage: null,
  options: [1, 2, 3, 4].map((id) => ({ id, text: "", image: null })),
  solution: "",
});

const emptyValues = (): Values => ({
  english: emptyContent(),
  hindi: emptyContent(),
  correctOption: 1,
  marksPositive: 1,
  marksNegative: 0,
  level: "EASY",
});

const isEmpty = (content: Content) =>
  !content.questionText.trim() &&
  !content.questionImage &&
  !content.solution.trim() &&
  content.options.every((option) => !option.text.trim() && !option.image);

export default function QuestionForm({
  id,
  apiPath,
  onSuccess,
  quesId,
  setQuesId,
}: Props) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { isSubmitting },
  } = useForm<Values>({
    defaultValues: emptyValues(),
  });

  useEffect(() => {
    if (!quesId) {
      reset(emptyValues());
      return;
    }

    fetch(`${apiPath}?quesId=${encodeURIComponent(quesId)}`)
      .then((response) => response.json())
      .then((question) =>
        reset({
          english: question.english || emptyContent(),
          hindi: question.hindi || emptyContent(),
          correctOption: question.correctOption ?? 1,
          marksPositive: Number(question.marksPositive ?? 1),
          marksNegative: Number(question.marksNegative ?? 0),
          level: question.level || "EASY",
        }),
      )
      .catch(console.error);
  }, [apiPath, quesId, reset]);

  const saveQuestion = async (values: Values) => {
    if (!id) return alert("Save the quiz before adding a question.");

    const data = {
      ...values,
      parentId: Number(id),
      hindi: isEmpty(values.hindi) ? null : values.hindi,
      ...(quesId ? { quesId } : {}),
    };
    const response = await fetch(apiPath, {
      method: quesId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    console.log("Response:", response);

    if (!response.ok) return alert("Could not save the question.");
    reset(emptyValues());
    setQuesId(null);
    onSuccess();
  };

  return (
    <form
      onSubmit={handleSubmit(saveQuestion)}
      className="space-y-6 rounded-xl border bg-white p-6"
    >
      <h2 className="text-xl font-semibold">
        {quesId ? "Edit Question" : "Add Question"}
      </h2>

      {(["english", "hindi"] as const).map((language) => (
        <section key={language} className="space-y-4 rounded-lg border p-4">
          <h3 className="font-semibold capitalize">
            {language} {language === "hindi" && "(optional)"}
          </h3>
          <textarea
            {...register(`${language}.questionText`)}
            placeholder={`${language} question text`}
            className="w-full rounded border p-2"
          />

          <ImageUpload
            label={`${language} question image`}
            placeholder="Upload image"
            value={watch(`${language}.questionImage`)}
            onChange={(url) => setValue(`${language}.questionImage`, url)}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            {[0, 1, 2, 3].map((index) => (
              <div key={index} className="space-y-2 rounded border p-3">
                <p className="font-medium">Option {index + 1}</p>
                <input
                  type="hidden"
                  {...register(`${language}.options.${index}.id`, {
                    valueAsNumber: true,
                  })}
                  value={index + 1}
                />
                <input
                  {...register(`${language}.options.${index}.text`)}
                  placeholder="Option text"
                  className="w-full rounded border p-2"
                />
                <ImageUpload
                  label={`Option ${index + 1} image`}
                  placeholder="Upload image"
                  value={watch(`${language}.options.${index}.image`)}
                  onChange={(url) =>
                    setValue(`${language}.options.${index}.image`, url)
                  }
                />
              </div>
            ))}
          </div>

          <div>
            <p className="mb-2 text-sm font-medium">{language} solution</p>
            <Editor
              value={watch(`${language}.solution`)}
              onSync={({ html }) => setValue(`${language}.solution`, html)}
              setIsEditorChange={() => undefined}
            />
          </div>
        </section>
      ))}

      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          Correct option
          <select
            {...register("correctOption", { valueAsNumber: true })}
            className="mt-1 w-full rounded border p-2"
          >
            {[1, 2, 3, 4].map((option) => (
              <option key={option} value={option}>
                Option {option}
              </option>
            ))}
          </select>
        </label>
        <label>
          Level
          <select
            {...register("level")}
            className="mt-1 w-full rounded border p-2"
          >
            <option value="EASY">Easy</option>
            <option value="MEDIUM">Medium</option>
            <option value="HARD">Hard</option>
          </select>
        </label>
        <label>
          Positive marks
          <input
            type="number"
            step="0.01"
            {...register("marksPositive", { valueAsNumber: true })}
            className="mt-1 w-full rounded border p-2"
          />
        </label>
        <label>
          Negative marks
          <input
            type="number"
            step="0.001"
            {...register("marksNegative", { valueAsNumber: true })}
            className="mt-1 w-full rounded border p-2"
          />
        </label>
      </div>

      <div className="flex gap-3">
        <button
          disabled={isSubmitting}
          type="submit"
          className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {isSubmitting
            ? "Saving..."
            : quesId
              ? "Update Question"
              : "Add Question"}
        </button>
        {quesId && (
          <button
            type="button"
            onClick={() => {
              reset(emptyValues());
              setQuesId(null);
            }}
            className="rounded border px-4 py-2"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
