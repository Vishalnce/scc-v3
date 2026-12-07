# Common Quiz Question Component

This folder contains the reusable question editor used by quiz pages.

## Component tree

```text
QuestionWarpper
│
├── QuestionForm
│   ├── Add a new question
│   ├── Edit the selected question
│   ├── ImageUpload
│   └── Editor (solution text)
│
└── QuestionList
    ├── Show all questions for the parent ID
    ├── Select a question to edit
    └── DeleteButton
        └── Delete a question
```

## Props passed to the wrapper

```tsx
<QuestionWarpper
  id={quizId}
  apiPath="/api/en/question/admin"
/>
```

- `id` is the ID of the quiz (or other parent) that owns the questions. The component sends it to the API as `parentId`.
- `apiPath` is the endpoint used for GET, POST, PATCH, and DELETE requests.

## Data flow

```text
Parent page
    │ passes id + apiPath
    ▼
QuestionWarpper
    ├── passes props to QuestionForm
    │       └── save success → refresh QuestionList
    │
    └── passes props to QuestionList
            └── delete success → fetch list again
```
