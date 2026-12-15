import CommonPremiumEditor from "../../CommonComponents/PremiumEditor/CommonPremiumEditor";

export default function DetailedExplanation({
  postId,
}: {
  postId?: number | null;
}) {
  return (
    <CommonPremiumEditor
      postId={postId}
      path="/api/en/current-affairs/admin/premium/detailed-explanation"
    />
  );
}
