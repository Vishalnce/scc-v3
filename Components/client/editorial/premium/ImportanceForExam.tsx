import PremiumTextSection from "./PremiumTextSection";

export default function ImportanceForExam({ postId }: { postId: number }) {
  return <PremiumTextSection postId={postId} endpoint="/api/en/editorial/client/premium/importance-for-exam" field="ImportanceText" emptyMessage="Importance for exams is not available yet." />;
}
