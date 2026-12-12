import CommonPremiumEditor from "../CommonComponents/CommonPremiumEditor";

export default function DetailedExplanation({ postId }: { postId?: number | null }) {
  return <CommonPremiumEditor postId={postId} entityLabel="editorial" path="/api/en/editorial/admin/premium/detailed-explanation" />;
}
