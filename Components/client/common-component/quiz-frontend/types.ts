export type QuizOption = {
  id: number;
  text: string;
  image: string | null;
};

type QuizContent = {
  questionText: string;
  questionImage: string | null;
  options: QuizOption[];
  solution: string;
};

type CurrentAffairsQuizResponse = {
  id: string;
  english: QuizContent;
  hindi?: QuizContent | null;
  correctOption: number;
  marksPositive: number | string;
  marksNegative: number | string;
  level: string;
};

export type QuizQuestion = {
  id: string;
  questionText: string;
  questionImage: string | null;
  options: QuizOption[];
  solutionText: string;
  // The existing quiz UI uses a one-based option position.
  correctOption: number;
  marksPositive: number;
  marksNegative: number;
  level: string;
};

export type QuizLanguage = "english" | "hindi" | "both";
type QuestionLanguage = Exclude<QuizLanguage, "both">;

function isQuizContent(value: unknown): value is QuizContent {
  if (!value || typeof value !== "object") return false;

  const content = value as Partial<QuizContent>;
  return (
    typeof content.questionText === "string" &&
    Array.isArray(content.options) &&
    typeof content.solution === "string"
  );
}

// Converts the language-specific JSON returned by Prisma into the shape used
// by the quiz components, so the UI does not need `english.*` checks.
export function hasQuestionLanguage(
  value: unknown,
  language: QuestionLanguage,
): boolean {
  if (!value || typeof value !== "object") return false;

  return isQuizContent(
    (value as Partial<CurrentAffairsQuizResponse>)[language],
  );
}

export function toQuizQuestion(
  value: unknown,
  language: QuestionLanguage = "english",
): QuizQuestion | null {
  if (!value || typeof value !== "object") return null;

  const question = value as Partial<CurrentAffairsQuizResponse>;
  const content = question[language];
  if (
    typeof question.id !== "string" ||
    !isQuizContent(content) ||
    typeof question.correctOption !== "number" ||
    typeof question.level !== "string"
  ) {
    return null;
  }

  const options = content.options.filter(
    (option): option is QuizOption =>
      Boolean(option) &&
      typeof option.id === "number" &&
      typeof option.text === "string" &&
      (option.image === null || typeof option.image === "string"),
  );
  const optionIndex = options.findIndex(
    (option) => option.id === question.correctOption,
  );
  const correctOption =
    optionIndex >= 0 ? optionIndex + 1 : question.correctOption;

  if (correctOption < 1 || correctOption > options.length) return null;

  return {
    id: question.id,
    questionText: content.questionText,
    questionImage: content.questionImage ?? null,
    options,
    solutionText: content.solution,
    correctOption,
    marksPositive: Number(question.marksPositive) || 0,
    marksNegative: Number(question.marksNegative) || 0,
    level: question.level,
  };
}
