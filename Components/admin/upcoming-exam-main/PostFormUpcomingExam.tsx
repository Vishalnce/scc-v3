"use client";

import Select from "react-select";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";

import Editor from "@/Components/admin/editor-page";
import type { TocItem } from "@/Components/admin/toc";

type PostType = {
  title: string;
  fullName: string;
  slug: string;
  year: number;
  status: string;
  editorHtml?: string | null;
  toc?: string | null;
  timeToRead?: number | null;
  notificationDate?: string | null;
  applicationStartDate?: string | null;
  applicationLastDate?: string | null;
  examStartDate?: string | null;
  examEndDate?: string | null;
  examDateText?: string | null;
  eligibility: string;
  selectionProcess: string[];
};

type Option = { value: string; label: string };

const statusOptions: Option[] = [
  { value: "NOTIFICATION_AWAITED", label: "Notification Awaited" },
  { value: "UPCOMING", label: "Upcoming" },
  { value: "APPLICATION_OPEN", label: "Application Open" },
  { value: "APPLICATION_CLOSED", label: "Application Closed" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const selectionProcessOptions: Option[] = [
  { value: "Tier I", label: "Tier I" },
  { value: "Tier II", label: "Tier II" },
  { value: "Written Exam", label: "Written Exam" },
  { value: "Skill Test", label: "Skill Test" },
  { value: "Physical Test", label: "Physical Test" },
  { value: "Interview", label: "Interview" },
  { value: "Document Verification", label: "Document Verification" },
  { value: "Medical Examination", label: "Medical Examination" },
];

const dateFields = [
  "notificationDate",
  "applicationStartDate",
  "applicationLastDate",
  "examStartDate",
  "examEndDate",
] as const;

function formatDate(value?: string | null) {
  return value ? value.slice(0, 10) : "";
}

const inputClass =
  "mt-1 w-full rounded-md border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500";

export default function PostFormUpcomingExam({ post }: { post?: PostType }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isEditorTouched, setIsEditorTouched] = useState(false);
  const [editorData, setEditorData] = useState<{ html: string; toc: TocItem[] }>({
    html: post?.editorHtml || "",
    toc: post?.toc ? JSON.parse(post.toc) : [],
  });

  const { register, handleSubmit, setValue, watch } = useForm<PostType>({
    defaultValues: {
      title: post?.title || "",
      fullName: post?.fullName || "",
      slug: post?.slug || "",
      year: post?.year || new Date().getFullYear(),
      status: post?.status || "NOTIFICATION_AWAITED",
      editorHtml: post?.editorHtml || "",
      toc: post?.toc || "[]",
      timeToRead: post?.timeToRead ?? null,
      notificationDate: formatDate(post?.notificationDate),
      applicationStartDate: formatDate(post?.applicationStartDate),
      applicationLastDate: formatDate(post?.applicationLastDate),
      examStartDate: formatDate(post?.examStartDate),
      examEndDate: formatDate(post?.examEndDate),
      examDateText: post?.examDateText || "",
      eligibility: post?.eligibility || "",
      selectionProcess: post?.selectionProcess || [],
    },
  });

  const title = watch("title");
  const selectedProcess = watch("selectionProcess") || [];
  const status = watch("status");

  const slugTransform = useCallback(
    (value: string) =>
      value
        .trim()
        .toLowerCase()
        .replace(/[^a-zA-Z\d\s]+/g, "-")
        .replace(/\s+/g, "-"),
    [],
  );

  useEffect(() => {
    if (!post && title) setValue("slug", slugTransform(title));
  }, [post, setValue, slugTransform, title]);

  useEffect(() => {
    if (post) {
      setEditorData({
        html: post.editorHtml || "",
        toc: post.toc ? JSON.parse(post.toc) : [],
      });
    }
  }, [post]);

  const onSubmit = async (data: PostType) => {
    setIsLoading(true);

    try {
      const payload = {
        ...data,
        year: Number(data.year),
        timeToRead:
          data.timeToRead === null || Number.isNaN(data.timeToRead)
            ? null
            : Number(data.timeToRead),
        editorHtml: isEditorTouched ? editorData.html : data.editorHtml,
        toc: isEditorTouched ? JSON.stringify(editorData.toc) : data.toc,
      };

      const response = await fetch("/api/en/upcoming-exam/admin", {
        method: post ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Failed to save upcoming exam");

      router.push("/upcoming-exam");
      router.refresh();
    } catch (error) {
      console.error(error);
      alert("Failed to save upcoming exam");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mx-auto max-w-6xl space-y-6 rounded-lg border border-gray-300 bg-white p-6 shadow-sm">
      <div className="grid gap-6 md:grid-cols-2">
        <label className="block font-semibold text-gray-700">
          Short title
          <input {...register("title", { required: true })} className={inputClass} placeholder="SSC CGL" />
        </label>

        <label className="block font-semibold text-gray-700">
          Full exam name
          <input {...register("fullName", { required: true })} className={inputClass} placeholder="Staff Selection Commission Combined Graduate Level" />
        </label>

        <label className="block font-semibold text-gray-700">
          Year
          <input type="number" {...register("year", { required: true, valueAsNumber: true })} className={inputClass} min="2000" />
        </label>

        <label className="block font-semibold text-gray-700">
          Status
          <Select
            options={statusOptions}
            value={statusOptions.find((option) => option.value === status)}
            onChange={(option) => setValue("status", option?.value || "NOTIFICATION_AWAITED")}
            className="mt-1"
          />
        </label>
      </div>

      <label className="block font-semibold text-gray-700">
        Slug
        <input {...register("slug", { required: true })} className={`${inputClass} bg-gray-100`} readOnly />
      </label>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {dateFields.map((field) => (
          <label key={field} className="block font-semibold capitalize text-gray-700">
            {field.replace(/([A-Z])/g, " $1").replace("Date", " date")}
            <input type="date" {...register(field)} className={inputClass} />
          </label>
        ))}
      </div>

      <label className="block font-semibold text-gray-700">
        Exam date text (optional)
        <input {...register("examDateText")} className={inputClass} placeholder="June–July 2027" />
      </label>

      <label className="block font-semibold text-gray-700">
        Selection process
        <Select
          isMulti
          options={selectionProcessOptions}
          value={selectionProcessOptions.filter((option) => selectedProcess.includes(option.value))}
          onChange={(options) => setValue("selectionProcess", options.map((option) => option.value), { shouldValidate: true })}
          className="mt-1"
          placeholder="Choose all applicable stages"
        />
      </label>

      <label className="block font-semibold text-gray-700">
        Eligibility
        <textarea {...register("eligibility", { required: true })} className={inputClass} rows={4} placeholder="Enter education, age, and nationality requirements" />
      </label>

      <label className="block max-w-xs font-semibold text-gray-700">
        Time to read (minutes)
        <input type="number" min="0" {...register("timeToRead", { valueAsNumber: true })} className={inputClass} />
      </label>

      <div>
        <h2 className="mb-2 font-semibold text-gray-700">Exam details</h2>
        <Editor value={post?.editorHtml || ""} onSync={setEditorData} setIsEditorChange={setIsEditorTouched} />
      </div>

      <button type="submit" disabled={isLoading} className="rounded-md bg-green-600 px-6 py-2 text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-green-400">
        {isLoading ? "Saving..." : post ? "Update upcoming exam" : "Create upcoming exam"}
      </button>
    </form>
  );
}
