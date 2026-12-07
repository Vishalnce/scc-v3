import CommonPremiumEditor from "../CommonComponents/CommonPremiumEditor";

export default function ImportanceForExam({
  postId,
}: {
  postId?: number | null;
}) {
  return (
    <CommonPremiumEditor
      postId={postId}
      path="/api/en/current-affairs/admin/premium/importance-for-exam"
    />
  );
}
