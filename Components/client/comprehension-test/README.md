# Split English Comprehension Test

Files:
- `ComprehensionClientWrapper.tsx` — owns state, timer, answer selection, evaluation, and stage switching.
- `ComprehensionIntro.tsx` — intro/instructions screen.
- `ComprehensionTest.tsx` — passage, question navigation, and custom submit-confirmation modal.
- `ComprehensionResult.tsx` — result summary and detailed solutions.
- `types.ts` — shared TypeScript types.

Place these files together in the same folder and update the import path where the wrapper is used. The components use Tailwind CSS and the same icon/image packages as the original.
