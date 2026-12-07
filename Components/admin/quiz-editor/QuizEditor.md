# Quiz Editor Flow

## Visual Flow

```text
┌─────────────────────────────────┐
│          QUIZ EDITOR            │
└───────────────┬─────────────────┘
                │
                v
┌─────────────────────────────────┐
│  1. QUIZ FORM TAB               │
│  Fill title, category, type...  │
└───────────────┬─────────────────┘
                │ Save Quiz
                v
┌─────────────────────────────────┐
│  Quiz ID is created             │
│  Content tab is now active      │
└───────────────┬─────────────────┘
                │
                v
       Select by Quiz Type
          ┌─────┴─────┐
          v           v
   Standard Quiz   Comprehension
          │           │
          v           v
  QuestionWarpper  EnglishComprehensionWrapper
          │                    │
          │                    v
          │              PassageForm
          │                    │
          │          Add / Update Passage
          │                    │
          │     Add Passage Questions / Refresh Passages
          │
    ┌─────┴──────────────┐
    v                    v
QuestionForm        QuestionList
Add / Update        Edit / Delete
    │                    │
    └─── Refresh Question List ───┘
```

## 1. Open the editor

`app/(english)/admin/quiz-editor/page.tsx`

- Reads the quiz ID from the URL when editing an existing quiz.
- Gets the quiz from the database.
- Opens `QuizWrapper`.

## 2. QuizWrapper

`QuizWrapper.tsx`

- Controls the editor tabs.
- The first tab is **Quiz Form**.
- The second tab is **Questions** for a normal quiz or **Comprehension** for an English comprehension quiz.
- The second tab stays disabled until the quiz is saved and has a quiz ID.
- After saving, it sends the admin to the content tab.

## 3. QuizForm

`QuizForm.tsx`

- Creates or updates the main quiz information.
- Saves title, description, keywords, category, subject, topic, quiz type, and time limit.
- Sends the created quiz ID back to `QuizWrapper`.
- The selected type decides whether the next tab shows questions or comprehension.

## 4. Normal quiz questions

`quiz-question/QuestionWarpper.tsx`

- Shown when the quiz type is `quiz`.
- Connects the question form and the question list.
- Refreshes the list after a question is added, edited, or deleted.
- Receives the quiz `id` and an `apiPath`, then passes them to the form, list, and delete action.
- `parentIdField` is optional and defaults to `quizId`.

### QuestionForm

`quiz-question/QuestionForm.tsx`

- Adds and edits questions for the selected quiz.
- Saves English question content and optional Hindi content.
- Each language has question text, image, four options, option images, and a rich-text solution.
- Saves correct option, marks, and difficulty level.

### QuestionList

`quiz-question/QuestionList.tsx`

- Shows all questions for the active quiz.
- Displays English and Hindi content when Hindi is available.
- Highlights the correct option.
- Provides Edit and Delete actions.

### DeleteButton

`quiz-question/DeleteButton.tsx`

- Deletes one question.
- Refreshes the question list after deletion.

### ImageUpload

`quiz-question/ImageUpload.tsx`

- Reusable image upload component.
- Uploads an image and returns its URL to the form.
- Shows image preview and remove action.

## 5. English comprehension

`comprehension/EnglishComprehensionWrapper.tsx`

- Shown when the quiz type is `comprehension`.
- Used to create passages and attach questions to each passage.

## Question data structure

Each question belongs to one quiz and is stored like this:

```ts
{
  quizId,
  english: { questionText, questionImage, options, solution },
  hindi: { questionText, questionImage, options, solution } | null,
  correctOption,
  marksPositive,
  marksNegative,
  level
}
```
