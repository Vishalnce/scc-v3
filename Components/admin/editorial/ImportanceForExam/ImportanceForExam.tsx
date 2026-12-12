import CommonPremiumEditor from "../CommonComponents/CommonPremiumEditor";

export default function ImportanceForExam({ postId }: { postId?: number | null }) {
  return <CommonPremiumEditor postId={postId} entityLabel="editorial" path="/api/en/editorial/admin/premium/importance-for-exam" />;
}
