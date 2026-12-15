"use client";

import QuestionWarpper from "../../CommonComponents/quiz-question/QuestionWarpper";

export default function EditorialQuizWrapper({ id }: { id: number | null }) {
  return <QuestionWarpper id={id} apiPath="/api/en/editorial/admin/quiz" />;
}
