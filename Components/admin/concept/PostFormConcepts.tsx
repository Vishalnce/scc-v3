"use client";

// import "react-datepicker/dist/react-datepicker.css";

import { useForm } from "react-hook-form";
import { useState, useCallback, useEffect } from "react";
import Select from "react-select";
import Editor from "@/Components/admin/editor-page";
import type { TocItem } from "@/Components/admin/toc";
import { extractImages } from "../shared-admin-code/ExtractHTML";
import { deleteImage } from "../shared-admin-code/DeleteURL";
import {
  categoryOptions,
  subjectOptions,
  topicOptions,
} from "@/constants/admin-quiz/options";

type OptionType = { value: string; label: string };

type PostType = {
  id?: number;
  title: string;
  slug: string;
  category?: string;
  subject?: string;
  topic: string;
  summary: string;
  keywords: string;
  description: string;
  editorHtml: string;
  timeToRead: number;
  timeLimit: number;
  timeLimitPremium: number;
  toc: string;
};

export default function Page({
  post,
  setPostId,
}: {
  post?: PostType;
  setPostId: (id: number | null) => void;
}) {
  const { register, handleSubmit, setValue, watch } = useForm<PostType>({
    defaultValues: post || {},
    shouldUseNativeValidation: true,
  });

  const [isEditorTouched, setIsEditorTouched] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<OptionType | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<OptionType | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<OptionType | null>(null);

  useEffect(() => {
    if (post) {
      setEditorData({
        html: post.editorHtml || "",
        toc: JSON.parse(post.toc || "[]"),
      });
    }
  }, [post]);

  const [editorData, setEditorData] = useState<{
    html: string;
    toc: TocItem[];
  }>({
    html: "",
    toc: [],
  });

  const title = watch("title"); // 👈 watch the title field
  const topicOptionsBySubject = selectedSubject
    ? topicOptions.filter((item) => item.subject === selectedSubject.value)
    : [];
  // const { theme } = useTheme();
  const slugTransform = useCallback((value: string) => {
    return value
      .trim()
      .toLowerCase()
      .replace(/[^a-zA-Z\d\s]+/g, "-")
      .replace(/\s+/g, "-");
  }, []);

  useEffect(() => {
    if (title) {
      const newSlug = slugTransform(title);
      setValue("slug", newSlug, { shouldValidate: true });
    }
  }, [title, slugTransform, setValue]);

  useEffect(() => {
    const category = categoryOptions.find((item) => item.value === post?.category);
    const subject = subjectOptions.find((item) => item.value === post?.subject);
    const topic = topicOptions.find(
      (item) => item.subject === post?.subject && item.value === post?.topic,
    );

    setSelectedCategory(category || null);
    setSelectedSubject(subject || null);
    setSelectedTopic(topic || null);
  }, [post]);

  const value = post?.editorHtml || "";

  const isEdit = !!post;
  const [isLoading, setIsLoading] = useState(false);
  const onSubmit = async (data: PostType) => {
    if (isLoading) return; // prevent double submit
    setIsLoading(true);
    try {
      if (!isEditorTouched && post) {
        data.editorHtml = post.editorHtml;
        data.toc = post.toc;
      }

      //  Editor touched → user manually clicked Sync Now
      if (isEditorTouched) {
        data.editorHtml = editorData.html;
        data.toc = JSON.stringify(editorData.toc);
      }

      if (post?.editorHtml !== data.editorHtml) {
        const oldImgs = extractImages(post?.editorHtml || "");
        const newImgs = extractImages(data.editorHtml || "");

        for (const img of oldImgs) {
          if (!newImgs.includes(img)) {
            await deleteImage(img);
          }
        }
      }

      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch("/api/en/concept/admin", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isEdit ? { ...data, id: post.id } : data),
      });

      const result = await res.json();

      if (res.ok) {
        setPostId(result.post.id);
        alert(result.created ? "Concept created successfully!" : "Concept updated successfully!");
      } else {
        alert(result.error || "Failed to save concept");
      }
    } catch (err) {
      console.error(err);
      alert("Error submitting");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setValue("editorHtml", editorData.html);
    setValue("toc", JSON.stringify(editorData.toc));
  }, [editorData, setValue]);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6 p-6 max-w-[95%] mx-auto bg-white border border-gray-300 rounded-lg shadow-sm"
    >
      <div>
        <label
          htmlFor="title"
          className="block mb-2 font-semibold text-gray-700"
        >
          Title <span className="text-red-500"> *</span>
        </label>
        <input
          id="title"
          {...register("title", { required: "Title is required" })}
          placeholder="Title"
          className="border border-gray-300 p-2 w-full rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          type="text"
        />
      </div>

      <div>
        <label
          htmlFor="slug"
          className="block mb-2 font-semibold text-gray-700"
        >
          Slug
        </label>
        <input
          id="slug"
          {...register("slug", { required: true })}
          placeholder="Slug"
          className="border border-gray-300 p-2 w-full rounded-md bg-gray-100 cursor-not-allowed focus:outline-none"
          readOnly
          type="text"
        />
      </div>

      <div>
        <label
          htmlFor="category-select"
          className="block mb-2 font-semibold text-gray-700"
        >
          Category <span className="text-red-500"> *</span>
        </label>
        <Select<OptionType>
          inputId="category-select"
          instanceId="concept-category-select"
          options={categoryOptions}
          value={selectedCategory}
          onChange={(option) => {
            setSelectedCategory(option);
            setSelectedSubject(null);
            setSelectedTopic(null);
            setValue("category", option?.value || "", { shouldValidate: true });
            setValue("subject", "", { shouldValidate: true });
            setValue("topic", "", { shouldValidate: true });
          }}
          placeholder="Select category"
        />
        <input type="hidden" {...register("category", { required: "Category is required" })} />
      </div>

      <div>
        <label
          htmlFor="subject-select"
          className="block mb-2 font-semibold text-gray-700"
        >
          Subject <span className="text-red-500"> *</span>
        </label>
        <Select<OptionType>
          inputId="subject-select"
          instanceId="concept-subject-select"
          options={subjectOptions}
          value={selectedSubject}
          onChange={(option) => {
            setSelectedSubject(option);
            setSelectedTopic(null);
            setValue("subject", option?.value || "", { shouldValidate: true });
            setValue("topic", "", { shouldValidate: true });
          }}
          placeholder="Select subject"
        />
        <input type="hidden" {...register("subject", { required: "Subject is required" })} />
      </div>

      <div>
        <label
          htmlFor="topic-select"
          className="block mb-2 font-semibold text-gray-700"
        >
          Topic <span className="text-red-500"> *</span>
        </label>
        <Select<OptionType>
          inputId="topic-select"
          instanceId="concept-topic-select"
          options={topicOptionsBySubject}
          value={selectedTopic}
          onChange={(option) => {
            setSelectedTopic(option);
            setValue("topic", option?.value || "", { shouldValidate: true });
          }}
          isDisabled={!selectedSubject}
          placeholder={selectedSubject ? "Select topic" : "Select a subject first"}
        />
        <input type="hidden" {...register("topic", { required: "Topic is required" })} />
      </div>

      <div>
        <label htmlFor="summary" className="block mb-2 font-semibold text-gray-700">
          Summary <span className="text-red-500"> *</span>
        </label>
        <textarea
          id="summary"
          {...register("summary", { required: "Summary is required" })}
          placeholder="Summary"
          rows={4}
          className="border border-gray-300 p-2 w-full rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
        />
      </div>

      <div>
        <label
          htmlFor="keywords"
          className="block mb-2 font-semibold text-gray-700"
        >
          Enter Keywords separated by commas{" "}
          <span className="text-red-500"> *</span>
        </label>
        <input
          id="keywords"
          {...register("keywords", { required: "Keywords is required" })}
          placeholder=" Keywords "
          className="border border-gray-300 p-2 w-full rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          type="text"
        />
      </div>

      <div>
        <label
          htmlFor="description"
          className="block mb-2 font-semibold text-gray-700"
        >
          Description <span className="text-red-500"> *</span>
        </label>
        <textarea
          id="description"
          {...register("description", { required: "Description is required" })}
          placeholder="Description"
          className="border border-gray-300 p-2 w-full rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          rows={4}
        />
      </div>

      <div>
        <label
          htmlFor="timeToRead"
          className="block mb-2 font-semibold text-gray-700"
        >
          Time to Read <span className="text-red-500">*</span>
        </label>

        <input
          id="timeToRead"
          type="number"
          step="0.1" // adjust precision if needed
          min="0"
          max="200"
          {...register("timeToRead", {
            required: "Time To Read",
            valueAsNumber: true, // ✅ important for number parsing
          })}
          placeholder="Time to Read (in minutes)"
          className="border border-gray-300 p-2 w-full rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
        />
      </div>

      <div>
        <label htmlFor="timeLimit" className="block mb-2 font-semibold text-gray-700">
          Basic Quiz Time Limit <span className="text-red-500">*</span>
        </label>
        <input
          id="timeLimit"
          type="number"
          min="0"
          {...register("timeLimit", { required: "Basic quiz time limit is required", valueAsNumber: true })}
          placeholder="Time limit in minutes"
          className="border border-gray-300 p-2 w-full rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
        />
      </div>

      <div>
        <label htmlFor="timeLimitPremium" className="block mb-2 font-semibold text-gray-700">
          Premium Quiz Time Limit <span className="text-red-500">*</span>
        </label>
        <input
          id="timeLimitPremium"
          type="number"
          min="0"
          {...register("timeLimitPremium", { required: "Premium quiz time limit is required", valueAsNumber: true })}
          placeholder="Time limit in minutes"
          className="border border-gray-300 p-2 w-full rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
        />
      </div>

      <div>
        <Editor
          value={value}
          onSync={setEditorData}
          setIsEditorChange={setIsEditorTouched}
        />
      </div>

      <input type="hidden" {...register("editorHtml")} />
      <input type="hidden" {...register("toc")} />
      <button
        type="submit"
        disabled={isLoading}
        className={`px-6 py-2 rounded-md text-white transition
    ${
      isLoading
        ? "bg-green-400 cursor-not-allowed"
        : "bg-green-600 hover:bg-green-700"
    }`}
      >
        {isLoading ? "Saving..." : "Save"}
      </button>
    </form>
  );
}
