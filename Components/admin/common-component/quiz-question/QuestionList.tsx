"use client";

import React, { useCallback, useEffect, useState } from "react";
import DeleteButton from "./DeleteButton";
import Image from "next/image";

type QuestionWrapperProps = {
  id: number | null;
  apiPath: string;
  setQuesId: (id: string | null) => void;
};

type OptionType = {
  id: number;
  text: string;
  image: string | null;
};

type QuestionContent = {
  questionText: string;
  questionImage: string | null;
  options: OptionType[];
  solution: string;
};

type QuestionType = {
  id: string;
  english: QuestionContent;
  hindi?: QuestionContent | null;
  correctOption: number;
  marksPositive: number;
  marksNegative: number;
  level: string;
  createdAt: string;
  updatedAt: string;
};

const QuestionList = ({
  id,
  apiPath,
  setQuesId,
}: QuestionWrapperProps) => {
  const [questions, setQuestions] = useState<QuestionType[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchQuestions = useCallback(() => {
    if (!id) {
      setQuestions([]);
      return;
    }

    setLoading(true);
    setError(null);

    fetch(`${apiPath}?parentId=${encodeURIComponent(id)}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch questions");
        return res.json();
      })
      .then((data: QuestionType[]) => {
        setQuestions(data);
      })
      .catch((err: Error) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [apiPath, id]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  if (!id) return <div>No quiz selected.</div>;
  if (loading) return <div>Loading questions...</div>;
  if (error) return <div>Error: {error}</div>;
  if (questions.length === 0) return <div>No questions found.</div>;

  

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-gray-100">
        Questions List
      </h2>

      <ul className="space-y-8">
        {questions.map((q, index) => (
          <li
            key={q.id}
            className="border rounded-xl p-5 bg-gray-50 dark:bg-[#1c1c1c] shadow-sm"
          >
            {/* Question Header */}
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                Question {index + 1}
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setQuesId(q.id)}
                  className="px-4 py-1 rounded-lg bg-yellow-500 hover:bg-yellow-600 text-white text-sm"
                >
                  Edit
                </button>
                <DeleteButton
                  quesId={q.id}
                  apiPath={apiPath}
                  onDeleted={() => fetchQuestions()}
                />
              </div>
            </div>

            {([
              ["English", q.english],
              ["Hindi", q.hindi],
            ] as const).map(([language, content]) => content && (
              <section key={language} className="mt-5 space-y-3 rounded-lg border p-4">
                <h4 className="font-semibold text-gray-800 dark:text-gray-100">{language}</h4>
                <p className="text-gray-800 dark:text-gray-300">{content.questionText}</p>

                {content.questionImage && (
                  <div className="relative h-56 w-full max-w-[500px] overflow-hidden rounded-lg border">
                    <Image src={content.questionImage} alt={`${language} question`} fill className="object-contain" />
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {content.options.map((option) => (
                    <div
                      key={option.id}
                      className={`rounded-lg border p-4 ${
                        q.correctOption === option.id
                          ? "border-green-500 bg-green-50 dark:bg-green-950/20"
                          : "border-gray-300 dark:border-gray-700"
                      }`}
                    >
                      <p className="font-medium">Option {option.id}: {option.text}</p>
                      {option.image && <img src={option.image} alt={`Option ${option.id}`} className="mt-2 h-32 w-full rounded object-contain" />}
                    </div>
                  ))}
                </div>

                {content.solution && (
                  <div className="prose max-w-none dark:prose-invert">
                    <span className="font-semibold">Solution:</span>
                    <div dangerouslySetInnerHTML={{ __html: content.solution }} />
                  </div>
                )}
              </section>
            ))}

         
          </li>
        ))}
      </ul>
    </div>
  );
};

export default QuestionList;
