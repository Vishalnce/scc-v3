import PremiumTextSection from "./PremiumTextSection";

export default function DetailedExplanation({ postId }: { postId: number }) {
  return <PremiumTextSection postId={postId} endpoint="/api/en/current-affairs/client/premium/detailed-explanation" field="explanationText" emptyMessage="Detailed explanation is not available yet." />;
}
