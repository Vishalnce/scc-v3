import PremiumTextSection from "./PremiumTextSection";

export default function ExamFacts({ postId }: { postId: number }) {
  return <PremiumTextSection postId={postId} endpoint="/api/en/current-affairs/client/premium/exam-facts" field="examFactsText" emptyMessage="Exam facts are not available yet." />;
}
