"use client";

import { useEffect, useState } from "react";
import Editor from "@/Components/admin/editor-page";
import type { TocItem } from "@/Components/admin/toc";
import {
  deleteRemovedImageUrls,
  extractImageUrls,
} from "@/Components/admin/utils/editorImageCleanup";

type ContentRecord = {
  id: string;
  explanationText?: string;
  ImportanceText?: string;
  examFactsText?: string;
  quickNotesText?: string;
};

type CommonPremiumEditorProps = {
  postId?: number | null;
  path: string;
  entityLabel?: string;
};

const getText = (content?: ContentRecord) =>
  content?.explanationText ||
  content?.ImportanceText ||
  content?.examFactsText ||
  content?.quickNotesText ||
  "";

const getSavedContent = (data: Record<string, ContentRecord | undefined>) =>
  data.explanation || data.examFact || data.quickNote;

const getFirstContent = (data: Record<string, ContentRecord[] | undefined>) => {
  const contentList = data.explanations || data.examFacts || data.quickNotes;
  return contentList?.[0];
};

export default function CommonPremiumEditor({
  postId,
  path,
  entityLabel = "current-affairs post",
}: CommonPremiumEditorProps) {
  const [value, setValue] = useState("");
  const [savedHtml, setSavedHtml] = useState("");
  const [contentId, setContentId] = useState<string | null>(null);
  const [editorData, setEditorData] = useState<{ html: string; toc: TocItem[] }>({
    html: "",
    toc: [],
  });
  const [isEditorTouched, setIsEditorTouched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!postId) return;

    const fetchContent = async () => {
      setIsLoading(true);

      try {
        const response = await fetch(`${path}?postId=${postId}`);
        if (!response.ok) throw new Error("Failed to fetch content");

        const data = await response.json();
        const content = getFirstContent(data);
        const html = getText(content);

        setContentId(content?.id || null);
        setValue(html);
        setSavedHtml(html);
        setEditorData({ html, toc: [] });
        setIsEditorTouched(false);
      } catch (error) {
        console.error("Failed to fetch premium content:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchContent();
  }, [path, postId]);

  // Delete only images that existed in the last saved content but were removed
  // from the HTML now being saved. New images and retained images are untouched.
  const deleteRemovedImages = async (previousHtml: string, nextHtml: string) => {
    await deleteRemovedImageUrls(
      extractImageUrls(previousHtml),
      extractImageUrls(nextHtml),
    );
  };

  const saveContent = async () => {
    if (!postId || !editorData.html.trim()) return;

    setIsSaving(true);

    try {
      const text = editorData.html.trim();
      const response = await fetch(path, {
        method: contentId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(contentId ? { id: contentId } : { postId }),
          explanationText: text,
          ImportanceText: text,
          examFactsText: text,
          quickNotesText: text,
        }),
      });

      if (!response.ok) throw new Error("Failed to save content");

      const data = await response.json();
      const content = getSavedContent(data);
      const savedText = getText(content) || text;

      // Save the database update first, then clean up images no longer referenced
      // by this premium-content record. A cleanup failure must not undo the save.
      await deleteRemovedImages(savedHtml, savedText);

      setContentId(content?.id || contentId);
      setValue(savedText);
      setSavedHtml(savedText);
      setIsEditorTouched(false);
    } catch (error) {
      console.error("Failed to save premium content:", error);
    } finally {
      setIsSaving(false);
    }
  };

  if (!postId) {
    return (
      <p className="px-6 py-10 text-center text-sm text-slate-500">
        Save the {entityLabel} first to add this content.
      </p>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-4 px-4">
      {isLoading ? (
        <p className="py-10 text-center text-sm text-slate-500">Loading content...</p>
      ) : (
        <>
          <Editor
            value={value}
            onSync={setEditorData}
            setIsEditorChange={setIsEditorTouched}
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={saveContent}
              disabled={isSaving || !editorData.html.trim()}
              className="rounded-md bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isSaving ? "Saving..." : contentId ? "Update" : "Save"}
            </button>
          </div>
          {isEditorTouched && (
            <p className="text-right text-xs text-amber-600">
              Click “Sync Now” in the editor before saving your changes.
            </p>
          )}
        </>
      )}
    </div>
  );
}
