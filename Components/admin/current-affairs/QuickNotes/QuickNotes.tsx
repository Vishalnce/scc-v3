import React from "react";
import CommonPremiumEditor from "../../CommonComponents/PremiumEditor/CommonPremiumEditor";

export default function QuickNotes({ postId }: { postId?: number | null }) {
  return (
    <CommonPremiumEditor
      postId={postId}
      path="/api/en/current-affairs/admin/premium/quick-notes"
    />
  );
}
