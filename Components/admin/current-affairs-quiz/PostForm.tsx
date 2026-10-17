"use client";

import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import Select from "react-select";
import { useForm } from "react-hook-form";

type PostType = {
  id: string;
  title: string;
  topic: string;
  timeLimit: number;
  keywords: string;
  description: string;
};

type FormData = {
  title: string;
  topic: string;
  timeLimit: number;
  keywords: string;
  description: string;
};

type OptionType = {
  value: string;
  label: string;
};

type PostFormProps = {
  post?: PostType | null;
  setPostId: Dispatch<SetStateAction<string | null>>;
};

const options: OptionType[] = [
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

export default function PostForm({
  post,
  setPostId,
}: PostFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  const [selectedOption, setSelectedOption] =
    useState<OptionType | null>(null);

  const [savedPostId, setSavedPostId] = useState<string | null>(
    post?.id ?? null
  );

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      title: "",
      topic: "",
      timeLimit: 15,
      keywords: "",
      description: "",
    },
  });

  // Populate the form when editing an existing quiz post.
  useEffect(() => {
    reset({
      title: post?.title ?? "",
      topic: post?.topic ?? "",
      timeLimit: post?.timeLimit ?? 15,
      keywords: post?.keywords ?? "",
      description: post?.description ?? "",
    });

    setSavedPostId(post?.id ?? null);

    setSelectedOption(
      post?.topic
        ? options.find((option) => option.value === post.topic) ?? {
            value: post.topic,
            label: post.topic,
          }
        : null
    );

    // Keep the parent component's ID synchronized when editing.
    setPostId(post?.id ?? null);
  }, [post, reset, setPostId]);

  const handleTopicChange = (option: OptionType | null) => {
    setSelectedOption(option);

    setValue("topic", option?.value ?? "", {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const onSubmit = async (data: FormData) => {
    if (isLoading) return;

    setIsLoading(true);

    try {
      const id = savedPostId ?? post?.id ?? null;

      const method = id ? "PATCH" : "POST";

      const payload = id
        ? { id, ...data }
        : data;

      const response = await fetch("/api/en/current-affairs-quiz/admin", {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

  const responseText = await response.text();

let result;

try {
  result = JSON.parse(responseText);
} catch {
  console.error("API response:", responseText);

  throw new Error(
    `API returned HTML instead of JSON. HTTP status: ${response.status}`
  );
}

if (!response.ok) {
  throw new Error(
    result?.error ?? "Failed to save quiz post."
  );
}

      if (!response.ok) {
        throw new Error(
          result?.error ?? "Failed to save quiz post."
        );
      }

      const savedPost = result.post as PostType | undefined;

      if (!savedPost?.id) {
        throw new Error(
          "The API did not return the saved quiz post ID."
        );
      }

      // UUID is a string, so it matches the parent's state type.
      setSavedPostId(savedPost.id);
      setPostId(savedPost.id);

      alert(
        method === "POST"
          ? "Quiz post created successfully! You can now add questions."
          : "Quiz post updated successfully!"
      );
    } catch (error) {
      console.error("Error saving quiz post:", error);

      alert(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mx-auto max-w-[95%] space-y-6 rounded-lg border border-gray-300 bg-white p-6 shadow-sm"
    >
      <h2 className="text-xl font-semibold text-gray-800">
        {savedPostId
          ? "Edit Current Affairs Quiz"
          : "Create Current Affairs Quiz"}
      </h2>

      {/* Quiz title */}
      <div>
        <label
          htmlFor="title"
          className="mb-2 block font-semibold text-gray-700"
        >
          Quiz Title <span className="text-red-500">*</span>
        </label>

        <input
          id="title"
          {...register("title", {
            required: "Quiz title is required",
            validate: (value) =>
              value.trim().length > 0 ||
              "Quiz title cannot be empty",
          })}
          placeholder="Enter quiz title"
          className="w-full rounded-md border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {errors.title && (
          <p className="mt-1 text-sm text-red-500">
            {errors.title.message}
          </p>
        )}
      </div>

      {/* Topic */}
      <div>
        <label
          htmlFor="topic"
          className="mb-2 block font-semibold text-gray-700"
        >
          Topic <span className="text-red-500">*</span>
        </label>

        <Select<OptionType>
          inputId="topic"
          instanceId="quiz-topic-select"
          options={options}
          value={selectedOption}
          onChange={handleTopicChange}
          placeholder="Select a topic"
          className="w-full"
          isClearable
        />

        <input
          type="hidden"
          {...register("topic", {
            required: "Please select a topic",
          })}
        />

        {errors.topic && (
          <p className="mt-1 text-sm text-red-500">
            {errors.topic.message}
          </p>
        )}
      </div>

      {/* Time limit */}
      <div>
        <label
          htmlFor="timeLimit"
          className="mb-2 block font-semibold text-gray-700"
        >
          Time Limit (minutes){" "}
          <span className="text-red-500">*</span>
        </label>

        <input
          id="timeLimit"
          type="number"
          min={1}
          step={1}
          {...register("timeLimit", {
            required: "Time limit is required",
            valueAsNumber: true,
            min: {
              value: 1,
              message: "Time limit must be at least 1 minute",
            },
            validate: (value) =>
              Number.isFinite(value) ||
              "Enter a valid time limit",
          })}
          className="w-full rounded-md border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {errors.timeLimit && (
          <p className="mt-1 text-sm text-red-500">
            {errors.timeLimit.message}
          </p>
        )}
      </div>

      {/* Keywords */}
      <div>
        <label
          htmlFor="keywords"
          className="mb-2 block font-semibold text-gray-700"
        >
          Keywords (comma-separated){" "}
          <span className="text-red-500">*</span>
        </label>

        <input
          id="keywords"
          {...register("keywords", {
            required: "Keywords are required",
            validate: (value) =>
              value.trim().length > 0 ||
              "Keywords cannot be empty",
          })}
          placeholder="SSC, current affairs, polity"
          className="w-full rounded-md border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {errors.keywords && (
          <p className="mt-1 text-sm text-red-500">
            {errors.keywords.message}
          </p>
        )}
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="description"
          className="mb-2 block font-semibold text-gray-700"
        >
          Description <span className="text-red-500">*</span>
        </label>

        <textarea
          id="description"
          {...register("description", {
            required: "Description is required",
            validate: (value) =>
              value.trim().length > 0 ||
              "Description cannot be empty",
          })}
          placeholder="Describe this quiz"
          rows={4}
          className="w-full rounded-md border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {errors.description && (
          <p className="mt-1 text-sm text-red-500">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className={`rounded-md px-6 py-3 text-white transition ${
          isLoading
            ? "cursor-not-allowed bg-green-400"
            : "bg-green-600 hover:bg-green-700"
        }`}
      >
        {isLoading
          ? "Saving..."
          : savedPostId
            ? "Update Quiz"
            : "Create Quiz"}
      </button>
    </form>
  );
}