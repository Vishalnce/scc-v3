import React from "react";
import CommonPremiumEditor from "../../CommonComponents/PremiumEditor/CommonPremiumEditor";

export default function ExamFacts({ postId }: { postId?: number | null }) {
  return (
    <CommonPremiumEditor
      postId={postId}
      path="/api/en/current-affairs/admin/premium/exam-facts"
    />
  );
}
