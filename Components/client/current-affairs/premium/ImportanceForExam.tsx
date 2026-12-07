import PremiumTextSection from "./PremiumTextSection";

export default function ImportanceForExam({ postId }: { postId: number }) {
  return <PremiumTextSection postId={postId} endpoint="/api/en/current-affairs/client/premium/importance-for-exam" field="ImportanceText" emptyMessage="Importance for exams is not available yet." />;
}
