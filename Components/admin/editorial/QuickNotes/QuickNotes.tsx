import CommonPremiumEditor from "../CommonComponents/CommonPremiumEditor";

export default function QuickNotes({ postId }: { postId?: number | null }) {
  return <CommonPremiumEditor postId={postId} entityLabel="editorial" path="/api/en/editorial/admin/premium/quick-notes" />;
}
