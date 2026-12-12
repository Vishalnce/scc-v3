"use client";

import QuestionWarpper from "../../common-component/quiz-question/QuestionWarpper";

export default function PremiumQuestionWrapper({ id }: { id: number | null }) {
  return <QuestionWarpper id={id} apiPath="/api/en/editorial/admin/premium/quiz" />;
}
