import PremiumTextSection from "./PremiumTextSection";
export default function QuickNotes({ postId }: { postId: number }) { return <PremiumTextSection postId={postId} endpoint="/api/en/concept/client/premium/quick-notes" field="quickNotesText" emptyMessage="Quick notes are not available yet." />; }
