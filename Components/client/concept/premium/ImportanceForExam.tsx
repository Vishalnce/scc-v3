import PremiumTextSection from "./PremiumTextSection";
export default function ImportanceForExam({ postId }: { postId: number }) { return <PremiumTextSection postId={postId} endpoint="/api/en/concept/client/premium/importance-for-exam" field="ImportanceText" emptyMessage="Importance for exam is not available yet." />; }
