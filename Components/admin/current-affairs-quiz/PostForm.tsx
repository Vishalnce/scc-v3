"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import Select from "react-select";

type QuizManagerFormValues = {
  title: string;
  slug: string;
  alt: string;
  topic: string;
  summary: string;
  keywords: string;
  description: string;
  timeLimitBasic: number;
  timeLimitPremium: number;
};

type PostFormProps = {
  apiPath: string;
  editId?: number | null;
  onSaved?: (id: number) => void;
};

type OptionType = { value: string; label: string };

const topicOptions: OptionType[] = [
  { value: "National Affairs", label: "National Affairs" },
  { value: "Polity & Governance", label: "Polity & Governance" },
  { value: "International Affairs", label: "International Affairs" },
  { value: "Economy & Banking", label: "Economy & Banking" },
  { value: "Business & Finance", label: "Business & Finance" },
  { value: "Defence & Security", label: "Defence & Security" },
  { value: "Science & Technology", label: "Science & Technology" },
  { value: "AI & Space", label: "AI & Space" },
  { value: "Environment & Geography", label: "Environment & Geography" },
  { value: "History & Culture", label: "History & Culture" },
  { value: "Awards & Personalities", label: "Awards & Personalities" },
  { value: "Books & Events", label: "Books & Events" },
  { value: "Sports", label: "Sports" },
  { value: "Agriculture & Energy", label: "Agriculture & Energy" },
  { value: "Infrastructure & Schemes", label: "Infrastructure & Schemes" },
  { value: "Miscellaneous", label: "Miscellaneous" },
];

const emptyValues: QuizManagerFormValues = {
  title: "",
  slug: "",
  alt: "",
  topic: "",
  summary: "",
  keywords: "",
  description: "",
  timeLimitBasic: 0,
  timeLimitPremium: 0,
};

export default function PostForm({ apiPath, editId = null, onSaved }: PostFormProps) {
  const {
    register,
    reset,
    setValue,
    watch,
    handleSubmit,
    formState: { isDirty },
  } = useForm<QuizManagerFormValues>({ defaultValues: emptyValues });
  const [isLoading, setIsLoading] = useState(Boolean(editId));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<number | null>(editId);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const slugTransform = useCallback((value: string) => {
    return value
      .trim()
      .toLowerCase()
      .replace(/[^a-zA-Z\d\s]+/g, "-")
      .replace(/\s+/g, "-");
  }, []);

  const title = watch("title");
  const topic = watch("topic");
  const selectedTopic = topicOptions.find((option) => option.value === topic) ?? null;

  useEffect(() => {
    // Do not replace the existing slug while editing unless the admin changes it.
    if (!editId && title) {
      setValue("slug", slugTransform(title), { shouldValidate: true });
    }
  }, [editId, setValue, slugTransform, title]);

  useEffect(() => {
    if (!editId) {
      reset(emptyValues);
      setIsLoading(false);
      setLoadError(null);
      return;
    }

    const controller = new AbortController();

    const loadQuizManager = async () => {
      setIsLoading(true);
      setLoadError(null);

      try {
        const response = await fetch(
          `${apiPath}?id=${encodeURIComponent(editId)}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error("Could not load the current-affairs quiz");
        }

        const { quizManager } = await response.json();
        setSavedId(quizManager.id);
        reset({
          title: quizManager.title || "",
          slug: quizManager.slug || "",
          alt: quizManager.alt || "",
          topic: quizManager.topic || "",
          summary: quizManager.summary || "",
          keywords: quizManager.keywords || "",
          description: quizManager.description || "",
          timeLimitBasic: Number(quizManager.timeLimitBasic || 0),
          timeLimitPremium: Number(quizManager.timeLimitPremium || 0),
        });
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          console.error("Failed to load current-affairs quiz:", error);
          setLoadError("Could not load quiz details. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    void loadQuizManager();

    return () => controller.abort();
  }, [apiPath, editId, reset]);

  const onSubmit = async (data: QuizManagerFormValues) => {
    if (isSaving) return;

    setIsSaving(true);
    setSaveError(null);
    setSaveMessage(null);

    try {
      const isEdit = Boolean(savedId);
      const response = await fetch(apiPath, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isEdit ? { ...data, id: savedId } : data),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not save quiz details");
      }

      setSavedId(result.quizManager.id);
      onSaved?.(result.quizManager.id);
      reset({
        title: result.quizManager.title || "",
        slug: result.quizManager.slug || "",
        alt: result.quizManager.alt || "",
        topic: result.quizManager.topic || "",
        summary: result.quizManager.summary || "",
        keywords: result.quizManager.keywords || "",
        description: result.quizManager.description || "",
        timeLimitBasic: Number(result.quizManager.timeLimitBasic || 0),
        timeLimitPremium: Number(result.quizManager.timeLimitPremium || 0),
      });
      setSaveMessage(isEdit ? "Quiz details updated successfully." : "Quiz details saved successfully.");
    } catch (error) {
      console.error("Failed to save current-affairs quiz:", error);
      setSaveError(error instanceof Error ? error.message : "Could not save quiz details");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <p className="p-6 text-center text-sm text-slate-500">Loading quiz details...</p>;
  }

  if (loadError) {
    return <p className="p-6 text-center text-sm text-red-600">{loadError}</p>;
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mx-auto max-w-[95%] space-y-6 rounded-lg border border-gray-300 bg-white p-6 shadow-sm"
    >
      <div>
        <label htmlFor="title" className="mb-2 block font-semibold text-gray-700">
          Title <span className="text-red-500">*</span>
        </label>
        <input
          id="title"
          {...register("title", { required: "Title is required" })}
          className="w-full rounded-md border border-gray-300 p-2"
        />
      </div>

      <div>
        <label htmlFor="slug" className="mb-2 block font-semibold text-gray-700">
          Slug
        </label>
        <input
          id="slug"
          {...register("slug", { required: "Slug is required" })}
          className="w-full rounded-md border border-gray-300 bg-gray-100 p-2"
          readOnly={Boolean(editId)}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label htmlFor="topic-select" className="mb-2 block font-semibold text-gray-700">
            Select a topic <span className="text-red-500">*</span>
          </label>
          <Select<OptionType>
            options={topicOptions}
            value={selectedTopic}
            onChange={(option) => setValue("topic", option?.value || "", { shouldDirty: true, shouldValidate: true })}
            instanceId="topic-select"
            placeholder="Select a topic"
            className="w-full"
          />
          <input type="hidden" {...register("topic", { required: "Topic is required" })} />
        </div>
        <div>
          <label htmlFor="alt" className="mb-2 block font-semibold text-gray-700">
            Alt text
          </label>
          <input id="alt" {...register("alt")} className="w-full rounded-md border border-gray-300 p-2" />
        </div>
      </div>

      <div>
        <label htmlFor="summary" className="mb-2 block font-semibold text-gray-700">
          Summary
        </label>
        <textarea id="summary" rows={4} {...register("summary")} className="w-full rounded-md border border-gray-300 p-2" />
      </div>

      <div>
        <label htmlFor="keywords" className="mb-2 block font-semibold text-gray-700">
          Keywords
        </label>
        <input id="keywords" {...register("keywords")} className="w-full rounded-md border border-gray-300 p-2" />
      </div>

      <div>
        <label htmlFor="description" className="mb-2 block font-semibold text-gray-700">
          Description
        </label>
        <textarea id="description" rows={4} {...register("description")} className="w-full rounded-md border border-gray-300 p-2" />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label htmlFor="timeLimitBasic" className="mb-2 block font-semibold text-gray-700">
            Basic quiz time limit
          </label>
          <input
            id="timeLimitBasic"
            type="number"
            min="0"
            {...register("timeLimitBasic", { valueAsNumber: true })}
            className="w-full rounded-md border border-gray-300 p-2"
          />
        </div>
        <div>
          <label htmlFor="timeLimitPremium" className="mb-2 block font-semibold text-gray-700">
            Premium quiz time limit
          </label>
          <input
            id="timeLimitPremium"
            type="number"
            min="0"
            {...register("timeLimitPremium", { valueAsNumber: true })}
            className="w-full rounded-md border border-gray-300 p-2"
          />
        </div>
      </div>

      {isDirty && (
        <p className="text-right text-xs text-amber-600">Unsaved changes</p>
      )}

      {saveError && <p className="text-sm text-red-600">{saveError}</p>}
      {saveMessage && <p className="text-sm text-green-600">{saveMessage}</p>}

      <button
        type="submit"
        disabled={isSaving}
        className="rounded-md bg-green-600 px-6 py-2 text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-green-400"
      >
        {isSaving ? "Saving..." : savedId ? "Update" : "Save"}
      </button>
    </form>
  );
}
