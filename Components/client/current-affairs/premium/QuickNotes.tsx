import PremiumTextSection from "./PremiumTextSection";

export default function QuickNotes({ postId }: { postId: number }) {
  return <PremiumTextSection postId={postId} endpoint="/api/en/current-affairs/client/premium/quick-notes" field="quickNotesText" emptyMessage="Quick revision notes are not available yet." />;
}
